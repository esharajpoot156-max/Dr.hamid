import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { MessageCircle, ArrowUp } from 'lucide-react'

// Elements that fade in when they scroll into view
const REVEAL_SELECTOR = [
  '.section-head',
  '.card:not(.appointment-form):not(.confirmation)',
  '.clinic-map',
  '.expertise h3',
  '.tag',
].join(',')

function Polish() {
  const { pathname } = useLocation()
  const [progress, setProgress] = useState(0)
  const [showTop, setShowTop] = useState(false)

  // ===== Scroll progress bar, scroll-to-top button, navbar shadow =====
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? (y / max) * 100 : 0)
      setShowTop(y > 500)
      document.body.classList.toggle('is-scrolled', y > 10)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ===== Fade-in on scroll (runs again on every page change) =====
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const els = document.querySelectorAll(REVEAL_SELECTOR)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target
          el.classList.add('in-view')
          observer.unobserve(el)
          // remove the stagger delay later so hover animations stay instant
          setTimeout(() => {
            el.style.transitionDelay = ''
          }, 1000)
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )

    els.forEach((el) => {
      const index = Array.from(el.parentElement.children).indexOf(el)
      el.style.transitionDelay = `${(index % 6) * 70}ms`
      el.classList.add('reveal')
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [pathname])

  return (
    <>
      {/* Thin progress bar at the very top */}
      <div className="scroll-progress" style={{ width: `${progress}%` }} />

      {/* Floating WhatsApp button */}
      <a
        href="https://wa.me/923316814965"
        target="_blank"
        rel="noreferrer"
        className="float-whatsapp"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={28} strokeWidth={1.8} />
        <span>Chat with us</span>
      </a>

      {/* Back to top button */}
      <button
        type="button"
        className={`float-top ${showTop ? 'is-visible' : ''}`}
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp size={22} strokeWidth={2} />
      </button>
    </>
  )
}

export default Polish