import { useEffect, useState } from 'react'
import { Stethoscope } from 'lucide-react'

// Opening screen: logo, name and a loading bar that counts 0 - 100%.
// It shows on every full page load, then fades away.
function Intro() {
  const [percent, setPercent] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduce ? 500 : 2200 // how long the bar takes (ms)
    const start = performance.now()
    let frame

    // Smooth start and finish
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

    const step = (now) => {
      const t = Math.min((now - start) / duration, 1)
      setPercent(Math.round(ease(t) * 100))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)

    // After the bar is full: tell the page to start, then fade out
    const leaveTimer = setTimeout(() => {
      setLeaving(true)
      document.documentElement.classList.add('intro-done')
      window.dispatchEvent(new Event('intro-done'))
    }, duration + 350)

    const hideTimer = setTimeout(() => setVisible(false), duration + 350 + 700)

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(leaveTimer)
      clearTimeout(hideTimer)
    }
  }, [])

  if (!visible) return null

  return (
    <div className={`intro ${leaving ? 'is-leaving' : ''}`} role="status" aria-label="Loading">
      <div className="intro-inner">
        <div className="intro-logo">
          <Stethoscope size={44} strokeWidth={1.6} />
          <span className="intro-ring" />
        </div>

        <h1 className="intro-name">
          Dr. Hamid <span>Raza</span>
        </h1>
        <p className="intro-tagline">Caring for your child's health</p>

        <div className="intro-bar">
          <div className="intro-bar-fill" style={{ width: `${percent}%` }} />
        </div>
        <span className="intro-percent">{percent}%</span>
      </div>
    </div>
  )
}

export default Intro