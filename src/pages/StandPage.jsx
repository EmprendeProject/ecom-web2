import { useEffect, useRef, useState } from 'react'
import { EcomLogo } from '../components/EcomLogo'
import { PlasmaBackdrop } from '../components/PlasmaBackdrop'
import './EcomSalesShared.css'

const WHATSAPP_NUMBER = '584226324938'
const DISPLAY_PHONE = '0422-6324938'

// URL opcional del VSL (Vimeo/YouTube embed). Si está vacía se muestra el espacio reservado.
const STAND_VSL_EMBED_URL = ''

function whatsappLink(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}

const METRICS = [
  {
    value: '+3.500',
    label: 'personas',
    text: 'asistieron a la última edición: emprendedores, dueños de ecommerce, marketers y empresarios.',
  },
  {
    value: '+70',
    label: 'marcas',
    text: 'participaron en 2026. Conoce otras empresas del ecosistema y abre nuevas oportunidades de negocio.',
  },
  {
    value: '3 días',
    label: 'de evento',
    text: '24, 25 y 26 de septiembre de 2027, en una nueva área que reúne stands, salón de conferencias y zona de networking.',
  },
]

const PARTICIPATING_BRANDS = [
  { name: 'ZOOM', style: 'style-bold' },
  { name: 'Dropi', style: 'style-clean' },
  { name: 'R4', style: 'style-bold' },
  { name: 'DHL', style: 'style-bold' },
  { name: 'Guaybo', style: 'style-clean' },
  { name: 'LATIN PAGOS', style: 'style-wide' },
  { name: 'Banco Activo', style: 'style-clean' },
  { name: 'ENTRECAJAS', style: 'style-wide' },
  { name: 'SMARTPAGOS', style: 'style-wide' },
  { name: 'TOTALPAGOS', style: 'style-wide' },
]

// Puedes agregar la propiedad `image` (URL o import) a cada slide cuando tengas las fotos reales del evento.
const GALLERY_SLIDES = [
  {
    id: 'guaybo',
    brand: 'Guaybo',
    caption: 'Guaybo en ECOM 2026',
    detail: 'Zona de stands · Activación de marca y captación en vivo',
  },
  {
    id: 'zoom',
    brand: 'ZOOM',
    caption: 'ZOOM en ECOM 2026',
    detail: 'Logística eCommerce conectando con tiendas online y emprendedores',
  },
  {
    id: 'dropi',
    brand: 'Dropi',
    caption: 'Dropi en ECOM 2026',
    detail: 'Demostraciones en vivo y cierres comerciales durante los 3 días',
  },
  {
    id: 'r4',
    brand: 'R4',
    caption: 'R4 en ECOM 2026',
    detail: 'Presencia de alto impacto frente a +3.500 asistentes',
  },
  {
    id: 'dhl',
    brand: 'DHL',
    caption: 'DHL en ECOM 2026',
    detail: 'Atención B2B y networking directo con dueños de negocio',
  },
  {
    id: 'latin-pagos',
    brand: 'LATIN PAGOS',
    caption: 'Latin Pagos en ECOM 2026',
    detail: 'Soluciones financieras para el ecosistema digital en Venezuela',
  },
]

const SPACE_ONLY_STANDS = [
  {
    id: 'space-2x2',
    variant: '2x2',
    size: '2×2 m',
    priceStage1: '$900',
    includes: ['Tabiquería', '1 punto de corriente', 'Escarapelas de marca'],
  },
  {
    id: 'space-3x2',
    variant: '3x2',
    size: '3×2 m',
    priceStage1: '$1.400',
    includes: ['Tabiquería', '1 punto de corriente', 'Escarapelas de marca'],
  },
  {
    id: 'space-3x3',
    variant: '3x3',
    size: '3×3 m',
    priceStage1: '$1.700',
    includes: ['Tabiquería', '1 punto de corriente', 'Escarapelas de marca'],
  },
  {
    id: 'space-custom',
    variant: 'custom',
    size: 'CUSTOM',
    includes: [
      'Elige las medidas que necesitas',
      'Diseña tu stand a tu manera',
      'Escríbenos y lo cotizamos',
    ],
  },
]

