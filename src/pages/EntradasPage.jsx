import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import recapGifVideo from '../assets/gif-ecom-web-ligero.mp4'
import { EcomLogo } from '../components/EcomLogo'
import { PlasmaBackdrop } from '../components/PlasmaBackdrop'
import './EntradasPage.css'

const LiderVenue3D = lazy(() => import('../components/LiderVenue3D.jsx'))

// Video provisional del VSL de entradas (Vimeo 1257398166). Reemplazar por el VSL definitivo cuando esté listo.
const SALES_VIDEO_EMBED_URL =
  'https://player.vimeo.com/video/1257398166?badge=0&autopause=0&player_id=0&app_id=58479&playsinline=1&title=0&byline=0&portrait=0&dnt=1&transparent=0&color=9333ea'

// Enlaces opcionales de pasarela de pago por tipo de entrada.
// Si alguno queda vacío, el botón "COMPRAR" abre el modal de reserva con el resumen de la entrada.
const CHECKOUT_URLS = {
  un_dia: '',
  pasaporte: '',
  vip: '',
}

const AUDIENCE_PROFILES = [
  {
    num: '01',
    title: 'Si haces marketing',
    detail: 'Publicidad digital, Meta Ads y estrategias probadas para escalar resultados.',
  },
  {
    num: '02',
    title: 'Si eres dueño de negocio',
    detail: 'Automatización, tecnología y sistemas para llevar tu empresa al siguiente nivel.',
  },
  {
    num: '03',
    title: 'Si eres emprendedor',
    detail: 'Hoja de ruta práctica, referentes reales y oportunidades para impulsar tu proyecto.',
  },
  {
    num: '04',
    title: 'Si eres community manager',
    detail: 'Creación de contenido estratégico, tendencias y tácticas que sí convierten.',
  },
  {
    num: '05',
    title: 'Si amas el mundo del ecommerce',
    detail: 'Inteligencia artificial aplicada, casos reales y networking con todo el ecosistema.',
  },
  {
    num: '06',
    title: 'Si tienes un negocio físico',
    detail: 'Claves para digitalizar tu operación y vender por internet de forma rentable.',
  },
  {
    num: '07',
    title: 'Si tienes una tienda online',
    detail: 'Optimización de ventas, tráfico y procesos para multiplicar tu facturación.',
  },
]

const TICKETS = [
  {
    id: 'un_dia',
    tier: 'silver',
    stamp: 'ECOM 2027 · ADMITE UNO',
    name: 'ENTRADA DE 1 DÍA',
    highlight: 'ACCESO A SOLO UN DÍA DEL EVENTO',
    price: '$25',
    tax: '+ IVA',
    benefits: [
      'Acceso a zona de conferencias',
      'Acceso a zona de stands',
      'Acceso a zona de networking',
    ],
  },
  {
    id: 'pasaporte',
    tier: 'pearl',
    stamp: 'ECOM 2027 · ADMITE UNO',
    name: 'PASAPORTE',
    highlight: 'ACCESO A LOS 3 DÍAS DEL EVENTO',
    price: '$55',
    tax: '+ IVA',
    benefits: [
      'Acceso a zona de conferencias',
      'Acceso a zona de stands',
      'Acceso a zona de networking',
      'Beneficios exclusivos (por etapa de compra)',
    ],
  },
  {
    id: 'vip',
    tier: 'gold',
    stamp: 'ECOM 2027 · ADMITE UNO',
    name: 'VIP',
    highlight: 'ACCESO A LOS 3 DÍAS DEL EVENTO',
    price: '$220',
    tax: '+ IVA',
    benefits: [
      'Acceso a zona de conferencias',
      'Acceso a zona de stands',
      'Acceso a zona de networking',
      'Libreta ECOM',
      'Mastermind privadas',
      'Acceso a cóctel de bienvenida',
      'Acceso a zonas VIP',
      'Escarapela VIP',
      'Bases de datos de marcas',
      'Acceso a evento After Office',
      'Obsequio sorpresa',
      'Beneficios exclusivos (por etapa de compra)',
    ],
  },
]

