import mongoose from 'mongoose'
import { isDbConfigured } from './db.js'

// ---------- What we store ----------
// One document per patient (a child), plus one counter for the serial number
const patientSchema = new mongoose.Schema(
  {
    patientNumber: { type: Number, required: true, unique: true },
    // Used to recognise the same patient again (phone + child's name + parent's name)
    key: { type: String, required: true, unique: true },
    parentName: String,
    childName: String,
    childAge: String,
    contactNumber: String,
    visitCount: { type: Number, default: 1 },
    firstVisitAt: Date,
    lastVisitAt: Date,
  },
  { timestamps: true }
)

const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
})

const Patient = mongoose.model('Patient', patientSchema)
const Counter = mongoose.model('Counter', counterSchema)

// ---------- Recognising the same patient ----------

// "0300 1234567", "+92 300 1234567" and "923001234567" are the same number
export const normalizePhone = (value) => {
  let digits = String(value).replace(/\D/g, '')
  if (digits.startsWith('0092')) digits = digits.slice(4)
  else if (digits.startsWith('92') && digits.length >= 12) digits = digits.slice(2)
  return digits.replace(/^0+/, '')
}

// "Ali  Khan" and "ali khan." are the same name
export const normalizeName = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()

// Same patient = same phone number + same child name + same parent name
export const makePatientKey = (contactNumber, childName, parentName) =>
  `${normalizePhone(contactNumber)}|${normalizeName(childName)}|${normalizeName(parentName)}`

// 7 -> "P-0007"
export const formatPatientNumber = (number) =>
  `P-${String(number).padStart(4, '0')}`

// ---------- Main function ----------
// Returns { patientNumber: "P-0007", isReturning, visitCount }
// or null when the database is not set up
export const findOrCreatePatient = async ({
  parentName,
  childName,
  childAge,
  contactNumber,
}) => {
  if (!isDbConfigured()) return null

  const key = makePatientKey(contactNumber, childName, parentName)
  const now = new Date()

  // Same patient again: keep the old number, only count the new visit
  const markReturningVisit = () =>
    Patient.findOneAndUpdate(
      { key },
      {
        $inc: { visitCount: 1 },
        $set: { lastVisitAt: now, parentName, childAge, contactNumber },
      },
      { returnDocument: 'after' }
    )

  const result = (patient, isReturning) => ({
    patientNumber: formatPatientNumber(patient.patientNumber),
    isReturning,
    visitCount: patient.visitCount,
  })

  const existing = await markReturningVisit()
  if (existing) return result(existing, true)

  // New patient: take the next serial number. We try a few times, because the
  // counter can fall behind the real patients (for example when a collection
  // was deleted from the database by mistake)
  for (let attempt = 0; attempt < 3; attempt++) {
    const counter = await Counter.findOneAndUpdate(
      { _id: 'patient' },
      { $inc: { seq: 1 } },
      { returnDocument: 'after', upsert: true }
    )

    try {
      const created = await Patient.create({
        patientNumber: counter.seq,
        key,
        parentName,
        childName,
        childAge,
        contactNumber,
        visitCount: 1,
        firstVisitAt: now,
        lastVisitAt: now,
      })
      return result(created, false)
    } catch (error) {
      if (error.code !== 11000) throw error

      // Case 1: the same patient was saved a moment ago by another request
      const again = await markReturningVisit()
      if (again) return result(again, true)

      // Case 2: this serial number is already taken. Move the counter up to
      // the highest existing number, then try again
      await syncCounter()
    }
  }

  throw new Error('Could not assign a patient number')
}

// Makes sure the counter is never behind the highest patient number
const syncCounter = async () => {
  const last = await Patient.findOne().sort({ patientNumber: -1 }).select('patientNumber')
  const highest = last ? last.patientNumber : 0
  await Counter.updateOne({ _id: 'patient' }, { $max: { seq: highest } }, { upsert: true })
}