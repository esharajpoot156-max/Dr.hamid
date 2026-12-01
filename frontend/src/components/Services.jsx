
// List of child care services (replace with the doctor's real services)
const services = [
  {
    icon: '👶',
    title: 'Newborn & Infant Care',
    text: 'Complete checkups, feeding guidance and care for babies from birth.',
  },
  {
    icon: '💉',
    title: 'Vaccinations',
    text: 'Timely immunization following the recommended schedule.',
  },
  {
    icon: '📈',
    title: 'Growth & Development',
    text: 'Regular monitoring of height, weight and developmental milestones.',
  },
  {
    icon: '🤒',
    title: 'Fever, Cough & Infections',
    text: 'Diagnosis and treatment of common childhood illnesses.',
  },
  {
    icon: '🍎',
    title: 'Nutrition Guidance',
    text: 'Healthy diet plans for picky eaters, underweight or overweight children.',
  },
  {
    icon: '🌬️',
    title: 'Asthma & Allergies',
    text: 'Care and long-term management of breathing problems and allergies.',
  },
]

function Services() {
  return (
    // id="services" is used by the navbar link
    <section id="services" className="section section-soft">
      <div className="container">
        <div className="section-head">
          <h2>Child Care Services</h2>
          <p>Treatments, checkups and health concerns handled with care</p>
        </div>

        {/* One card per service */}
        <div className="grid">
          {services.map((service) => (
            <div key={service.title} className="card service-card">
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services