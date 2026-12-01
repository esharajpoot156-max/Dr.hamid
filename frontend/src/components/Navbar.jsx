import { useState } from 'react'

// Navigation links. "id" must match the section id used in each component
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
        {/* Logo / doctor name */}
        <a href="#home" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-icon">+</span>
          <span>
            Dr. Hamid Raza
            <small>Child Specialist</small>
          </span>
        </a>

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
            <a key={link.id} href={`#${link.id}`} onClick={closeMenu}>
              {link.label}
            </a>
          ))}

          <a
            href="#appointment"
            className="btn btn-primary navbar-cta"
            onClick={closeMenu}
          >
            Book Appointment
          </a>
        </nav>
      </div>
    </header>
  )
}

export default Navbar