const FURNISHED_STANDS = [
  {
    id: 'full-2x2',
    variant: '2x2',
    size: '2×2 m',
    price: '$3.000',
    tax: '+ IVA',
    includes: ['Tabiquería', '1 punto de corriente', 'Escarapelas de marca', 'Mobiliario incluido'],
  },
  {
    id: 'full-3x2',
    variant: '3x2',
    size: '3×2 m',
    price: '$4.000',
    tax: '+ IVA',
    includes: ['Tabiquería', '1 punto de corriente', 'Escarapelas de marca', 'Mobiliario incluido'],
  },
  {
    id: 'full-3x3',
    variant: '3x3',
    size: '3×3 m',
    price: '$5.000',
    tax: '+ IVA',
    includes: ['Tabiquería', '1 punto de corriente', 'Escarapelas de marca', 'Mobiliario incluido'],
  },
  {
    id: 'full-custom',
    variant: 'custom',
    size: 'CUSTOM',
    includes: [
      'Stand modular a tu medida',
      'Mobiliario y diseño personalizados',
      'Escríbenos y lo cotizamos',
    ],
  },
]

const FOUNDER_BONUSES = [
  'Acceso al After Office',
  'Acceso al cóctel de bienvenida',
  'Acceso a las Mastermind del evento',
]

function PlayTriangleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5z" />
    </svg>
  )
}

function SpaceBoothIllustration({ variant }) {
  const isCustom = variant === 'custom'
  const label = variant === 'custom' ? 'CUSTOM' : `Stand ${variant.replace('x', '×')} m`
  const backW = variant === '2x2' ? 116 : variant === '3x2' ? 148 : 172
  const leftX = (280 - backW) / 2

  return (
    <svg viewBox="0 0 280 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="280" height="210" fill={isCustom ? '#2b1354' : '#f8f8fb'} />
      {/* Suelo */}
      <polygon
        points="20,185 260,185 232,148 48,148"
        fill={isCustom ? '#43207c' : '#e4e3ec'}
      />
      {/* Paredes laterales */}
      <polygon
        points={`34,36 ${leftX},52 ${leftX},152 34,174`}
        fill={isCustom ? '#5a2da4' : '#dcdbe6'}
        stroke={isCustom ? '#b48bff' : '#b7b5c7'}
        strokeWidth="1.5"
      />
      <polygon
        points={`246,36 ${leftX + backW},52 ${leftX + backW},152 246,174`}
        fill={isCustom ? '#5a2da4' : '#dcdbe6'}
        stroke={isCustom ? '#b48bff' : '#b7b5c7'}
        strokeWidth="1.5"
      />
      {/* Pared trasera */}
      <rect
        x={leftX}
        y="52"
        width={backW}
        height="100"
        fill={isCustom ? '#ffffff' : '#ffffff'}
        stroke={isCustom ? '#a855f7' : '#b7b5c7'}
        strokeWidth="1.5"
      />
      {/* Divisiones de tabiquería */}
      <line
        x1={leftX + backW / 3}
        y1="52"
        x2={leftX + backW / 3}
        y2="152"
        stroke={isCustom ? '#e9d5ff' : '#e5e5ef'}
        strokeWidth="1"
      />
      <line
        x1={leftX + (backW * 2) / 3}
        y1="52"
        x2={leftX + (backW * 2) / 3}
        y2="152"
        stroke={isCustom ? '#e9d5ff' : '#e5e5ef'}
        strokeWidth="1"
      />
      {/* Etiqueta medida o branding custom */}
      {isCustom ? (
        <>
          <rect x={leftX + 38} y="76" width="96" height="44" rx="6" fill="#f3e8ff" />
          <text
            x="140"
            y="102"
            textAnchor="middle"
            fill="#6d1ee8"
            fontSize="12"
            fontWeight="700"
            fontFamily="Space Grotesk, sans-serif"
          >
            TU MARCA
          </text>
        </>
      ) : (
        <text
          x="140"
          y="26"
          textAnchor="middle"
          fill="#2d2640"
          fontSize="11"
          fontWeight="700"
          fontFamily="Space Grotesk, sans-serif"
        >
          {label}
        </text>
      )}
      {/* Silueta humana de escala */}
      <circle cx={leftX + 32} cy="108" r="8" fill={isCustom ? '#a855f7' : '#181424'} />
      <path
        d={`M${leftX + 22},120 C${leftX + 22},116 ${leftX + 42},116 ${leftX + 42},120 L${leftX + 40},166 L${leftX + 34},166 L${leftX + 32},142 L${leftX + 30},166 L${leftX + 24},166 Z`}
        fill={isCustom ? '#7c2ae8' : '#181424'}
      />
    </svg>
  )
}