const TESTIMONIALS = [
  {
    id: 't1',
    quote: '“Texto del testimonio”',
    author: 'Nombre · Negocio',
  },
  {
    id: 't2',
    quote: '“Texto del testimonio”',
    author: 'Nombre · Negocio',
  },
  {
    id: 't3',
    quote: '“Texto del testimonio”',
    author: 'Nombre · Negocio',
  },
]

const COMPARISON_BENEFITS = [
  { id: 'conferencias', label: 'Acceso a zona de conferencias' },
  { id: 'stands', label: 'Acceso a zona de stands' },
  { id: 'networking', label: 'Acceso a zona de networking' },
  { id: 'libreta', label: 'Libreta ECOM' },
  { id: 'mastermind1', label: 'Mastermind privada #1' },
  { id: 'after_office', label: 'Acceso a evento After Office' },
  { id: 'obsequio', label: 'Obsequio sorpresa' },
  { id: 'mastermind2', label: 'Mastermind privada #2' },
  { id: 'coctel', label: 'Acceso a cóctel de bienvenida' },
  { id: 'zonas_vip', label: 'Acceso a zonas VIP' },
  { id: 'bases_datos', label: 'Bases de datos de marcas' },
  { id: 'escarapela', label: 'Escarapela VIP' },
  { id: 'meet_greet', label: 'Meet and greet' },
]

const STAGES = [
  {
    id: 'fundadores',
    pill: 'FUNDADORES',
    kicker: 'ETAPA ACTUAL',
    title: 'FUNDADORES',
    dates: 'DEL 3 AL 31 DE ENERO DE 2027',
    isCurrent: true,
    note: '',
    prices: {
      un_dia: '$25 + IVA',
      pasaporte: '$55 + IVA',
      vip: '$220 + IVA',
    },
    matrix: {
      conferencias: [true, true, true],
      stands: [true, true, true],
      networking: [true, true, true],
      libreta: [true, true, true],
      mastermind1: [true, true, true],
      after_office: [true, true, true],
      obsequio: [true, true, true],
      mastermind2: [false, true, true],
      coctel: [false, false, true],
      zonas_vip: [false, false, true],
      bases_datos: [false, false, true],
      escarapela: [false, false, true],
      meet_greet: [false, false, true],
    },
  },
  {
    id: 'leales',
    pill: 'LEALES',
    kicker: 'PRÓXIMA ETAPA',
    title: 'LEALES',
    dates: 'DEL 1 DE FEBRERO AL 30 DE ABRIL DE 2027',
    isCurrent: false,
    note: 'Abre al finalizar Fundadores con una tarifa mayor. Los beneficios exclusivos varían según la etapa de compra.',
    prices: {
      un_dia: 'Precio mayor',
      pasaporte: 'Precio mayor',
      vip: 'Precio mayor',
    },
    matrix: {
      conferencias: [true, true, true],
      stands: [true, true, true],
      networking: [true, true, true],
      libreta: [false, 'stage', true],
      mastermind1: [false, 'stage', true],
      after_office: [false, 'stage', true],
      obsequio: [false, 'stage', true],
      mastermind2: [false, 'stage', true],
      coctel: [false, false, true],
      zonas_vip: [false, false, true],
      bases_datos: [false, false, true],
      escarapela: [false, false, true],
      meet_greet: [false, false, true],
    },
  },
  {
    id: 'decididos',
    pill: 'DECIDIDOS',
    kicker: 'TERCERA ETAPA',
    title: 'DECIDIDOS',
    dates: 'DEL 1 DE MAYO AL 31 DE JULIO DE 2027',
    isCurrent: false,
    note: 'Tercera etapa de venta con incremento de precio. Aprovecha hoy el precio más bajo en Etapa Fundadores.',
    prices: {
      un_dia: 'Precio mayor',
      pasaporte: 'Precio mayor',
      vip: 'Precio mayor',
    },
    matrix: {
      conferencias: [true, true, true],
      stands: [true, true, true],
      networking: [true, true, true],
      libreta: [false, 'stage', true],
      mastermind1: [false, 'stage', true],
      after_office: [false, 'stage', true],
      obsequio: [false, 'stage', true],
      mastermind2: [false, 'stage', true],
      coctel: [false, false, true],
      zonas_vip: [false, false, true],
      bases_datos: [false, false, true],
      escarapela: [false, false, true],
      meet_greet: [false, false, true],
    },
  },
  {
    id: 'ultima_llamada',
    pill: 'ÚLTIMA LLAMADA',
    kicker: 'ETAPA FINAL',
    title: 'ÚLTIMA LLAMADA',
    dates: 'DEL 1 DE AGOSTO AL 24 DE SEPTIEMBRE DE 2027',
    isCurrent: false,
    note: 'Últimos cupos antes del evento con la tarifa más alta. Asegura tu cupo hoy en Etapa Fundadores.',
    prices: {
      un_dia: 'Tarifa final',
      pasaporte: 'Tarifa final',
      vip: 'Tarifa final',
    },
    matrix: {
      conferencias: [true, true, true],
      stands: [true, true, true],
      networking: [true, true, true],
      libreta: [false, 'stage', true],
      mastermind1: [false, 'stage', true],
      after_office: [false, 'stage', true],
      obsequio: [false, 'stage', true],
      mastermind2: [false, 'stage', true],
      coctel: [false, false, true],
      zonas_vip: [false, false, true],
      bases_datos: [false, false, true],
      escarapela: [false, false, true],
      meet_greet: [false, false, true],
    },
  },
]

