import { Link } from 'react-router-dom'

function Footer() {
  // Current year updates automatically
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container footer-inner">
        {/* Doctor name, specialty and qualifications */}
        <div className="footer-brand">
          <h3>Dr. Hamid Raza</h3>
          <p>Child Specialist (Pediatrician)</p>
          <p>MBBS, MD (KEMU), PGPN (Boston University, USA)</p>
        </div>

        {/* Quick links: sections of the home page + the appointment page */}
        <ul className="footer-links">
          <li><Link to="/#home">Home</Link></li>
          <li><Link to="/#about">About</Link></li>
          <li><Link to="/#services">Services</Link></li>
          <li><Link to="/#clinic">Clinic</Link></li>
          <li><Link to="/appointment">Book Appointment</Link></li>
        </ul>

        {/* Contact details */}
        <div className="footer-contact">
          <p>Al Rehman Hospital, Sharqpur Road, Lahore</p>
          <p>
            <a href="tel:+924237189891">042-37189891-3</a>
          </p>
          <p>
            <a href="https://wa.me/923316814965" target="_blank" rel="noreferrer">
              WhatsApp: 0331-6814965
            </a>
          </p>
        </div>
      </div>

      {/* Copyright line */}
      <div className="footer-bottom">
        <p>© {year} Dr. Hamid Raza. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer