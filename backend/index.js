// Load variables from the .env file (PORT, email settings, etc.)
import 'dotenv/config'

import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'

// Appointment route
// Note: with import syntax, the ".js" extension is required
import appointmentRoutes from './routes/appointments.js'

// Our own CAPTCHA (math question) generator
import { generateCaptcha } from './utils/captcha.js'

// MongoDB connection (stores patient serial numbers)
import { connectDB } from './utils/db.js'

const app = express()
const PORT = process.env.PORT || 5000

// Render (and most hosts) put a proxy in front of the app.
// This lets Express read the real visitor IP, so rate limiting works per visitor
app.set('trust proxy', 1)

// Allow requests only from our frontend (blocks other websites)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))

app.use(cors({ origin: allowedOrigins }))

// Read JSON data sent by the form (limit size to stop huge payloads)
app.use(express.json({ limit: '10kb' }))

// Spam protection: max 5 appointment submissions per IP every 15 minutes
const appointmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: 'Too many requests. Please try again after some time.' },
})

// Separate, more relaxed limit for loading CAPTCHA questions
// (so refreshing the question does not use up the submit limit)
const captchaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { message: 'Too many requests. Please try again after some time.' },
})

// GET /api/captcha -> returns a new math question + signed token
app.get('/api/captcha', captchaLimiter, (req, res) => {
  res.json(generateCaptcha())
})

// All appointment submissions go through /api/appointments
app.use('/api/appointments', appointmentLimiter, appointmentRoutes)

// Simple check to confirm the server is running
app.get('/', (req, res) => {
  res.send('Dr. Hamid Raza appointment server is running')
})

// Connect to the database (the server starts even if this fails)
connectDB()

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})