const FAQ_ITEMS = [
  {
    q: '¿Dónde y cuándo es ECOM 2027?',
    a: 'Se realiza en el Centro Comercial Líder, en Caracas, los días 24, 25 y 26 de septiembre de 2027.',
  },
  {
    q: '¿Qué diferencia hay entre la entrada de 1 día y el pasaporte?',
    a: 'La entrada de 1 día te da acceso a un solo día del evento, el que elijas. El pasaporte te da acceso a los 3 días.',
  },
  {
    q: '¿Qué incluye la entrada VIP?',
    a: 'Acceso los 3 días y todos los beneficios de la tabla: masterminds privadas, zonas VIP, cóctel de bienvenida, bases de datos de marcas, escarapela VIP, After Office y obsequio sorpresa.',
  },
  {
    q: '¿Los precios incluyen IVA?',
    a: 'No. Los precios mostrados son más IVA.',
  },
  {
    q: '¿Cuándo sube el precio de las entradas?',
    a: 'Hay cuatro etapas de compra: Fundadores (3 al 31 de enero), Leales (1 de febrero al 30 de abril), Decididos (1 de mayo al 31 de julio) y Última llamada (1 de agosto al 24 de septiembre). Cada etapa tiene un precio mayor.',
  },
]

function PlayTriangleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.2 8.4l3.1 3.1 6.5-6.8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function useEntradasHead() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Entradas eCOM® 2027 — El evento más grande de eCommerce en Venezuela'

    const metaDesc = document.head.querySelector('meta[name="description"]')
    const previousDesc = metaDesc?.getAttribute('content')
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Asegura tus entradas para eCOM® 2027 en el Centro Comercial Líder, Caracas (24, 25 y 26 de septiembre de 2027). Etapa Fundadores disponible.',
      )
    }

    return () => {
      document.title = previousTitle
      if (metaDesc && previousDesc) {
        metaDesc.setAttribute('content', previousDesc)
      }
    }
  }, [])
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

