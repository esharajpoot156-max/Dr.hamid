// Import all website sections (we will create each one in the next steps)
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Services from './components/Services'
import Clinic from './components/Clinic'
import AppointmentForm from './components/AppointmentForm'
import Footer from './components/Footer'

function App() {
  return (
    <>
      {/* Sticky top navigation bar */}
      <Navbar />

      <main>
        {/* Home: doctor introduction + "Book Appointment" button */}
        <Hero />

        {/* Qualifications, experience and expertise */}
        <About />

        {/* Child care services list */}
        <Services />

        {/* Clinic address, timings and contact details */}
        <Clinic />

        {/* Online appointment booking form */}
        <AppointmentForm />
      </main>

      {/* Footer with copyright and quick links */}
      <Footer />
    </>
  )
}

export default App