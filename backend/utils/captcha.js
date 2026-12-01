import crypto from 'crypto'

// Create a signature that only our server can make (uses CAPTCHA_SECRET from .env)
const sign = (answer, expiresAt) =>
  crypto
    .createHmac('sha256', process.env.CAPTCHA_SECRET)
    .update(`${answer}:${expiresAt}`)
    .digest('hex')

// Tokens already used once (stops the same answer being reused)
const usedTokens = new Map()

// Create a new math question and a signed token
export const generateCaptcha = () => {
  let a = Math.floor(Math.random() * 9) + 1 // 1 to 9
  let b = Math.floor(Math.random() * 9) + 1 // 1 to 9
  const op = Math.random() < 0.5 ? '+' : '-'

  // For subtraction, keep the result positive (bigger number first)
  if (op === '-' && a < b) [a, b] = [b, a]

  const answer = op === '+' ? a + b : a - b

  // Question is valid for 5 minutes
  const expiresAt = Date.now() + 5 * 60 * 1000

  return {
    question: `${a} ${op} ${b}`,
    // Token = expiry time + signature (the answer itself is NOT inside it)
    token: `${expiresAt}.${sign(answer, expiresAt)}`,
  }
}

// Check the user's answer against the token
export const verifyCaptcha = (token, userAnswer) => {
  if (typeof token !== 'string' || userAnswer === undefined || userAnswer === null) {
    return false
  }

  // Answer must be a whole number
  const cleanAnswer = String(userAnswer).trim()
  if (!/^-?\d+$/.test(cleanAnswer)) return false

  // Split the token into expiry time and signature
  const [expiresAtText, signature] = token.split('.')
  const expiresAt = Number(expiresAtText)
  if (!expiresAt || !signature) return false

  // Remove expired tokens from memory
  const now = Date.now()
  for (const [key, exp] of usedTokens) {
    if (exp < now) usedTokens.delete(key)
  }

  // Reject expired or already used tokens
  if (now > expiresAt) return false
  if (usedTokens.has(token)) return false

  // Recreate the signature with the user's answer and compare
  const expected = sign(String(Number(cleanAnswer)), expiresAt)
  if (expected.length !== signature.length) return false

  const isValid = crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  if (!isValid) return false

  // Mark as used so it cannot be reused
  usedTokens.set(token, expiresAt)
  return true
}