// Qualifications (from the doctor's details)
const qualifications = [
  { title: 'MBBS', detail: 'King Edward Medical University (KEMU), Lahore' },
  { title: 'MD Pediatric Medicine', detail: 'King Edward Medical University (KEMU), Lahore' },
  { title: 'PGPN', detail: 'Boston University, USA' },
]

// Hospital / clinic experience (from the doctor's details)
// "role" is optional: if it is missing, only the years are shown
const experience = [
  {
    place: 'Al Rehman Hospital, Lahore',
    role: 'Child Specialist',
    years: '12 years of experience',
  },
  {
    place: 'Mayo Hospital, Lahore',
    years: '12 years',
  },
]

// Areas of expertise shown as small tags (taken from the client's services list)
const expertise = [
  'Newborn & Neonatal Care',
  'Vaccination & Immunization',
  'Growth & Nutrition',
  'Developmental & Behavioural Care',
  'Asthma, Allergy & Respiratory Care',
  'Chronic Childhood Diseases',
  'Adolescent Healthcare',
]

function About() {
  return (
    // id="about" is used by the navbar link
    <section id="about" className="section">
      <div className="container">
        <div className="section-head">
          <h2>About Dr. Hamid Raza</h2>
          <p>Qualifications, experience and areas of expertise</p>
        </div>

        <div className="about-grid">
          {/* ===== Qualifications card ===== */}
          <div className="card">
            <h3>Qualifications</h3>
            <ul className="about-list">
              {qualifications.map((q) => (
                <li key={q.title}>
                  <strong>{q.title}</strong>
                  <span>{q.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ===== Experience card ===== */}
          <div className="card">
            <h3>Experience</h3>
            <ul className="about-list">
              {experience.map((e) => (
                <li key={e.place}>
                  <strong>{e.place}</strong>
                  <span>
                    {e.role ? `${e.role} · ${e.years}` : e.years}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ===== Areas of expertise tags ===== */}
        <div className="expertise">
          <h3>Areas of Expertise</h3>
          <div className="expertise-tags">
            {expertise.map((item) => (
              <span key={item} className="tag">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default About