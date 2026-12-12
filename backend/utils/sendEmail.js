// Escape special characters so user input cannot inject HTML into the email
const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// Turn "2026-12-05T17:00" into a readable date and time
const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

// Turn "2026-12-15" into "Tuesday, 15 December 2026"
const formatDay = (value) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

// Turn "19:15" into "7:15 PM"
const formatTime = (value) => {
  const [hour, minute] = value.split(':').map(Number)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${suffix}`
}

// Send the appointment details to the doctor using Mailjet's HTTPS API
// (works on Render free tier because it does not use SMTP ports)
export const sendAppointmentEmail = async (data) => {
  // Escape every value once, then reuse below
  const parentName = escapeHtml(data.parentName)
  const childName = escapeHtml(data.childName)
  const childAge = escapeHtml(data.childAge)
  const issue = escapeHtml(data.issue)
  const description = escapeHtml(data.description).replace(/\n/g, '<br>')
  const contactNumber = escapeHtml(data.contactNumber)
  const preferredTime = escapeHtml(formatDateTime(data.appointmentDateTime))

  // Patient serial number (null if the database was not available)
  const patient = data.patient
  const patientNo = patient ? patient.patientNumber : 'Not available'
  const patientStatus = !patient
    ? 'Could not be assigned (database problem)'
    : patient.isReturning
      ? `Returning patient (visit #${patient.visitCount})`
      : 'New patient'

  // Daily booking counts (null if the database was not available)
  const stats = data.stats
  const dayLabel = stats ? escapeHtml(formatDay(stats.appointmentDate)) : ''
  const timeLabel = stats ? formatTime(stats.appointmentTime) : ''

  // Helper to build one table row
  const row = (label, value) => `
    <tr>
      <td style="padding:10px 14px;background:#f6fbfc;font-weight:bold;width:36%;border-bottom:1px solid #e3eef0;">${label}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #e3eef0;">${value}</td>
    </tr>`

  // HTML version of the email (clean table layout)
  const htmlPart = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e3eef0;border-radius:10px;overflow:hidden;">
      <div style="background:#0e9aa7;color:#fff;padding:18px 22px;">
        <h2 style="margin:0;">New Appointment Request</h2>
      </div>
      <div style="padding:16px 22px;background:#e6f6f7;border-bottom:1px solid #e3eef0;">
        <div style="font-size:12px;letter-spacing:1px;color:#5b6b7c;">PATIENT NO.</div>
        <div style="font-size:28px;font-weight:bold;color:#0a7a85;">${patientNo}</div>
        <div style="font-size:13px;color:#5b6b7c;">${patientStatus}</div>
      </div>
      ${
        stats
          ? `<div style="padding:14px 22px;background:#fff8ee;border-bottom:1px solid #e3eef0;font-size:14px;color:#1f2d3d;">
        <div>Bookings for <b>${dayLabel}</b>: <b style="font-size:20px;color:#e8872b;">${stats.dayCount}</b></div>
        <div style="margin-top:6px;">People booked at <b>${timeLabel}</b> on this day: <b style="font-size:20px;color:#e8872b;">${stats.slotCount}</b></div>
        <div style="margin-top:6px;color:#5b6b7c;">Booking requests received today: <b>${stats.todayCount}</b></div>
      </div>`
          : ''
      }
      <table style="width:100%;border-collapse:collapse;font-size:15px;">
        ${row('Parent / Guardian', parentName)}
        ${row("Child's Name", childName)}
        ${row("Child's Age", childAge)}
        ${row('Issue / Concern', issue)}
        ${row('Description', description)}
        ${row('Preferred Date & Time', preferredTime)}
        ${row('Contact Number', `<a href="tel:${contactNumber}">${contactNumber}</a>`)}
      </table>
      <p style="padding:14px 22px;color:#5b6b7c;font-size:13px;margin:0;">
        Sent from the appointment form on Dr. Hamid Raza's website.
      </p>
    </div>`

  // Plain text version (for email apps that don't show HTML)
  const textPart = [
    'New Appointment Request',
    '',
    `Patient No.: ${patientNo} (${patientStatus})`,
    ...(stats
      ? [
          `Bookings for ${formatDay(stats.appointmentDate)}: ${stats.dayCount}`,
          `People booked at ${timeLabel} on this day: ${stats.slotCount}`,
          `Booking requests received today: ${stats.todayCount}`,
        ]
      : []),
    '',
    `Parent / Guardian: ${data.parentName}`,
    `Child's Name: ${data.childName}`,
    `Child's Age: ${data.childAge}`,
    `Issue / Concern: ${data.issue}`,
    `Description: ${data.description}`,
    `Preferred Date & Time: ${formatDateTime(data.appointmentDateTime)}`,
    `Contact Number: ${data.contactNumber}`,
  ].join('\n')

  // Mailjet uses Basic auth: API key as username, Secret key as password
  const auth = Buffer.from(
    `${process.env.MAILJET_API_KEY}:${process.env.MAILJET_SECRET_KEY}`
  ).toString('base64')

  // Call Mailjet's API (stops waiting after 15 seconds instead of hanging)
  const response = await fetch('https://api.mailjet.com/v3.1/send', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      Messages: [
        {
          // Must be a sender address you verified in Mailjet
          From: {
            Email: process.env.SENDER_EMAIL,
            Name: 'Dr. Hamid Raza Website',
          },
          To: [{ Email: process.env.DOCTOR_EMAIL }],
          Subject: `${patient ? `[${patient.patientNumber}] ` : ''}New Appointment Request: ${data.childName} (${data.issue})`,
          TextPart: textPart,
          HTMLPart: htmlPart,
        },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  })

  // Show the real reason in the server logs if Mailjet rejects the email
  if (!response.ok) {
    const details = await response.text()
    throw new Error(`Mailjet error ${response.status}: ${details}`)
  }
}