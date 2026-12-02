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
      <section className="section section-soft appointment-page">
        <div className="container">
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
    <section className="section section-soft appointment-page">
      <div className="container">
        {/* Link back to the home page */}
        <Link to="/" className="back-link">
          ← Back to Home
        </Link>

        <div className="section-head">
          <h2>Book an Appointment</h2>
          <p>Fill in the form and the clinic will contact you to confirm</p>
        </div>

        <form className="card appointment-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            {/* 1. Parent / Guardian Name */}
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

            {/* 2. Child's Name */}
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

            {/* 3. Child's Age */}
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

            {/* 4. Issue / Concern */}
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

            {/* 6. Preferred Appointment Date & Time (15-minute slots) */}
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
              {/* Small hint showing the clinic hours */}
              <span className="field-hint">
                Mon - Sat: 2-4 PM and 7-10 PM (15-minute appointments)
              </span>
              {errors.appointmentDateTime && (
                <span className="error">{errors.appointmentDateTime}</span>
              )}
            </div>

            {/* 7. Contact Number */}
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
          </div>

          {/* 5. Description (full width) */}
          <div className="form-group">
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

          {/* Our own math CAPTCHA (spam protection) */}
          <div className="form-group">
            <label htmlFor="captchaAnswer">Security Question *</label>

            {captchaFailed ? (
              // Backend could not be reached: let the user retry
              <div className="captcha-row">
                <span className="captcha-fail">Could not load the question.</span>
                <button type="button" className="captcha-refresh" onClick={loadCaptcha}>
                  Try again
                </button>
              </div>
            ) : (
              <div className="captcha-row">
                {/* The math question, e.g. "7 + 4 =" */}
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

                {/* Get a different question */}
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

          {/* Error message from the server */}
          {status === 'error' && <div className="server-error">{serverError}</div>}

          <button
            type="submit"
            className="btn btn-primary submit-btn"
            disabled={status === 'loading' || captchaLoading || captchaFailed}
          >
            {status === 'loading' ? 'Sending...' : 'Request Appointment'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default AppointmentForm