import { useEffect, useMemo, useState } from 'react'
import { EcomLogo } from './components/EcomLogo'
import { PlasmaBackdrop } from './components/PlasmaBackdrop'
import './App.css'

function getNextSeptemberTarget() {
  const now = new Date()
  const currentYear = now.getFullYear()
  // Target September 1st at 00:00 local time of the next upcoming September
  let target = new Date(currentYear, 8, 1, 0, 0, 0)
  if (now >= target) {
    target = new Date(currentYear + 1, 8, 1, 0, 0, 0)
  }
  return target
}

function calculateTimeLeft(targetDate) {
  const diff = Math.max(0, targetDate.getTime() - Date.now())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

const TICKER_ITEMS = [
  'EDICIÓN 2027',
  'ECOM 2027',
  'NOS VEMOS EN SEPTIEMBRE',
  'EL EVENTO MÁS GRANDE DE ECOMMERCE EN VZLA',
  'EDICIÓN 2027',
  'ECOM 2027',
  'NOS VEMOS EN SEPTIEMBRE',
  'EL EVENTO MÁS GRANDE DE ECOMMERCE EN VZLA',
]

function App() {
  const targetDate = useMemo(() => getNextSeptemberTarget(), [])
  const targetYear = targetDate.getFullYear()
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate))
  const [showNotify, setShowNotify] = useState(false)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pointer, setPointer] = useState({ x: 50, y: 50 })

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [targetDate])

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setPointer({ x, y })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
    setEmail('')
  }

  return (
    <div
      className="ecom-shell"
      onPointerMove={handlePointerMove}
      style={{
        '--pointer-x': `${pointer.x}%`,
        '--pointer-y': `${pointer.y}%`,
      }}
    >
      <PlasmaBackdrop />

      {/* Top micro-header directly inspired by the reference visual */}
      <header className="top-bar">
        <p className="top-eyebrow">EL EVENTO MÁS GRANDE DE ECOMMERCE EN VZLA</p>
      </header>

      {/* Main focal centerpiece */}
      <main className="hero-stage">
        <div className="brand-lockup">
          <EcomLogo className="brand-logo" />
        </div>

        <div className="status-pill" role="status">
          <span className="status-dot" aria-hidden="true" />
          <span>PRÓXIMAMENTE · EDICIÓN {targetYear}</span>
        </div>

        <h1 className="hero-headline" aria-label="¡Página en construcción! Nos vemos en septiembre">
          <span className="headline-kicker">¡Página en</span>
          <span className="headline-display">CONSTRUCCIÓN!</span>
          <span className="headline-subrow">
            <span className="headline-subtext">Nos vemos en</span>
            <span className="foil-sticker">
              <span className="foil-sticker-shine" aria-hidden="true" />
              <span className="foil-sticker-peel" aria-hidden="true" />
              <span className="foil-sticker-text">(septiembre)</span>
            </span>
          </span>
        </h1>

        <p className="hero-copy">
          Estamos preparando una nueva experiencia digital para la próxima edición de eCOM.
          Muy pronto abriremos puertas.
        </p>

        {/* Minimalist countdown */}
        <section className="countdown" aria-label={`Cuenta regresiva a septiembre ${targetYear}`}>
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.days}</span>
            <span className="countdown-label">DÍAS</span>
          </div>
          <span className="countdown-sep" aria-hidden="true">
            :
          </span>
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.hours}</span>
            <span className="countdown-label">HORAS</span>
          </div>
          <span className="countdown-sep" aria-hidden="true">
            :
          </span>
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.minutes}</span>
            <span className="countdown-label">MIN</span>
          </div>
          <span className="countdown-sep" aria-hidden="true">
            :
          </span>
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.seconds}</span>
            <span className="countdown-label">SEG</span>
          </div>
        </section>

        {/* Hairline outline pill CTA inspired by the "DESLIZA →" pill in the reference */}
        <div className="cta-zone">
          {!showNotify && !submitted && (
            <button
              type="button"
              className="outline-pill-btn"
              onClick={() => setShowNotify(true)}
            >
              <span>AVÍSAME AL LANZAR</span>
              <span className="pill-arrow" aria-hidden="true">
                ⟶
              </span>
            </button>
          )}

          {showNotify && !submitted && (
            <form className="notify-form" onSubmit={handleSubmit}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                aria-label="Tu correo electrónico"
                className="notify-input"
                autoFocus
              />
              <button type="submit" className="notify-submit">
                ANOTARME ⟶
              </button>
            </form>
          )}

          {submitted && (
            <p className="notify-confirmed" role="status">
              <span className="confirmed-check" aria-hidden="true">
                ✦
              </span>
              ¡Anotado! Te avisaremos apenas abramos en septiembre.
            </p>
          )}
        </div>
      </main>

      {/* Bottom edge repeating micro-marquee inspired by the lower edge of the reference */}
      <footer className="bottom-ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span className="ticker-item" key={idx}>
              {item}
            </span>
          ))}
        </div>
      </footer>
    </div>
  )
}

export default App
