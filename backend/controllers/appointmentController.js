import axios from 'axios'

// Email helper
import { sendAppointmentEmail } from '../utils/sendEmail.js'

// Ask Google if the reCAPTCHA token is real
const verifyCaptcha = async (token) => {
  const { data } = await axios.post(
    'https://www.google.com/recaptcha/api/siteverify',
    null, // no request body, values go in the query params
    {
      params: {
        secret: process.env.RECAPTCHA_SECRET_KEY,
        response: token,
      },
    }
  )
  return data.success
}

// Clinic hours: Monday to Saturday, 2-4 PM and 7-10 PM
// The form sends a value like "2026-12-05T17:00" (no timezone), so we read
// the numbers directly instead of using the server's timezone
const isWithinClinicHours = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!match) return false

  const [, year, month, day, hour, minute] = match.map(Number)

  // Day of the week for that calendar date (0 = Sunday)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  if (weekday === 0) return false // Sunday: clinic closed

  // Time as total minutes since midnight
  const minutes = hour * 60 + minute

  const inAfternoon = minutes >= 14 * 60 && minutes < 16 * 60 // 2:00 PM - 4:00 PM
  const inEvening = minutes >= 19 * 60 && minutes < 22 * 60 // 7:00 PM - 10:00 PM

  return inAfternoon || inEvening
}

// Handles POST /api/appointments
export const createAppointment = async (req, res) => {
  try {
    const {
      parentName,
      childName,
      childAge,
      issue,
      description,
      appointmentDateTime,
      contactNumber,
      website, // honeypot field
      captchaToken,
    } = req.body

    // 1. Honeypot: bots fill this hidden field, real users never do.
    // We reply "success" so the bot thinks it worked, but send no email.
    if (website) {
      return res.status(200).json({ message: 'Appointment request sent' })
    }

    // 2. Required fields must not be empty
    const required = {
      parentName,
      childName,
      childAge,
      issue,
      description,
      appointmentDateTime,
      contactNumber,
    }

    for (const [key, value] of Object.entries(required)) {
      if (typeof value !== 'string' || !value.trim()) {
        return res.status(400).json({ message: `${key} is required` })
      }
    }

    // 3. Basic length limits (stops huge or abusive input)
    if (
      parentName.length > 100 ||
      childName.length > 100 ||
      childAge.length > 30 ||
      issue.length > 100 ||
      description.length > 2000 ||
      contactNumber.length > 25
    ) {
      return res.status(400).json({ message: 'One of the fields is too long' })
    }

    // 4. Phone must contain 10 to 15 digits
    const digits = contactNumber.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 15) {
      return res.status(400).json({ message: 'Invalid contact number' })
    }

    // 5. Date must be valid and inside the clinic hours
    if (isNaN(new Date(appointmentDateTime).getTime())) {
      return res.status(400).json({ message: 'Invalid appointment date' })
    }

    if (!isWithinClinicHours(appointmentDateTime)) {
      return res.status(400).json({
        message:
          'Please choose a time between Monday - Saturday, 2-4 PM or 7-10 PM',
      })
    }

    // 6. Verify reCAPTCHA with Google
    if (!captchaToken) {
      return res.status(400).json({ message: 'CAPTCHA is required' })
    }

    const captchaOk = await verifyCaptcha(captchaToken)
    if (!captchaOk) {
      return res.status(400).json({ message: 'CAPTCHA verification failed' })
    }

    // 7. Everything is valid: send the email to the doctor
    await sendAppointmentEmail({
      parentName: parentName.trim(),
      childName: childName.trim(),
      childAge: childAge.trim(),
      issue: issue.trim(),
      description: description.trim(),
      appointmentDateTime,
      contactNumber: contactNumber.trim(),
    })

    return res.status(200).json({ message: 'Appointment request sent' })
  } catch (error) {
    // Log the real error on the server, show a safe message to the user
    console.error('Appointment error:', error.message)
    return res
      .status(500)
      .json({ message: 'Could not send your request. Please try again later.' })
  }
}