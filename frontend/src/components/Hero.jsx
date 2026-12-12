import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const SLIDE_COUNT = 3
const AUTOPLAY_MS = 4000

// Splits a sentence into words so each word can rise in one after another
function Words({ text, accent = false, start = 0 }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      <span className={`word ${accent ? 'accent-text' : ''}`} style={{ '--i': start + i }}>
        {word}
      </span>{' '}
    </Fragment>
  ))
}

function Hero() {
  // Which slide is visible (0, 1 or 2)
  const [index, setIndex] = useState(0)
  // Autoplay stops while the visitor hovers or touches the slider
  const [paused, setPaused] = useState(false)
  // Starting point of a finger swipe
  const [touchX, setTouchX] = useState(null)
  // Sliding starts only after the opening screen has finished
  const [ready, setReady] = useState(() =>
    document.documentElement.classList.contains('intro-done')
  )

  useEffect(() => {
    const onDone = () => setReady(true)
    window.addEventListener('intro-done', onDone)
    return () => window.removeEventListener('intro-done', onDone)
  }, [])

  const go = (i) => setIndex((i + SLIDE_COUNT) % SLIDE_COUNT)

  // Automatic sliding (off when the visitor prefers reduced motion)
  useEffect(() => {
    if (paused || !ready) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % SLIDE_COUNT), AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [index, paused, ready])

  // Swipe left / right on phones
  const onTouchEnd = (e) => {
    if (touchX === null) return
    const diff = e.changedTouches[0].clientX - touchX
    if (Math.abs(diff) > 50) go(diff < 0 ? index + 1 : index - 1)
    setTouchX(null)
  }

  const slideProps = (i) => ({
    className: `hero-slide ${index === i ? 'is-active' : ''}`,
    'aria-hidden': index !== i,
    inert: index !== i,
  })

  return (
    // id="home" is used by the navbar link
    <section
      id="home"
      className="hero hero-slider"
      aria-roledescription="carousel"
      aria-label="Introduction"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        setPaused(true)
        setTouchX(e.touches[0].clientX)
      }}
      onTouchEnd={(e) => {
        onTouchEnd(e)
        setPaused(false)
      }}
    >
      <div className="hero-viewport">
        <div className="hero-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {/* ===== Slide 1: introduction ===== */}
          <div {...slideProps(0)}>
            <div className="container hero-inner">
              <div className="hero-text">
                <span className="hero-badge">Child Specialist (Pediatrician)</span>

                <h1>
                  <Words text="Caring for your child's health," />
                  <Words text="every step of the way" accent start={5} />
                </h1>

                <p>
                  Hello, I'm Dr. Hamid Raza, a child specialist at Al Rehman Hospital, Lahore. 
                  I hold an MBBS, MD (KEMU), and PGPN from Boston University, USA. 
                  I am committed to providing attentive, reliable, and professional medical care to children,
                   with a focus on their health and well-being.
                </p>

                <div className="hero-actions">
                  <Link to="/appointment" className="btn btn-primary">
                    Book Appointment
                  </Link>
                  <a href="#services" className="btn btn-outline">
                    Our Services
                  </a>
                </div>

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

              <div className="hero-image">
                <img src="/doctor.jpg" alt="Dr. Hamid Raza, Child Specialist" />
              </div>
            </div>
          </div>

          {/* ===== Slide 2: services ===== */}
          <div {...slideProps(1)}>
            <div className="container hero-inner">
              <div className="hero-text">
                <span className="hero-badge">Our Services</span>

                <h1>
                  <Words text="Complete care," />
                  <Words text="from newborn to teenager" accent start={2} />
                </h1>

                <p>
                  Vaccination, growth and nutrition checks, asthma and allergy care,
                  fever and infection treatment, and much more for children of every
                  age.
                </p>

                <div className="hero-actions">
                  <Link to="/appointment" className="btn btn-primary">
                    Book Appointment
                  </Link>
                  <a href="#services" className="btn btn-outline">
                    View All Services
                  </a>
                </div>
              </div>

              <div className="hero-image hero-image--plain">
                <img src="/services/vaccination.jpg" alt="Child vaccination" />
              </div>
            </div>
          </div>

          {/* ===== Slide 3: clinic timings ===== */}
          <div {...slideProps(2)}>
            <div className="container hero-inner">
              <div className="hero-text">
                <span className="hero-badge">Clinic Information</span>

                <h1>
                  <Words text="Visit us at" />
                  <Words text="Al Rehman Hospital, Lahore" accent start={3} />
                </h1>

                <p>
                  Book your child's visit online. The clinic will call or message you
                  on WhatsApp to confirm your appointment.
                </p>

                <div className="hero-actions">
                  <Link to="/appointment" className="btn btn-primary">
                    Book Appointment
                  </Link>
                  <a href="#clinic" className="btn btn-outline">
                    Clinic Details
                  </a>
                </div>
              </div>

              <div className="hero-timing">
                <h3>Consultation Timings</h3>
                <ul>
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
                  <li>
                    <span>Fee</span>
                    <strong>Rs. 1,500</strong>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Arrows */}
      <button
        type="button"
        className="hero-arrow hero-arrow--prev"
        aria-label="Previous slide"
        onClick={() => go(index - 1)}
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        className="hero-arrow hero-arrow--next"
        aria-label="Next slide"
        onClick={() => go(index + 1)}
      >
        <ChevronRight size={22} />
      </button>

      {/* Dots */}
      <div className="hero-dots">
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <button
            key={i}
            type="button"
            className={`hero-dot ${index === i ? 'is-active' : ''}`}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={index === i}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  )
}

export default Hero