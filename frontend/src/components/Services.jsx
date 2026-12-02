// Services list (from the client's message)
const services = [
  { icon: '👶', title: 'Newborn & Neonatal Care' },
  { icon: '💉', title: 'Vaccination & Immunization' },
  { icon: '📈', title: 'Growth & Nutrition Assessment' },
  { icon: '🧠', title: 'Developmental & Behavioural Assessment' },
  { icon: '🫁', title: 'Asthma, Allergy & Respiratory Care' },
  { icon: '🤒', title: 'Fever & Childhood Infections' },
  { icon: '❤️', title: 'Chronic Childhood Disease Management' },
  { icon: '🍼', title: 'Feeding & Nutritional Counselling' },
  { icon: '🧑‍⚕️', title: 'Adolescent Healthcare' },
  { icon: '🔬', title: 'Basic Diagnostic Services' },
  { icon: '🩺', title: 'Circumcision' },
]

// Common conditions treated (from the client's message)
const conditions = [
  'Chronic Diarrhoea',
  'Recurrent Tonsillitis',
  'Pneumonia',
  'Anemia',
  'Thalassemia',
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
            </div>
          ))}
        </div>

        {/* Conditions treated (reuses the tag styles from the About section) */}
        <div className="expertise">
          <h3>Conditions We Treat</h3>
          <div className="expertise-tags">
            {conditions.map((item) => (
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

export default Services