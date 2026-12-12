import mongoose from 'mongoose'
import { isDbConfigured } from './db.js'

// One document per booking, only what is needed to count and to look back later
const appointmentSchema = new mongoose.Schema(
  {
    patientNumber: String, // e.g. "P-0007"
    issue: String,
    appointmentDate: { type: String, index: true }, // day of the visit, e.g. "2026-12-15"
    appointmentTime: String, // e.g. "19:12"
    bookedOn: { type: String, index: true }, // day the form was sent (clinic time)
  },
  { timestamps: true }
)

const Appointment = mongoose.model('Appointment', appointmentSchema)

// Today's date as "2026-12-15" in the clinic's timezone (not the server's)
const todayInClinic = () =>
  new Date().toLocaleDateString('en-CA', {
    timeZone: process.env.CLINIC_TIMEZONE || 'Asia/Karachi',
  })

// Saves this booking and returns the counts for the email:
//   dayCount   = how many bookings are made for the visit day (this one included)
//   slotCount  = how many people booked this exact time (this one included)
//   todayCount = how many booking requests arrived today (this one included)
// Returns null when the database is not set up
export const recordAppointment = async (data, patientNumber) => {
  if (!isDbConfigured()) return null

  const appointmentDate = data.appointmentDateTime.slice(0, 10)
  const appointmentTime = data.appointmentDateTime.slice(11, 16)
  const bookedOn = todayInClinic()

  await Appointment.create({
    patientNumber,
    issue: data.issue,
    appointmentDate,
    appointmentTime,
    bookedOn,
  })

  const [dayCount, slotCount, todayCount] = await Promise.all([
    Appointment.countDocuments({ appointmentDate }),
    Appointment.countDocuments({ appointmentDate, appointmentTime }),
    Appointment.countDocuments({ bookedOn }),
  ])

  return { appointmentDate, appointmentTime, dayCount, slotCount, todayCount }
}