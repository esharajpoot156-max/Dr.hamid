import { Link } from 'react-router-dom'

function Hero() {
  return (
    // id="home" is used by the navbar link
    <section id="home" className="hero">
      <div className="container hero-inner">
        {/* ===== Left side: text content ===== */}
        <div className="hero-text">
          <span className="hero-badge">Child Specialist (Pediatrician)</span>

          <h1>
            Caring for your child's health, <span>every step of the way</span>
          </h1>

          <p>
            Hello, I'm Dr. Hamid Raza. MBBS, MD (KEMU), PGPN (Boston University,
            USA). I provide gentle, trusted and professional healthcare for
            infants, toddlers and children at Al Rehman Hospital, Lahore.
          </p>

          {/* Buttons: main call-to-action + secondary link */}
          <div className="hero-actions">
            {/* Opens the separate appointment page */}
            <Link to="/appointment" className="btn btn-primary">
              Book Appointment
            </Link>

            {/* Scrolls to the Services section on this page */}
            <a href="#services" className="btn btn-outline">
              Our Services
            </a>
          </div>

          {/* Quick facts from the doctor's details */}
          <ul className="hero-stats">
            <li>
              <strong>12+</strong>
              <span>Years Experience</span>
            </li>
            <li>
              <strong>Rs. 1,500</strong>
              <span>Consultation Fee</span>
            </li>
            <li>
              <strong>15 min</strong>
              <span>Per Appointment</span>
            </li>
          </ul>
        </div>

        {/* ===== Right side: doctor photo (from frontend/public/doctor.jpg) ===== */}
        <div className="hero-image">
          <img src="/doctor.jpg" alt="Dr. Hamid Raza, Child Specialist" />
        </div>
      </div>
    </section>
  )
}

export default Hero