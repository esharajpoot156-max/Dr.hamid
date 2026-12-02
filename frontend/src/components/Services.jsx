// Professional line icons (one for each service)
import {
  Baby,
  Syringe,
  TrendingUp,
  Brain,
  Wind,
  Thermometer,
  HeartPulse,
  Apple,
  Users,
  Microscope,
  Stethoscope,
} from 'lucide-react'

// Services list (from the client's message), each with its icon component
const services = [
  { icon: Baby, title: 'Newborn & Neonatal Care' },
  { icon: Syringe, title: 'Vaccination & Immunization' },
  { icon: TrendingUp, title: 'Growth & Nutrition Assessment' },
  { icon: Brain, title: 'Developmental & Behavioural Assessment' },
  { icon: Wind, title: 'Asthma, Allergy & Respiratory Care' },
  { icon: Thermometer, title: 'Fever & Childhood Infections' },
  { icon: HeartPulse, title: 'Chronic Childhood Disease Management' },
  { icon: Apple, title: 'Feeding & Nutritional Counselling' },
  { icon: Users, title: 'Adolescent Healthcare' },
  { icon: Microscope, title: 'Basic Diagnostic Services' },
  { icon: Stethoscope, title: 'Circumcision' },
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
          {services.map(({ icon: Icon, title }) => (
            <div key={title} className="card service-card">
              <div className="service-icon">
                <Icon size={30} strokeWidth={1.8} />
              </div>
              <h3>{title}</h3>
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