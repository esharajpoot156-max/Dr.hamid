import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

// Dropdown options for "Issue / Concern" (from the client's services list)
const issues = [
  'General Checkup',
  'Newborn & Neonatal Care',
  'Vaccination & Immunization',
  'Growth & Nutrition Assessment',
  'Developmental & Behavioural Assessment',
  'Asthma, Allergy & Respiratory Care',
  'Fever & Childhood Infections',
  'Chronic Childhood Disease Management',
  'Feeding & Nutritional Counselling',
  'Adolescent Healthcare',
  'Basic Diagnostic Services',
  'Circumcision',
  'Chronic Diarrhoea',
  'Recurrent Tonsillitis',
  'Pneumonia',
  'Anemia',
  'Thalassemia',
  'Other',
]

// Empty form values (also used to reset the form after submit)
const emptyForm = {
  parentName: '',
  childName: '',
  childAge: '',
  issue: '',
  description: '',
  appointmentDateTime: '',
  contactNumber: '',
  website: '', // honeypot field: real users never fill this
}

// Backend URL comes from frontend/.env
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Returns the current date/time in the format datetime-local needs (min value)
const getMinDateTime = () => {
  const now = new Date()
  // Round up to the next quarter hour (:00, :15, :30, :45) so the time
  // picker shows clean slots instead of odd minutes like 12, 27, 42, 57
  now.setMinutes(Math.ceil(now.getMinutes() / 15) * 15, 0, 0)
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

// Clinic hours: Monday to Saturday, 2-4 PM and 7-10 PM
const isWithinClinicHours = (value) => {
  const date = new Date(value)

  // Sunday is day 0, the clinic is closed
  if (date.getDay() === 0) return false

  // Convert the time to total minutes since midnight
  const minutes = date.getHours() * 60 + date.getMinutes()

  const inAfternoon = minutes >= 14 * 60 && minutes < 16 * 60 // 2:00 PM - 4:00 PM
  const inEvening = minutes >= 19 * 60 && minutes < 22 * 60 // 7:00 PM - 10:00 PM

  return inAfternoon || inEvening
}

function AppointmentForm() {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [serverError, setServerError] = useState('')

  // Our own math CAPTCHA: question + signed token come from the backend
  const [captcha, setCaptcha] = useState({ question: '', token: '' })
  const [captchaAnswer, setCaptchaAnswer] = useState('')
  const [captchaLoading, setCaptchaLoading] = useState(false)
  const [captchaFailed, setCaptchaFailed] = useState(false)

  // Ask the backend for a new math question
  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true)
    setCaptchaFailed(false)
    setCaptchaAnswer('')

    try {
      const { data } = await axios.get(`${API_URL}/api/captcha`)
      setCaptcha(data)
    } catch {
      setCaptcha({ question: '', token: '' })
      setCaptchaFailed(true)
    } finally {
      setCaptchaLoading(false)
    }
  }, [])

  // Load the first question when the page opens
  useEffect(() => {
    loadCaptcha()
  }, [loadCaptcha])

  // Update a field and clear its error while the user types
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    if (errors[name]) setErrors({ ...errors, [name]: '' })
  }

  // Check required fields and basic formats
  const validate = () => {
    const newErrors = {}

    if (!form.parentName.trim()) newErrors.parentName = 'Parent / guardian name is required'
    if (!form.childName.trim()) newErrors.childName = "Child's name is required"
    if (!form.childAge.trim()) newErrors.childAge = "Child's age is required"
    if (!form.issue) newErrors.issue = 'Please select an issue'
    if (!form.description.trim()) newErrors.description = 'Please describe the concern'

    // Date must be chosen and fall inside the clinic hours
    if (!form.appointmentDateTime) {
      newErrors.appointmentDateTime = 'Please choose a date and time'
    } else if (!isWithinClinicHours(form.appointmentDateTime)) {
      newErrors.appointmentDateTime =
        'Please choose a time between Monday - Saturday, 2-4 PM or 7-10 PM'
    }

    // Phone: digits, spaces, +, - allowed, 10 to 15 digits in total
    const digits = form.contactNumber.replace(/\D/g, '')
    if (!form.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required'
    } else if (digits.length < 10 || digits.length > 15) {
      newErrors.contactNumber = 'Enter a valid phone / WhatsApp number'
    }

    // CAPTCHA answer must be a whole number
    if (!captchaAnswer.trim()) {
      newErrors.captcha = 'Please solve the math question'
    } else if (!/^-?\d+$/.test(captchaAnswer.trim())) {
      newErrors.captcha = 'Answer must be a number'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Send the form to the backend
  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    if (!validate()) return

    setStatus('loading')

    try {
      await axios.post(`${API_URL}/api/appointments`, {
        ...form,
        captchaToken: captcha.token,
        captchaAnswer: captchaAnswer.trim(),
      })

      // Success: show confirmation and reset everything
      setStatus('success')
      setForm(emptyForm)
      loadCaptcha()
    } catch (err) {
      setStatus('error')
      setServerError(
        err.response?.data?.message ||
          'Something went wrong. Please try again or call the clinic.'
      )
      // A CAPTCHA token works only once, so get a new question
      loadCaptcha()
    }
  }

  // ===== Confirmation screen after a successful submit =====
  if (status === 'success') {
    return (
      <section className="appointment-page">
        <div className="appt-hero">
          <div className="container">
            <span className="appt-eyebrow">Appointment</span>
            <h1>Request Received</h1>
          </div>
        </div>
        <div className="container appt-confirm-wrap">
          <div className="card confirmation">
            <div className="confirmation-icon">✓</div>
            <h2>Appointment Request Sent!</h2>
            <p>
              Thank you. Your request has been sent to Dr. Hamid Raza. The clinic
              will contact you on your phone / WhatsApp number to confirm the
              appointment.
            </p>

            {/* Two options after booking */}
            <div className="confirmation-actions">
              <button className="btn btn-primary" onClick={() => setStatus('idle')}>
                Book Another Appointment
              </button>
              <Link to="/" className="btn btn-outline">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // ===== The booking form =====
  return (
    <section className="appointment-page">
      {/* ===== Banner ===== */}
      <div className="appt-hero">
        <div className="container appt-hero-inner">
          <div>
            <Link to="/" className="back-link">
              ← Back to Home
            </Link>
            <span className="appt-eyebrow">Online Booking</span>
            <h1>Book an Appointment</h1>
            <p>
              Fill in the form below and the clinic will contact you to confirm
              your appointment with Dr. Hamid Raza.
            </p>

            {/* Quick reassurance points */}
            <ul className="appt-points">
              <li>
                <span>✓</span> 15-minute appointments
              </li>
              <li>
                <span>✓</span> Monday - Saturday
              </li>
              <li>
                <span>✓</span> Confirmation by phone / WhatsApp
              </li>
            </ul>
          </div>

          {/* Doctor card */}
          <div className="appt-doctor">
            <img src="/doctor.jpg" alt="Dr. Hamid Raza" />
            <div>
              <strong>Dr. Hamid Raza</strong>
              <span>Child Specialist (Pediatrician)</span>
              <small>MBBS, MD (KEMU), PGPN (Boston University, USA)</small>
            </div>
          </div>
        </div>
      </div>

      <div className="container appt-layout">
        {/* ===== Form ===== */}
        <form className="card appointment-form" onSubmit={handleSubmit} noValidate>
          {/* Step 1: who is the patient */}
          <div className="form-step">
            <div className="form-step-head">
              <span className="step-num">1</span>
              <h3>Patient & Parent Details</h3>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="parentName">Parent / Guardian Name *</label>
                <input
                  id="parentName"
                  name="parentName"
                  type="text"
                  placeholder="Full name"
                  value={form.parentName}
                  onChange={handleChange}
                />
                {errors.parentName && <span className="error">{errors.parentName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="contactNumber">Phone / WhatsApp Number *</label>
                <input
                  id="contactNumber"
                  name="contactNumber"
                  type="tel"
                  placeholder="e.g. 0300 1234567"
                  value={form.contactNumber}
                  onChange={handleChange}
                />
                {errors.contactNumber && (
                  <span className="error">{errors.contactNumber}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="childName">Child's Name *</label>
                <input
                  id="childName"
                  name="childName"
                  type="text"
                  placeholder="Child's full name"
                  value={form.childName}
                  onChange={handleChange}
                />
                {errors.childName && <span className="error">{errors.childName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="childAge">Child's Age *</label>
                <input
                  id="childAge"
                  name="childAge"
                  type="text"
                  placeholder="e.g. 8 months or 4 years"
                  value={form.childAge}
                  onChange={handleChange}
                />
                {errors.childAge && <span className="error">{errors.childAge}</span>}
              </div>
            </div>
          </div>

          {/* Step 2: the visit */}
          <div className="form-step">
            <div className="form-step-head">
              <span className="step-num">2</span>
              <h3>Visit Details</h3>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="issue">Issue / Concern *</label>
                <select id="issue" name="issue" value={form.issue} onChange={handleChange}>
                  <option value="">Select an issue</option>
                  {issues.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {errors.issue && <span className="error">{errors.issue}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="appointmentDateTime">Preferred Date & Time *</label>
                <input
                  id="appointmentDateTime"
                  name="appointmentDateTime"
                  type="datetime-local"
                  min={getMinDateTime()}
                  step="900"
                  value={form.appointmentDateTime}
                  onChange={handleChange}
                />
                <span className="field-hint">
                  Mon - Sat: 2-4 PM and 7-10 PM (15-minute appointments)
                </span>
                {errors.appointmentDateTime && (
                  <span className="error">{errors.appointmentDateTime}</span>
                )}
              </div>

              <div className="form-group full">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  placeholder="Describe your child's symptoms or concern"
                  value={form.description}
                  onChange={handleChange}
                ></textarea>
                {errors.description && <span className="error">{errors.description}</span>}
              </div>
            </div>
          </div>

          {/* Honeypot: hidden from real users, bots usually fill it */}
          <input
            type="text"
            name="website"
            value={form.website}
            onChange={handleChange}
            className="honeypot"
            tabIndex="-1"
            autoComplete="off"
            aria-hidden="true"
          />

          {/* Step 3: spam protection */}
          <div className="form-step">
            <div className="form-step-head">
              <span className="step-num">3</span>
              <h3>Verification</h3>
            </div>

            <div className="form-group">
              <label htmlFor="captchaAnswer">Security Question *</label>

              {captchaFailed ? (
                <div className="captcha-row">
                  <span className="captcha-fail">Could not load the question.</span>
                  <button type="button" className="captcha-refresh" onClick={loadCaptcha}>
                    Try again
                  </button>
                </div>
              ) : (
                <div className="captcha-row">
                  <span className="captcha-question">
                    {captchaLoading ? '...' : `${captcha.question} =`}
                  </span>

                  <input
                    id="captchaAnswer"
                    type="text"
                    inputMode="numeric"
                    placeholder="Answer"
                    className="captcha-input"
                    value={captchaAnswer}
                    onChange={(e) => {
                      setCaptchaAnswer(e.target.value)
                      if (errors.captcha) setErrors({ ...errors, captcha: '' })
                    }}
                  />

                  <button
                    type="button"
                    className="captcha-refresh"
                    onClick={loadCaptcha}
                    aria-label="Get a new question"
                  >
                    ↻
                  </button>
                </div>
              )}

              {errors.captcha && <span className="error">{errors.captcha}</span>}
            </div>
          </div>

          {status === 'error' && <div className="server-error">{serverError}</div>}

          <button
            type="submit"
            className="btn btn-primary submit-btn"
            disabled={status === 'loading' || captchaLoading || captchaFailed}
          >
            {status === 'loading' ? 'Sending...' : 'Request Appointment'}
          </button>

          <p className="form-note">
            This is a request. The clinic will confirm your slot by phone / WhatsApp.
          </p>
        </form>

        {/* ===== Clinic info (right side) ===== */}
        <aside className="appt-side">
          <div className="card appt-fee">
            <h3>Consultation Fee</h3>
            <strong>Rs. 1,500</strong>
            <span>15 minutes per appointment</span>
          </div>

          <div className="card">
            <h3>Clinic Timings</h3>
            <ul className="appt-list">
              <li>
                <span>Mon - Sat</span>
                <strong>2:00 - 4:00 PM</strong>
              </li>
              <li>
                <span>Mon - Sat</span>
                <strong>7:00 - 10:00 PM</strong>
              </li>
              <li>
                <span>Sunday</span>
                <strong>Closed</strong>
              </li>
            </ul>
          </div>

          <div className="card appt-contact">
            <h3>Need Help?</h3>
            <p>Al Rehman Hospital, Sharqpur Road, Lahore</p>
            <a href="tel:+924237189891">042-37189891-3</a>
            <a href="tel:+923316814965">0331-6814965</a>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default AppointmentForm