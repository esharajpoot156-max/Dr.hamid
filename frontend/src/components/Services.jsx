import { useState } from 'react'

// Professional line icons (used when a picture is missing)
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

// Services list. Pictures go in frontend/public/services/ with these file names.
const services = [
  { icon: Baby, title: 'Newborn & Neonatal Care', image: '/services/newborn.jpg' },
  { icon: Syringe, title: 'Vaccination & Immunization', image: '/services/vaccination.jpg' },
  { icon: TrendingUp, title: 'Growth & Nutrition Assessment', image: '/services/growth.jpg' },
  { icon: Brain, title: 'Developmental & Behavioural Assessment', image: '/services/developmental.jpg' },
  { icon: Wind, title: 'Asthma, Allergy & Respiratory Care', image: '/services/asthma.jpg' },
  { icon: Thermometer, title: 'Fever & Childhood Infections', image: '/services/fever.jpg' },
  { icon: HeartPulse, title: 'Chronic Childhood Disease Management', image: '/services/chronic.jpg' },
  { icon: Apple, title: 'Feeding & Nutritional Counselling', image: '/services/feeding.jpg' },
  { icon: Users, title: 'Adolescent Healthcare', image: '/services/adolescent.jpg' },
  { icon: Microscope, title: 'Basic Diagnostic Services', image: '/services/diagnostic.jpg' },
  { icon: Stethoscope, title: 'Circumcision', image: '/services/circumcision.jpg' },
]

// Conditions treated (from the doctor's list)
const conditions = [
  'Routine Health Monitoring',
  'Diarrhoea',
  'Recurrent Tonsillitis',
  'Pneumonia',
  'Febrile Fits',
  'Rickets',
  'Anemia',
  'Thalassemia',
  'TB',
  'All Types of Allergies',
  'Asthma',
  'Malnutrition',
  'Obesity',
  'Short Stature',
  'Autism',
  'ADHD',
  'Speech Delay',
  'Epilepsy',
  'All Other Childhood Problems',
]

// One service card: picture on top, falls back to the icon if the picture fails to load
function ServiceCard({ icon: Icon, title, image }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <div className="card service-card">
      {image && !imgFailed ? (
        <img
          src={image}
          alt={title}
          className="service-image"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="service-icon">
          <Icon size={30} strokeWidth={1.8} />
        </div>
      )}
      <h3>{title}</h3>
    </div>
  )
}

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
          {services.map((s) => (
            <ServiceCard key={s.title} {...s} />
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