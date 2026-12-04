// Consultation schedule (from the doctor's details)
// Both sessions run on the same days, Monday to Saturday
const timings = [
  { day: 'Monday - Saturday', time: '2:00 PM - 4:00 PM' },
  { day: 'Monday - Saturday', time: '7:00 PM - 10:00 PM' },
  { day: 'Sunday', time: 'Closed' },
]

// Opens Google Maps with directions to the clinic (works on phone and desktop)
const directionsUrl =
  'https://www.google.com/maps/dir/?api=1&destination=Al+Rehman+Hospital+Al+Rehman+Garden+Phase+II+Sharqpur+Road+Lahore'

function Clinic() {
  return (
    // id="clinic" is used by the navbar link
    <section id="clinic" className="section">
      <div className="container">
        <div className="section-head">
          <h2>Clinic Information</h2>
          <p>Visit us or get in touch for any questions</p>
        </div>

        <div className="clinic-grid">
          {/* ===== Left side: address, timings, contact ===== */}
          <div className="clinic-info">
            {/* Address + directions button */}
            <div className="card clinic-card">
              <h3>📍 Address</h3>
              <p>
                Al Rehman Hospital,
                <br />
                Al Rehman Garden Phase II, Near Faizpur Interchange,
                <br />
                Sharqpur Road, Lahore 54950
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline clinic-directions"
              >
                Get Directions
              </a>
            </div>

            {/* Consultation days, timings and fee */}
            <div className="card clinic-card">
              <h3>🕒 Consultation Timings</h3>
              <ul className="timing-list">
                {timings.map((t) => (
                  <li key={t.day + t.time}>
                    <span>{t.day}</span>
                    <strong>{t.time}</strong>
                  </li>
                ))}
                <li>
                  <span>Consultation Fee</span>
                  <strong>Rs. 1,500</strong>
                </li>
                <li>
                  <span>Appointment Duration</span>
                  <strong>15 minutes</strong>
                </li>
              </ul>
            </div>

            {/* Phone and WhatsApp */}
            <div className="card clinic-card">
              <h3>📞 Contact</h3>
              <p>
                Phone: <a href="tel:+924237189891">042-37189891-3</a>
              </p>
              <p>
                Mobile: <a href="tel:+923316814965">0331-6814965</a>
              </p>
              <a
                href="https://wa.me/923316814965"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline clinic-whatsapp"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* ===== Right side: Google Map ===== */}
          <div className="clinic-map">
            {/* Map search for the hospital address.
                For an exact pin: Google Maps > Share > Embed a map > copy the src value */}
            <iframe
              title="Clinic location"
              src="https://www.google.com/maps?q=Al+Rehman+Hospital+Al+Rehman+Garden+Phase+II+Sharqpur+Road+Lahore&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Clinic