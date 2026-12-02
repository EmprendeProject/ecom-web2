import { useEffect, useState } from 'react'
import { EcomLogo } from './EcomLogo'

export function IntroHeroStage({ onStart }) {
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (introDone) return undefined
    const timer = window.setTimeout(() => {
      setIntroDone(true)
    }, 2200)
    return () => window.clearTimeout(timer)
  }, [introDone])

  return (
    <section
      className={`stage-panel intro-hero-stage ${introDone ? 'is-ready' : 'is-intro'}`}
      aria-label="Bienvenida eCOM 2027"
    >
      {/* Plasma ignition ring & beam shown during the intro animation */}
      <div className="intro-fx" aria-hidden="true">
        <div className="intro-scan-beam" />
        <div className="intro-shockwave" />
      </div>

      {/* Animated metallic eCOM® logo */}
      <div className="intro-logo-wrap">
        <EcomLogo className="intro-logo" animated />
        <div className="logo-light-sweep" aria-hidden="true" />
      </div>

      {/* Subtle loading telemetry visible only while the intro animates */}
      <div className="intro-telemetry" aria-hidden={introDone}>
        <span className="telemetry-label">PREPARANDO EXPERIENCIA · EDICIÓN 2027</span>
        <span className="telemetry-track">
          <span className="telemetry-bar" />
        </span>
      </div>

      {/* Hero content & primary CTA revealed right after the logo animation */}
      <div className="intro-reveal-block" aria-hidden={!introDone}>
        <div className="status-pill">
          <span className="status-dot" aria-hidden="true" />
          <span>EDICIÓN 2027 · ACCESO ANTICIPADO</span>
        </div>

        <h1 className="hero-headline" aria-label="¿Preparados para la edición 2027?">
          <span className="headline-kicker">¿Preparados para la</span>
          <span className="headline-display-row">
            <span className="headline-display">EDICIÓN</span>
            <span className="foil-sticker foil-sticker-hero">
              <span className="foil-sticker-shine" aria-hidden="true" />
              <span className="foil-sticker-peel" aria-hidden="true" />
              <span className="foil-sticker-text">(2027)</span>
            </span>
          </span>
        </h1>

        <p className="hero-copy">
          El punto de encuentro donde marcas, creadores y líderes del comercio digital
          definen lo que viene en Venezuela.
        </p>

        <div className="hero-cta-wrap">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={onStart}
            tabIndex={introDone ? 0 : -1}
          >
            <span className="btn-sheen" aria-hidden="true" />
            <span>ASISTIR A ECOM 2027</span>
            <span className="btn-arrow" aria-hidden="true">
              ⟶
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
