import { useEffect } from 'react'
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom'

// Shared parts of every page
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Extra polish: progress bar, WhatsApp button, back-to-top, scroll animations
import Polish from './components/Polish'

// Opening (loading) screen
import Intro from './components/intro.jsx'

// Home page sections
import Hero from './components/Hero'
import About from './components/About'
import Services from './components/Services'
import Clinic from './components/Clinic'

// Appointment page
import AppointmentForm from './components/AppointmentForm'

// Scrolls to the right place after every page change:
// - "/#about" scrolls to the About section
// - any other page starts from the top
function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const section = document.getElementById(hash.slice(1))
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

// Layout: Navbar on top, page content in the middle, Footer at the bottom
function Layout() {
  return (
    <>
      <ScrollManager />
      <Polish />
      <Navbar />
      <main>
        {/* The current page is shown here */}
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

// Home page: introduction, about, services and clinic details
function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <Clinic />
    </>
  )
}

// Separate appointment booking page
function AppointmentPage() {
  return <AppointmentForm />
}

function App() {
  return (
    <>
    <Intro />
    <Routes>
      <Route element={<Layout />}>
        {/* Home page at "/" */}
        <Route path="/" element={<HomePage />} />

        {/* Appointment page at "/appointment" */}
        <Route path="/appointment" element={<AppointmentPage />} />

        {/* Any unknown address goes back to the home page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
    </>
  )
}

export default App