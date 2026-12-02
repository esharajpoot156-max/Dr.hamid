import { useState } from 'react'
import { Link } from 'react-router-dom'

// Navigation links. Each one scrolls to a section on the home page ("/#id")
const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'clinic', label: 'Clinic' },
]

function Navbar() {
  // Controls whether the mobile menu is open or closed
  const [open, setOpen] = useState(false)

  // Close the mobile menu after a link is clicked
  const closeMenu = () => setOpen(false)

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Logo / doctor name: goes to the top of the home page */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-icon">+</span>
          <span>
            Dr. Hamid Raza
            <small>Child Specialist</small>
          </span>
        </Link>

        {/* Hamburger button (visible on mobile only) */}
        <button
          className={`navbar-toggle ${open ? 'is-open' : ''}`}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Links + Book Appointment button */}
        <nav className={`navbar-menu ${open ? 'is-open' : ''}`}>
          {links.map((link) => (
            // "/#about" works from any page: it opens Home, then scrolls
            <Link key={link.id} to={`/#${link.id}`} onClick={closeMenu}>
              {link.label}
            </Link>
          ))}

          {/* Opens the separate appointment page */}
          <Link
            to="/appointment"
            className="btn btn-primary navbar-cta"
            onClick={closeMenu}
          >
            Book Appointment
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default Navbar