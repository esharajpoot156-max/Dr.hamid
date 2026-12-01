import nodemailer from 'nodemailer'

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

// Create the email sender using the SMTP details from .env
const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true', // true only for port 465
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

// Send the appointment details to the doctor
export const sendAppointmentEmail = async (data) => {
  const transporter = createTransporter()

  // Escape every value once, then reuse below
  const parentName = escapeHtml(data.parentName)
  const childName = escapeHtml(data.childName)
  const childAge = escapeHtml(data.childAge)
  const issue = escapeHtml(data.issue)
  const description = escapeHtml(data.description).replace(/\n/g, '<br>')
  const contactNumber = escapeHtml(data.contactNumber)
  const preferredTime = escapeHtml(formatDateTime(data.appointmentDateTime))

  // Helper to build one table row
  const row = (label, value) => `
    <tr>
      <td style="padding:10px 14px;background:#f6fbfc;font-weight:bold;width:36%;border-bottom:1px solid #e3eef0;">${label}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #e3eef0;">${value}</td>
    </tr>`

  // HTML version of the email (clean table layout)
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e3eef0;border-radius:10px;overflow:hidden;">
      <div style="background:#0e9aa7;color:#fff;padding:18px 22px;">
        <h2 style="margin:0;">New Appointment Request</h2>
      </div>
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
  const text = [
    'New Appointment Request',
    '',
    `Parent / Guardian: ${data.parentName}`,
    `Child's Name: ${data.childName}`,
    `Child's Age: ${data.childAge}`,
    `Issue / Concern: ${data.issue}`,
    `Description: ${data.description}`,
    `Preferred Date & Time: ${formatDateTime(data.appointmentDateTime)}`,
    `Contact Number: ${data.contactNumber}`,
  ].join('\n')

  await transporter.sendMail({
    from: `"Dr. Hamid Raza Website" <${process.env.SMTP_USER}>`,
    to: process.env.DOCTOR_EMAIL,
    subject: `New Appointment Request: ${data.childName} (${data.issue})`,
    text,
    html,
  })
}