import express from 'express'

// Controller holds the actual logic (we will create it in the next step)
import { createAppointment } from '../controllers/appointmentController.js'

const router = express.Router()

// POST /api/appointments -> receives the form data from the website
router.post('/', createAppointment)

export default router