function FurnishedBoothIllustration({ variant }) {
  const isWide = variant === '3x3' || variant === 'custom'
  const isMedium = variant === '3x2'

  return (
    <svg viewBox="0 0 280 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id={`bg-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#351470" />
          <stop offset="100%" stopColor="#14052b" />
        </linearGradient>
        <linearGradient id={`wall-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c2ae8" />
          <stop offset="100%" stopColor="#4c11a8" />
        </linearGradient>
      </defs>
      <rect width="280" height="210" fill={`url(#bg-${variant})`} />
      {/* Suelo del stand */}
      <polygon points="18,188 262,188 236,152 44,152" fill="#210c45" />
      {/* Estructura blanca lateral */}
      <polygon points="34,34 62,48 62,154 34,174" fill="#f3ebff" />
      <polygon points="246,34 218,48 218,154 246,174" fill="#e5d7ff" />
      {/* Pared trasera iluminada */}
      <rect x="62" y="48" width="156" height="106" fill={`url(#wall-${variant})`} />
      <rect x="74" y="60" width="132" height="62" rx="8" fill="rgba(255,255,255,0.12)" stroke="#e9d5ff" strokeWidth="1.2" />
      <text
        x="140"
        y="94"
        textAnchor="middle"
        fill="#ffffff"
        fontSize={isMedium ? '15' : '13'}
        fontWeight="700"
        letterSpacing="1.5"
        fontFamily="Space Grotesk, sans-serif"
      >
        {variant === 'custom' ? 'DISEÑO CUSTOM' : 'TU MARCA'}
      </text>
      {/* Focos superiores */}
      <circle cx="96" cy="48" r="4" fill="#ffffff" />
      <circle cx="140" cy="48" r="4" fill="#ffffff" />
      <circle cx="184" cy="48" r="4" fill="#ffffff" />
      {/* Counter de recepción con logo e */}
      <rect
        x={isWide ? '146' : '106'}
        y="128"
        width="68"
        height="34"
        rx="4"
        fill="#ffffff"
      />
      <rect
        x={isWide ? '146' : '106'}
        y="128"
        width="68"
        height="7"
        rx="2"
        fill="#c084fc"
      />
      <text
        x={isWide ? '180' : '140'}
        y="153"
        textAnchor="middle"
        fill="#6d1ee8"
        fontSize="14"
        fontWeight="800"
        fontFamily="Space Grotesk, sans-serif"
      >
        e
      </text>
      {/* Mobiliario lounge extra en 3x2, 3x3 y custom */}
      {(isWide || isMedium) && (
        <>
          <rect x="76" y="138" width="44" height="20" rx="5" fill="#d8b4fe" />
          <rect x="84" y="130" width="28" height="10" rx="3" fill="#ffffff" />
        </>
      )}
    </svg>
  )
}

function useRevealOnScroll(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const items = root.querySelectorAll('[data-reveal]')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    items.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [rootRef])
}

export default function StandPage() {
  const rootRef = useRef(null)
  const touchStartXRef = useRef(null)
  const [slideIndex, setSlideIndex] = useState(0)

  useRevealOnScroll(rootRef)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Stands eCOM® 2027 — Haz crecer tu marca en el evento #1 de eCommerce en VZLA'
    return () => {
      document.title = previousTitle
    }
  }, [])

  const currentSlide = GALLERY_SLIDES[slideIndex]

  function stepSlide(delta) {
    setSlideIndex((prev) => (prev + delta + GALLERY_SLIDES.length) % GALLERY_SLIDES.length)
  }

  function handleTouchStart(event) {
    touchStartXRef.current = event.touches[0]?.clientX ?? null
  }

  function handleTouchEnd(event) {
    const startX = touchStartXRef.current
    const endX = event.changedTouches[0]?.clientX
    touchStartXRef.current = null
    if (startX == null || endX == null) return
    const diff = startX - endX
    if (Math.abs(diff) > 45) {
      stepSlide(diff > 0 ? 1 : -1)
    }
  }

  return (
    <div className="es-page" ref={rootRef}>
      <PlasmaBackdrop stage="intro" />

      <header className="es-header">
        <div className="es-container es-header-inner">
          <a href="#inicio" className="es-brand" aria-label="eCOM® 2027 — Stands">
            <EcomLogo className="es-brand-logo" />
          </a>
          <div className="es-header-right">
            <nav className="es-header-nav" aria-label="Secciones">
              <a href="/stand3d1">Mapa 3D</a>
              <a href="#tamanos">Tamaños</a>
              <a href="#llave-en-mano">Con mobiliario</a>
              <a href="#precios">Precios</a>
            </nav>
            <span className="es-header-meta">24 · 25 · 26 SEPT 2027 · C.C. LÍDER, CARACAS</span>
          </div>
        </div>
      </header>

      <main className="es-main">
        {/* 1. HERO + VSL */}
        <section id="inicio" className="es-section es-hero" aria-labelledby="stand-hero-title">
          <div className="es-container es-hero-inner">
            <span className="es-kicker">STANDS ECOM 2027</span>

            <h1 id="stand-hero-title" className="es-hero-title">
              <span>Haz crecer tu marca</span>
              <strong>con un stand en ECOM</strong>
            </h1>

            <p className="es-vsl-lead">
              ¿Quieres saber por qué tu marca debe estar en ECOM? <strong>MIRA ESTE VIDEO</strong>
            </p>

            <div className="es-vsl-frame">
              {STAND_VSL_EMBED_URL ? (
                <iframe
                  src={STAND_VSL_EMBED_URL}
                  title="Video oficial Stands eCOM 2027"
                  allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                  allowFullScreen
                />
              ) : (
                <div className="es-vsl-placeholder">
                  <div className="es-play-btn" aria-hidden="true">
                    <PlayTriangleIcon />
                  </div>
                  <p className="es-vsl-label">Espacio para el VSL (video)</p>
                </div>
              )}
            </div>

            <p className="es-hero-copy">
              El evento de ecommerce más grande de Venezuela. En la última edición reunió a más de
              3.500 personas y más de 70 marcas.
            </p>

            <a href="#tamanos" className="primary-glow-btn">
              <span className="btn-sheen" aria-hidden="true" />
              <span>Reservar mi stand</span>
              <span className="btn-arrow" aria-hidden="true">
                ⟶
              </span>
            </a>
          </div>
        </section>

        {/* 2. POR QUÉ TENER TU STAND EN ECOM */}
        <section id="por-que" className="es-section" aria-labelledby="stand-why-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="stand-why-title" className="es-section-title">
                Por qué tener tu <span className="es-hl">stand en ECOM</span>
              </h2>
            </header>

            <div className="es-grid-3">
              {METRICS.map((metric) => (
                <article key={metric.value} className="es-card">
                  <span className="es-stat-num">{metric.value}</span>
                  <strong className="es-stat-label">{metric.label}</strong>
                  <p className="es-card-copy">{metric.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. MARCAS QUE HAN PARTICIPADO + CARRUSEL + MAPA 3D */}
        <section id="marcas" className="es-section es-brands-section" aria-labelledby="stand-brands-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="stand-brands-title" className="es-section-title">
                Marcas que <span className="es-hl">han participado</span>
              </h2>
            </header>
          </div>

          <div className="es-marquee-stack" aria-label="Marcas que han tenido stand en eCOM">
            <div className="es-marquee-row">
              {[0, 1].map((dup) => (
                <div key={dup} className="es-marquee-track" aria-hidden={dup === 1}>
                  {PARTICIPATING_BRANDS.map((brand) => (
                    <span key={`${dup}-${brand.name}`} className={`es-brand-mark ${brand.style}`}>
                      {brand.name}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="es-container" data-reveal>
            <div
              className="es-gallery"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="es-gallery-viewport">
                <div className="es-gallery-slide">
                  {currentSlide.image ? (
                    <img src={currentSlide.image} alt={currentSlide.caption} loading="lazy" />
                  ) : (
                    <div className="es-gallery-art">
                      <span className="es-kicker">EXPOSITOR OFICIAL · ECOM 2026</span>
                      <strong className="es-gallery-art-brand">{currentSlide.brand}</strong>
                      <p className="es-gallery-art-sub">{currentSlide.detail}</p>
                    </div>
                  )}
                </div>

                <span className="es-gallery-caption">{currentSlide.caption}</span>

                <button
                  type="button"
                  className="es-gallery-arrow prev"
                  onClick={() => stepSlide(-1)}
                  aria-label="Foto anterior"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="es-gallery-arrow next"
                  onClick={() => stepSlide(1)}
                  aria-label="Foto siguiente"
                >
                  →
                </button>
              </div>

              <div className="es-gallery-dots" role="tablist" aria-label="Galería de marcas">
                {GALLERY_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIndex}
                    aria-label={slide.caption}
                    className={`es-gallery-dot ${idx === slideIndex ? 'is-active' : ''}`}
                    onClick={() => setSlideIndex(idx)}
                  />
                ))}
              </div>
            </div>

            {/* Banner conectado directo al Mapa 3D interactivo (/stand3d1) */}
            <div className="es-map-banner">
              <p>
                Antes de elegir stand y tamaño, mira el mapa de nuestro evento, para que confirmes
                en dónde quieres estar…
              </p>
              <a href="/stand3d1" className="primary-glow-btn btn-compact">
                <span className="btn-sheen" aria-hidden="true" />
                <span>Ver mapa 3D →</span>
              </a>
            </div>
          </div>
        </section>

        {/* 4. ELIJAMOS EL TAMAÑO DE TU STAND (SOLO ESPACIO) */}
        <section id="tamanos" className="es-section" aria-labelledby="stand-sizes-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="stand-sizes-title" className="es-section-title">
                ¿Estás listo para <span className="es-hl">estar en ECOM?</span>
              </h2>
              <p className="es-section-sub">
                Elijamos el <strong>TAMAÑO</strong> de tu <strong>STAND</strong>.
              </p>
            </header>

            <div className="es-stands-grid">
              {SPACE_ONLY_STANDS.map((stand) => (
                <article key={stand.id} className="es-stand-card">
                  <div className="es-stand-visual">
                    <SpaceBoothIllustration variant={stand.variant} />
                  </div>
                  <div className="es-stand-body">
                    <h3 className="es-stand-size">{stand.size}</h3>
                    <span className="es-stand-kicker">INCLUYE</span>
                    <ul className="es-stand-list">
                      {stand.includes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <a
                      href={whatsappLink(
                        `Hola, quiero reservar un stand solo espacio ${stand.size} en eCOM 2027.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="es-stand-cta"
                    >
                      {stand.priceStage1 ? `Reservar · ${stand.priceStage1}` : 'Cotizar medida'}
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <p className="es-stands-note">
              Si ya tienes tu stand o tu proveedor de mobiliario de stand,{' '}
              <strong>estas ofertas son perfectas para ti.</strong>
            </p>
          </div>
        </section>

        {/* 5. AHORA... ¿REQUIERES STAND? (CON MOBILIARIO INCLUIDO) */}
        <section id="llave-en-mano" className="es-section" aria-labelledby="stand-full-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="stand-full-title" className="es-section-title">
                Ahora… ¿requieres <span className="es-hl">STAND?</span> Tenemos las siguientes
                ofertas:
              </h2>
            </header>

            <div className="es-stands-grid">
              {FURNISHED_STANDS.map((stand) => (
                <article key={stand.id} className="es-stand-card">
                  <div className="es-stand-visual is-furnished">
                    <FurnishedBoothIllustration variant={stand.variant} />
                  </div>
                  <div className="es-stand-body">
                    <h3 className="es-stand-size">{stand.size}</h3>
                    {stand.price && (
                      <div className="es-stand-price">
                        <strong>{stand.price}</strong>
                        <span>{stand.tax}</span>
                      </div>
                    )}
                    <span className="es-stand-kicker">INCLUYE</span>
                    <ul className="es-stand-list">
                      {stand.includes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <a
                      href={whatsappLink(
                        `Hola, me interesa el stand con mobiliario incluido ${stand.size}${stand.price ? ` (${stand.price} + IVA)` : ''} para eCOM 2027.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="es-stand-cta"
                    >
                      {stand.price ? 'Reservar stand' : 'Cotizar custom'}
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <p className="es-stands-disclaimer">
              Imágenes referenciales (ilustraciones). El diseño final puede variar.
            </p>
          </div>
        </section>

        {/* 6. MIENTRAS ANTES RESERVAS, MENOS PAGAS (SOLO ESPACIO) */}
        <section id="precios" className="es-section" aria-labelledby="stand-prices-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="stand-prices-title" className="es-section-title">
                Mientras antes reservas, <span className="es-hl">menos pagas</span>
              </h2>
              <p className="es-section-sub">Precios de stand solo espacio, en dólares (USD).</p>
            </header>

            <div className="es-stages-grid">
              <article className="es-stage-card">
                <span className="es-stage-label">ETAPA ACTUAL</span>
                <h3 className="es-stage-name">Fundadores</h3>
                <p className="es-stage-dates">Del 3 al 31 de enero de 2027</p>
                <ul className="es-price-rows">
                  <li>
                    <span>Stand 2×2</span>
                    <strong>$900</strong>
                  </li>
                  <li>
                    <span>Stand 3×2</span>
                    <strong>$1.400</strong>
                  </li>
                  <li>
                    <span>Stand 3×3</span>
                    <strong>$1.700</strong>
                  </li>
                </ul>
              </article>

              <article className="es-stage-card is-next">
                <span className="es-stage-label">ETAPA SIGUIENTE</span>
                <h3 className="es-stage-name">Leales</h3>
                <div className="es-price-ribbon">LOS PRECIOS SUBEN</div>
              </article>
            </div>
          </div>
        </section>

        {/* 7. BONO EXCLUSIVO ETAPA FUNDADORES */}
        <section className="es-section" aria-labelledby="stand-bonus-title">
          <div className="es-container" data-reveal>
            <div className="es-bonus-card">
              <span className="es-bonus-kicker">SOLO EN LA ETAPA FUNDADORES</span>
              <h2 id="stand-bonus-title" className="es-bonus-title">
                Si reservas tu stand del 3 al 31 de enero, <strong>recibes además:</strong>
              </h2>
              <ul className="es-bonus-pills">
                {FOUNDER_BONUSES.map((bonus) => (
                  <li key={bonus}>{bonus}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 8. CIERRE WHATSAPP */}
        <section id="contacto" className="es-section es-closing" aria-labelledby="stand-close-title">
          <div className="es-narrow es-closing-inner" data-reveal>
            <h2 id="stand-close-title" className="es-closing-title">
              Reserva tu stand <span className="es-underline">ahora</span>
            </h2>
            <p className="es-closing-copy">
              Hablemos por WhatsApp para elegir tu tamaño y asegurar tu lugar en la etapa que más te
              convenga.
            </p>
            <a
              href={whatsappLink(
                'Hola, quiero reservar un stand para mi marca en eCOM 2027. ¿Qué ubicaciones están disponibles?',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-glow-btn"
            >
              <span className="btn-sheen" aria-hidden="true" />
              <span>Escribir por WhatsApp</span>
              <span className="btn-arrow" aria-hidden="true">
                ⟶
              </span>
            </a>
            <a href={`tel:+${WHATSAPP_NUMBER}`} className="es-phone">
              {DISPLAY_PHONE}
            </a>
          </div>
        </section>
      </main>

      <footer className="es-footer">
        <EcomLogo className="es-footer-logo" />
        <p>ECOM 2027 · 24, 25 y 26 de septiembre · C.C. Líder, Caracas · Precios sujetos a cambios</p>
      </footer>
    </div>
  )
}