export default function EntradasPage() {
  const rootRef = useRef(null)
  const touchStartXRef = useRef(null)
  const [activeStageIndex, setActiveStageIndex] = useState(0)
  const [selectedTicket, setSelectedTicket] = useState(null)

  useEntradasHead()
  useRevealOnScroll(rootRef)

  useEffect(() => {
    const src = 'https://player.vimeo.com/api/player.js'
    if (document.querySelector(`script[src="${src}"]`)) return
    const script = document.createElement('script')
    script.src = src
    script.async = true
    document.body.appendChild(script)
  }, [])

  const activeStage = STAGES[activeStageIndex]

  function stepStage(delta) {
    setActiveStageIndex((prev) => (prev + delta + STAGES.length) % STAGES.length)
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
    if (Math.abs(diff) > 48) {
      stepStage(diff > 0 ? 1 : -1)
    }
  }

  function handleBuyTicket(ticket) {
    const checkoutUrl = CHECKOUT_URLS[ticket.id]
    if (checkoutUrl) {
      window.open(checkoutUrl, '_blank', 'noopener,noreferrer')
      return
    }
    setSelectedTicket(ticket)
  }

  useEffect(() => {
    if (!selectedTicket) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') setSelectedTicket(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedTicket])

  return (
    <div className="ent-page" ref={rootRef}>
      <PlasmaBackdrop stage="intro" />

      <main className="ent-main">
        {/* 1. HERO + VIDEO DE VENTA + CTA + DÓNDE / CUÁNDO */}
        <section id="inicio" className="ent-section ent-hero" aria-labelledby="ent-hero-title">
          <div className="ent-container ent-hero-inner">
            <a href="/" className="ent-hero-brand" aria-label="eCOM® 2027">
              <EcomLogo className="ent-hero-logo" />
            </a>

            <h1 id="ent-hero-title" className="ent-hero-title">
              <span>EL EVENTO MÁS GRANDE DE</span>
              <span>
                <span className="ent-accent-text">ECOMMERCE</span> EN VENEZUELA
              </span>
            </h1>

            {/* Video de venta (provisional) */}
            <div className={`ent-vsl-shell ${SALES_VIDEO_EMBED_URL ? 'has-video' : ''}`}>
              <div className="ent-vsl-ratio">
                {SALES_VIDEO_EMBED_URL ? (
                  <iframe
                    src={SALES_VIDEO_EMBED_URL}
                    title="Video de presentación eCOM® 2027"
                    allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <div className="ent-media-placeholder">
                    <div className="ent-play-orb" aria-hidden="true">
                      <PlayTriangleIcon />
                    </div>
                    <p className="ent-placeholder-label">Espacio para el video de venta</p>
                    <span className="ent-placeholder-sub">
                      Video oficial de lanzamiento · eCOM® 2027
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="ent-cta-wrap">
              <a href="#entradas" className="primary-glow-btn ent-cta-main">
                <span className="btn-sheen" aria-hidden="true" />
                <span>COMPRAR ENTRADAS</span>
                <span className="btn-arrow" aria-hidden="true">
                  ⟶
                </span>
              </a>
            </div>

            {/* Animación 3D transparente: CC Líder + logo eCOM 2027 */}
            <Suspense fallback={<div className="lider3d-fallback" aria-hidden="true" />}>
              <LiderVenue3D />
            </Suspense>

            {/* Tarjeta Dónde / Cuándo */}
            <div className="ent-logistics" aria-label="Lugar y fecha del evento">
              <div className="ent-logistics-col">
                <span className="ent-logistics-kicker">DÓNDE</span>
                <strong className="ent-logistics-value">CENTRO COMERCIAL LÍDER</strong>
                <span className="ent-logistics-sub">Caracas, Venezuela</span>
              </div>
              <div className="ent-logistics-divider" aria-hidden="true" />
              <div className="ent-logistics-col">
                <span className="ent-logistics-kicker">CUÁNDO</span>
                <strong className="ent-logistics-value">24, 25 Y 26 DE SEPTIEMBRE</strong>
                <span className="ent-logistics-sub">2027</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ASÍ SE VIVIÓ ECOM 2026 — Negro puro cinematográfico */}
        <section id="ecom-2026" className="ent-section ent-band-black" aria-labelledby="ent-recap-title">
          <div className="ent-container ent-narrow" data-reveal>
            <header className="ent-section-header">
              <h2 id="ent-recap-title" className="ent-section-title">
                <span>ASÍ SE VIVIÓ</span>{' '}
                <span className="foil-sticker foil-sticker-sm ent-inline-sticker">
                  <span className="foil-sticker-shine" aria-hidden="true" />
                  <span className="foil-sticker-peel" aria-hidden="true" />
                  <span className="foil-sticker-text">ECOM 2026</span>
                </span>
              </h2>
            </header>

            <div className="ent-media-stage ent-recap-stage">
              <video
                className="ent-recap-video"
                src={recapGifVideo}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="Así se vivió eCOM 2026"
              />
            </div>
          </div>
        </section>

        {/* 3. ESTO ES PARA TI SI... — Aurora púrpura animada + ruido */}
        <section id="para-ti" className="ent-section ent-band-aurora" aria-labelledby="ent-audience-title">
          <div className="ent-container ent-narrow" data-reveal>
            <header className="ent-section-header">
              <h2 id="ent-audience-title" className="ent-section-title">
                ESTO ES <span className="ent-accent-text">PARA TI SI...</span>
              </h2>
            </header>

            <div className="ent-fit-board">
              <div className="ent-fit-head" aria-hidden="true">
                <span>#</span>
                <span>PERFIL DEL ASISTENTE</span>
                <span className="ent-fit-head-right">ES PARA TI</span>
              </div>

              <ul className="ent-fit-rows">
                {AUDIENCE_PROFILES.map((item) => (
                  <li key={item.num} className="ent-fit-row">
                    <span className="ent-fit-num">{item.num}</span>
                    <div className="ent-fit-text">
                      <strong>{item.title}</strong>
                      <span>{item.detail}</span>
                    </div>
                    <span className="ent-fit-check" aria-label="Aplica">
                      <CheckIcon />
                    </span>
                  </li>
                ))}
              </ul>

              <div className="ent-fit-footer">
                <p>
                  <span>✦</span> Si te identificaste con al menos uno, tu lugar está en eCOM® 2027.
                </p>
                <a href="#entradas" className="ent-fit-jump">
                  Elegir entrada ↓
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 4. ELIGE TU ENTRADA — Escenario violeta con haces animados + ruido */}
        <section id="entradas" className="ent-section ent-tickets-section ent-band-stage" aria-labelledby="ent-tickets-title">
          <div className="ent-container" data-reveal>
            <header className="ent-section-header">
              <h2 id="ent-tickets-title" className="ent-section-title">
                ELIGE TU ENTRADA
              </h2>
              <p className="ent-stage-banner">ETAPA FUNDADORES · DEL 3 AL 31 DE ENERO</p>
            </header>

            <div className="ent-tickets-grid">
              {TICKETS.map((ticket) => (
                <article
                  key={ticket.id}
                  className={`ent-ticket ent-ticket-${ticket.tier}`}
                  aria-labelledby={`ticket-name-${ticket.id}`}
                >
                  <div className="ent-ticket-edge" aria-hidden="true" />

                  <div className="ent-ticket-top">
                    <p className="ent-ticket-stamp">{ticket.stamp}</p>
                    <h3 id={`ticket-name-${ticket.id}`} className="ent-ticket-name">
                      {ticket.name}
                    </h3>

                    <p className="ent-ticket-highlight">
                      <span className="ent-ticket-check" aria-hidden="true">
                        <CheckIcon />
                      </span>
                      <span>{ticket.highlight}</span>
                    </p>

                    <ul className="ent-ticket-list">
                      {ticket.benefits.map((benefit) => (
                        <li key={benefit}>
                          <span className="ent-ticket-check" aria-hidden="true">
                            <CheckIcon />
                          </span>
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="ent-ticket-tear" aria-hidden="true">
                    <span className="ent-tear-line" />
                  </div>

                  <div className="ent-ticket-stub">
                    <div className="ent-ticket-price">
                      <strong>{ticket.price}</strong>
                      <span>{ticket.tax}</span>
                    </div>
                    <button
                      type="button"
                      className="ent-ticket-btn"
                      onClick={() => handleBuyTicket(ticket)}
                    >
                      COMPRAR
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. LO QUE DIJO LA GENTE — Negro puro con retícula sutil */}
        <section id="testimonios" className="ent-section ent-band-black-grid" aria-labelledby="ent-testimonials-title">
          <div className="ent-container" data-reveal>
            <header className="ent-section-header">
              <h2 id="ent-testimonials-title" className="ent-section-title">
                LO QUE DIJO LA GENTE
              </h2>
            </header>

            <div className="ent-testimonials-grid">
              {TESTIMONIALS.map((item) => (
                <article key={item.id} className="ent-testimonial">
                  <div className="ent-testimonial-photo">
                    <span>Foto del evento</span>
                  </div>
                  <blockquote className="ent-testimonial-quote">{item.quote}</blockquote>
                  <p className="ent-testimonial-author">{item.author}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. QUÉ INCLUYE CADA ENTRADA — Onda plasma púrpura animada + ruido */}
        <section id="comparativa" className="ent-section ent-band-pulse" aria-labelledby="ent-compare-title">
          <div className="ent-container" data-reveal>
            <header className="ent-section-header">
              <h2 id="ent-compare-title" className="ent-section-title">
                QUÉ INCLUYE CADA ENTRADA
              </h2>
              <p className="ent-section-sub">
                Desliza o toca las flechas para ver cada etapa de compra
              </p>
            </header>

            <div className="ent-stage-pills" role="tablist" aria-label="Etapas de compra">
              {STAGES.map((stage, index) => {
                const isActive = index === activeStageIndex
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`ent-stage-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveStageIndex(index)}
                  >
                    {stage.pill}
                  </button>
                )
              })}
            </div>

            <div
              className="ent-compare-carousel"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="ent-stage-switcher">
                <button
                  type="button"
                  className="ent-arrow-btn"
                  onClick={() => stepStage(-1)}
                  aria-label="Etapa anterior"
                >
                  ‹
                </button>

                <div className="ent-stage-heading">
                  <span className="ent-stage-kicker">{activeStage.kicker}</span>
                  <h3 className="ent-stage-big">{activeStage.title}</h3>
                  <p className="ent-stage-dates">{activeStage.dates}</p>
                </div>

                <button
                  type="button"
                  className="ent-arrow-btn"
                  onClick={() => stepStage(1)}
                  aria-label="Etapa siguiente"
                >
                  ›
                </button>
              </div>

              {activeStage.note && (
                <div className="ent-stage-notice">
                  <p>{activeStage.note}</p>
                  <button
                    type="button"
                    className="ent-stage-reset"
                    onClick={() => setActiveStageIndex(0)}
                  >
                    Ver etapa actual (Fundadores)
                  </button>
                </div>
              )}

              <div className="ent-table-shell">
                <table className="ent-table">
                  <thead>
                    <tr>
                      <th scope="col" className="ent-col-benefit">
                        BENEFICIO
                      </th>
                      <th scope="col">
                        <span className="ent-th-name">1 DÍA</span>
                        <span className="ent-th-price">{activeStage.prices.un_dia}</span>
                      </th>
                      <th scope="col" className="ent-col-featured">
                        <span className="ent-th-name">PASAPORTE</span>
                        <span className="ent-th-price">{activeStage.prices.pasaporte}</span>
                      </th>
                      <th scope="col" className="ent-col-vip">
                        <span className="ent-th-name">VIP</span>
                        <span className="ent-th-price">{activeStage.prices.vip}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_BENEFITS.map((benefit) => {
                      const [hasOneDay, hasPassport, hasVip] = activeStage.matrix[benefit.id]
                      return (
                        <tr key={benefit.id}>
                          <th scope="row">{benefit.label}</th>
                          <td>
                            {hasOneDay ? (
                              <span className="ent-cell-yes" aria-label="Incluido">
                                <CheckIcon />
                              </span>
                            ) : (
                              <span className="ent-cell-no" aria-label="No incluido">
                                —
                              </span>
                            )}
                          </td>
                          <td className="ent-col-featured">
                            {hasPassport === true ? (
                              <span className="ent-cell-yes" aria-label="Incluido">
                                <CheckIcon />
                              </span>
                            ) : hasPassport === 'stage' ? (
                              <span className="ent-cell-stage">Por etapa</span>
                            ) : (
                              <span className="ent-cell-no" aria-label="No incluido">
                                —
                              </span>
                            )}
                          </td>
                          <td className="ent-col-vip">
                            {hasVip ? (
                              <span className="ent-cell-yes ent-cell-vip" aria-label="Incluido">
                                <CheckIcon />
                              </span>
                            ) : (
                              <span className="ent-cell-no" aria-label="No incluido">
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 7. PREGUNTAS FRECUENTES + CTA FINAL — Negro con horizonte violeta vivo */}
        <section id="faq" className="ent-section ent-faq-section ent-band-horizon" aria-labelledby="ent-faq-title">
          <div className="ent-container ent-narrow" data-reveal>
            <header className="ent-section-header">
              <h2 id="ent-faq-title" className="ent-section-title">
                PREGUNTAS FRECUENTES
              </h2>
            </header>

            <div className="ent-faq-list">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="ent-faq-item" open>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>

            <div className="ent-final-cta">
              <a href="#entradas" className="primary-glow-btn ent-cta-main">
                <span className="btn-sheen" aria-hidden="true" />
                <span>COMPRAR ENTRADAS</span>
                <span className="btn-arrow" aria-hidden="true">
                  ⟶
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="ent-footer">
        <EcomLogo className="ent-footer-logo" />
        <p>Centro Comercial Líder · Caracas, Venezuela · 24, 25 y 26 de septiembre de 2027</p>
      </footer>

      {/* Modal de reserva cuando aún no se configura link externo de pago */}
      {selectedTicket && (
        <div
          className="ent-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ent-modal-title"
          onClick={() => setSelectedTicket(null)}
        >
          <div className="ent-modal" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="ent-modal-close"
              onClick={() => setSelectedTicket(null)}
              aria-label="Cerrar"
            >
              ×
            </button>
            <span className="ent-modal-kicker">ETAPA FUNDADORES · ECOM® 2027</span>
            <h3 id="ent-modal-title" className="ent-modal-title">
              {selectedTicket.name}
            </h3>
            <p className="ent-modal-price">
              <strong>{selectedTicket.price}</strong> <span>{selectedTicket.tax}</span>
            </p>
            <p className="ent-modal-copy">
              Asegura tu acceso prioritario a la Etapa Fundadores (del 3 al 31 de enero de 2027)
              registrando tus datos en nuestra lista oficial para recibir el enlace directo de
              compra.
            </p>
            <div className="ent-modal-actions">
              <a href="/" className="primary-glow-btn btn-compact ent-modal-primary">
                <span className="btn-sheen" aria-hidden="true" />
                <span>ASEGURAR ACCESO PRIORITARIO</span>
                <span className="btn-arrow" aria-hidden="true">
                  ⟶
                </span>
              </a>
              <button
                type="button"
                className="ent-modal-secondary"
                onClick={() => setSelectedTicket(null)}
              >
                Seguir viendo entradas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
