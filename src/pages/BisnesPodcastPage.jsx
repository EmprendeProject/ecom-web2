import { useEffect, useRef, useState } from 'react'
import audienceImg from '../assets/bisnes/audience.webp'
import cameraImg from '../assets/bisnes/camera.webp'
import hostsImg from '../assets/bisnes/hosts.webp'
import logoImg from '../assets/bisnes/logo.png'
import micHalftoneImg from '../assets/bisnes/mic-halftone.webp'
import micPurpleImg from '../assets/bisnes/mic-purple.webp'
import studioBlurImg from '../assets/bisnes/studio-blur.webp'
import studioImg from '../assets/bisnes/studio.webp'
import './BisnesPodcastPage.css'

// Contenido basado en el brochure "Patrocinios oficiales" de bisne$ podcast.

// Número de WhatsApp para los botones de contacto, con código de país y sin "+" ni espacios (ej. '584121234567').
// Vacío: WhatsApp abre el mensaje ya escrito y la persona elige a quién enviarlo.
const WHATSAPP_NUMBER = ''

const HOSTS = ['Johan', 'Edward', 'Brayan']

const AUDIENCE = [
  'Emprendedores',
  'Empresarios',
  'Tomadores de decisiones',
  'Personas con determinación y ganas de aprender',
  'Aspirantes a emprender',
  'Profesionales independientes y freelancers',
  'Gerentes',
  'Inversionistas',
]

const CHANNELS = ['YouTube', 'Spotify', 'Instagram', 'TikTok']

const FEATURES = {
  logo: {
    title: 'Aparición de logotipo en pantalla de patrocinantes',
    shortText: 'Tu marca visible en la pantalla oficial de patrocinantes del episodio.',
  },
  cintillo: {
    title: 'Cintillo de 30 seg a lo largo del podcast',
    shortText: 'Banner inferior en pantalla con tu logo y mensaje comercial durante el episodio.',
  },
  gracias: {
    title: 'Agradecimientos en vivo',
    text: 'Sección en donde los HOST del podcast dan un agradecimiento sincero y orgánico a la marca que apoya esto, viéndose natural y generando conexión con el público.',
  },
  ejemplos: {
    title: 'Ejemplos REALES',
    text: 'Cuando se usan ejemplos en charlas, se prioriza hablar de las marcas patrocinantes.',
  },
  video: {
    title: 'Video promocional reproducido en momento estratégico del podcast',
    text: 'Video de 60 segundos, creado, grabado y producido por nosotros. Donde hablamos netamente de la solución que ofrece tu empresa, de manera orgánica y que genere un impacto verdadero en nuestro público.',
  },
}

const PACKAGES = [
  {
    id: 'oro',
    kicker: 'Patrocinio',
    name: 'Oro',
    packLabel: 'Pack Oro',
    price: '150$',
    term: 'x 4 episodios',
    features: ['logo', 'cintillo', 'gracias', 'ejemplos'],
    cta: 'Quiero el Pack Oro',
  },
  {
    id: 'premium',
    kicker: 'Patrocinio',
    name: 'Premium',
    packLabel: 'Pack Premium',
    badge: 'Producción de video incluida',
    price: '300$',
    term: 'x 4 episodios',
    features: ['logo', 'gracias', 'ejemplos', 'video'],
    cta: 'Quiero el Pack Premium',
  },
  {
    id: 'invitado',
    kicker: 'Patrocinio',
    name: 'Invitado especial',
    packLabel: 'Invitado especial',
    price: '450$',
    termPrefix: 'Válido solo para',
    termStrong: '1 EPISODIO',
    perks: [
      'Serás el invitado estelar a nuestro episodio.',
      'Se te realizará una entrevista estratégica para potenciar tu marca personal o tu empresa.',
      'Te entregamos 6 CLIPS del episodio, para que puedas publicar en tus REDES SOCIALES.',
      'Subimos 3 REELS del EPISODIO a nuestros canales oficiales.',
      'Nos reservamos el derecho de elegir el hilo de conducción o la persona a entrevistar.',
    ],
    cta: 'Quiero ser invitado especial',
  },
]

const SAMPLE_VIDEOS = [
  {
    id: '1257398167',
    tag: 'Ejemplo 01 · Pauta en episodio',
    title: 'Integración de marca en medio del podcast',
    caption: 'Video promocional de 60 seg producido por el equipo de bisne$ e insertado en momento clave.',
    url: 'https://vimeo.com/1257398167',
  },
  {
    id: '1257398166',
    tag: 'Ejemplo 02 · Pauta en episodio',
    title: 'Caso real de pauta para cliente',
    caption: 'Narrativa orgánica orientada a la solución de tu empresa con alto impacto en la audiencia.',
    url: 'https://vimeo.com/1257398166',
  },
]

function whatsappHref(packName) {
  const message = packName
    ? `Hola, quiero información sobre el patrocinio ${packName} de bisne$ podcast.`
    : 'Hola, quiero información sobre los patrocinios de bisne$ podcast.'
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

function BrandWord() {
  return <span className="bz-brandword">bisne$</span>
}

function ChannelIcon({ name }) {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', 'aria-hidden': true }
  if (name === 'YouTube') {
    return (
      <svg {...common}>
        <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor" />
        <path d="M10 8.8v6.4l5.6-3.2z" fill="#000" />
      </svg>
    )
  }
  if (name === 'Spotify') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10.5" fill="currentColor" />
        <path
          d="M6.6 9.4c3.6-1.1 7.6-.8 10.9 1M7.3 12.6c3-.8 6.1-.5 8.8.9M8 15.6c2.3-.6 4.6-.3 6.6.7"
          stroke="#000"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    )
  }
  if (name === 'Instagram') {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path
        d="M14.2 2.5h3.1c.3 2.2 1.7 3.8 4 4.1v3.1c-1.5 0-2.9-.5-4-1.2v6.6a6.1 6.1 0 1 1-6.1-6.1c.3 0 .7 0 1 .1v3.2a2.9 2.9 0 1 0 2 2.8z"
        fill="currentColor"
      />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4 2.8v10.4L13.2 8 4 2.8z" />
    </svg>
  )
}

function DoubleChevronIcon() {
  return (
    <svg
      className="bz-closing-chevrons"
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 9l11 10L29 9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 19l11 10L29 19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Añade la clase "is-visible" a los elementos con data-reveal cuando entran en pantalla.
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
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
    )
    items.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [rootRef])
}

// Título, descripción, favicon y color del navegador propios de esta página.
// Las fuentes (Sora y Bebas Neue) se cargan desde index.html.
function usePageHead() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Patrocinios Oficiales · bisne$ Podcast'

    const touched = []
    function setTag(selector, create, attr, value) {
      let el = document.head.querySelector(selector)
      const existed = Boolean(el)
      if (!el) {
        el = create()
        document.head.appendChild(el)
      }
      touched.push({ el, existed, attr, previous: el.getAttribute(attr) })
      el.setAttribute(attr, value)
    }

    setTag(
      'meta[name="description"]',
      () => Object.assign(document.createElement('meta'), { name: 'description' }),
      'content',
      'Patrocina bisne$, el podcast #1 de negocios en Venezuela. Packs Oro, Premium e Invitado Especial para posicionar tu marca frente a emprendedores y empresarios.',
    )
    setTag(
      'meta[name="theme-color"]',
      () => Object.assign(document.createElement('meta'), { name: 'theme-color' }),
      'content',
      '#000000',
    )
    setTag(
      'link[rel="icon"]',
      () => Object.assign(document.createElement('link'), { rel: 'icon' }),
      'href',
      logoImg,
    )
    const iconLink = document.head.querySelector('link[rel="icon"]')
    const previousIconType = iconLink?.getAttribute('type')
    iconLink?.setAttribute('type', 'image/png')

    const previousBg = document.documentElement.style.backgroundColor
    document.documentElement.style.backgroundColor = '#000'
    document.body.style.backgroundColor = '#000'

    return () => {
      document.title = previousTitle
      for (const { el, existed, attr, previous } of touched) {
        if (!existed) el.remove()
        else if (previous == null) el.removeAttribute(attr)
        else el.setAttribute(attr, previous)
      }
      if (previousIconType) iconLink?.setAttribute('type', previousIconType)
      document.documentElement.style.backgroundColor = previousBg
      document.body.style.backgroundColor = ''
    }
  }, [])
}

export default function BisnesPodcastPage() {
  const rootRef = useRef(null)
  const [selectedPack, setSelectedPack] = useState('Pack Premium')
  usePageHead()
  useRevealOnScroll(rootRef)

  useEffect(() => {
    const src = 'https://player.vimeo.com/api/player.js'
    if (document.querySelector(`script[src="${src}"]`)) return
    const script = document.createElement('script')
    script.src = src
    script.async = true
    document.body.appendChild(script)
  }, [])

  return (
    <div className="bz-page" ref={rootRef}>
      <header className="bz-header">
        <a href="#inicio" className="bz-header-logo" aria-label="bisne$ podcast — inicio">
          <img src={logoImg} alt="bisne$ podcast" width="553" height="249" />
        </a>
        <nav className="bz-header-nav" aria-label="Secciones">
          <a href="#que-es">El podcast</a>
          <a href="#audiencia">Audiencia</a>
          <a href="#paquetes">Paquetes</a>
          <a href="#pautas-video">Pautas en video</a>
          <a href="#contacto" className="bz-btn bz-btn-light bz-btn-sm">
            Patrocinar
          </a>
        </nav>
      </header>

      <main>
        {/* HERO — Portada del brochure */}
        <section id="inicio" className="bz-hero" aria-labelledby="bz-hero-title">
          <img className="bz-hero-bg" src={studioImg} alt="" fetchPriority="high" />
          <div className="bz-hero-shade" aria-hidden="true" />
          <div className="bz-hero-content">
            <h1 id="bz-hero-title" className="bz-hero-title">
              <span className="bz-hero-title-light">Patrocinios</span>
              <span className="bz-hero-title-bold">Oficiales</span>
            </h1>

            <div className="bz-hero-lockup">
              <div className="bz-hero-medallion" aria-hidden="true">
                <img src={logoImg} alt="" width="553" height="249" />
              </div>
              <div className="bz-hero-frame">
                <p>El PODCAST #1 de negocios en Venezuela</p>
              </div>
            </div>

            <div className="bz-hero-actions">
              <a href="#paquetes" className="bz-btn bz-btn-light">
                Ver ofertas de patrocinio
              </a>
              <a href="#pautas-video" className="bz-btn bz-btn-ghost">
                <PlayIcon />
                Ver pautas en video
              </a>
            </div>
            <p className="bz-hero-note">Desde 150$ · Todas las ofertas x 4 episodios</p>
          </div>
        </section>

        {/* QUÉ ES BISNE$ — Página 2 del brochure */}
        <section id="que-es" className="bz-about" aria-labelledby="bz-about-title">
          <div className="bz-container bz-about-grid">
            <div className="bz-about-text" data-reveal>
              <h2 id="bz-about-title" className="bz-display-light">
                Qué es <BrandWord />?
              </h2>
              <p className="bz-lead">Es el podcast #1 de negocios en Venezuela.</p>
              <p className="bz-body">
                Cada episodio, Johan, Edward y Brayan se sientan con empresarios, emprendedores y
                figuras públicas para conversar sin filtro sobre cómo construyeron sus negocios: las
                decisiones, los errores y las estrategias que los llevaron al éxito. Conversaciones
                genuinas, llenas de valor, para quienes quieren emprender y crecer en Venezuela.
              </p>
              <ul className="bz-hosts" aria-label="Hosts del podcast">
                {HOSTS.map((host) => (
                  <li key={host}>{host}</li>
                ))}
              </ul>
            </div>
            <div className="bz-about-visual" data-reveal>
              <img
                className="bz-about-mic"
                src={micHalftoneImg}
                alt=""
                loading="lazy"
                width="600"
                height="958"
              />
            </div>
          </div>
        </section>

        {/* AUDIENCIA Y CANALES — Página 3 del brochure */}
        <section id="audiencia" className="bz-audience" aria-labelledby="bz-audience-title">
          <div className="bz-container bz-audience-grid">
            <div data-reveal>
              <h2 id="bz-audience-title" className="bz-audience-title">
                <span className="bz-display-light">Los espectadores</span>
                <span className="bz-inverse-box">
                  de <BrandWord /> son:
                </span>
              </h2>
              <ul className="bz-audience-list">
                {AUDIENCE.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <img
              className="bz-audience-img"
              src={audienceImg}
              alt=""
              loading="lazy"
              width="400"
              height="583"
              data-reveal
            />
          </div>
          <div className="bz-channels">
            <div className="bz-container bz-channels-inner">
              <p className="bz-channels-title">
                Canales donde tenemos <span className="bz-glow">visibilidad:</span>
              </p>
              <ul className="bz-channels-list">
                {CHANNELS.map((channel) => (
                  <li key={channel}>
                    <ChannelIcon name={channel} />
                    {channel}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* OFERTAS DE PATROCINIOS — Páginas 4 a 9 del brochure */}
        <section id="paquetes" className="bz-offers" aria-labelledby="bz-offers-title">
          <div className="bz-offers-intro">
            <img className="bz-offers-bg" src={cameraImg} alt="" loading="lazy" />
            <div className="bz-offers-shade" aria-hidden="true" />
            <div className="bz-container bz-offers-heading" data-reveal>
              <img
                className="bz-offers-logo"
                src={logoImg}
                alt="bisne$ podcast"
                loading="lazy"
                width="553"
                height="249"
              />
              <h2 id="bz-offers-title">
                <span className="bz-display-light bz-offers-word">Ofertas</span>
                <span className="bz-white-box">de patrocinios</span>
              </h2>
              <p className="bz-offers-sub">Todas las ofertas son x 4 videos</p>
            </div>
          </div>

          <div className="bz-container bz-packs">
            {PACKAGES.map((pack) => (
              <article
                key={pack.id}
                className={`bz-pack bz-pack-${pack.id}`}
                aria-labelledby={`bz-pack-${pack.id}`}
                data-reveal
              >
                {pack.id === 'invitado' && (
                  <div className="bz-pack-bg-wrap" aria-hidden="true">
                    <img src={cameraImg} alt="" loading="lazy" />
                  </div>
                )}

                <header className="bz-pack-head">
                  {pack.badge && <span className="bz-pack-badge">{pack.badge}</span>}
                  <p className="bz-pack-kicker">{pack.kicker}</p>
                  <h3 id={`bz-pack-${pack.id}`} className="bz-pack-name">
                    {pack.name}
                  </h3>
                </header>

                <ul className="bz-timeline">
                  {pack.features?.map((key) => {
                    const feature = FEATURES[key]
                    const detail = feature.text || feature.shortText
                    return (
                      <li key={key}>
                        <strong>{feature.title}</strong>
                        {detail && <span className="bz-timeline-detail">{detail}</span>}
                        {key === 'video' && (
                          <a href="#pautas-video" className="bz-example-pill">
                            <PlayIcon />
                            <span>Click aquí para ver ejemplo</span>
                          </a>
                        )}
                      </li>
                    )
                  })}
                  {pack.perks?.map((perk) => (
                    <li key={perk}>
                      <span className="bz-timeline-perk">{perk}</span>
                    </li>
                  ))}
                </ul>

                <div className="bz-pack-foot">
                  {pack.id !== 'invitado' ? (
                    <div className="bz-price-stack">
                      <span className="bz-price-label">{pack.packLabel}</span>
                      <div className="bz-price-block">
                        <span className="bz-pack-amount">{pack.price}</span>
                      </div>
                      <span className="bz-price-term">{pack.term}</span>
                    </div>
                  ) : (
                    <div className="bz-price-split">
                      <span className="bz-pack-amount">{pack.price}</span>
                      <span className="bz-price-divider" aria-hidden="true" />
                      <span className="bz-price-split-term">
                        <span>{pack.termPrefix}</span>
                        <strong>{pack.termStrong}</strong>
                      </span>
                    </div>
                  )}

                  <a
                    href={whatsappHref(pack.packLabel)}
                    className="bz-btn bz-pack-cta"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {pack.cta}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ASÍ SE VEN LAS PAUTAS EN MEDIO DEL PODCAST — Videos Vimeo + Demos del brochure */}
        <section id="ejemplos" className="bz-showcase" aria-labelledby="bz-showcase-title">
          <div className="bz-container">
            <header className="bz-section-head" data-reveal>
              <p className="bz-eyebrow">Integración real dentro del contenido</p>
              <h2 id="bz-showcase-title" className="bz-section-title">
                Así se ve tu marca en <BrandWord />
              </h2>
            </header>

            {/* Videos reales de pautas en Vimeo */}
            <article id="pautas-video" className="bz-video-showcase" data-reveal>
              <div className="bz-video-showcase-head">
                <div>
                  <p className="bz-tags">Pack Premium · Video de 60 seg producido por bisne$</p>
                  <h3>Ejemplos reales de pautas en medio del podcast</h3>
                  <p className="bz-video-showcase-copy">
                    {FEATURES.video.text}
                  </p>
                </div>
              </div>

              <div className="bz-videos">
                {SAMPLE_VIDEOS.map((video) => (
                  <figure key={video.id} className="bz-video">
                    <div className="bz-video-topbar">
                      <span className="bz-video-dot" aria-hidden="true" />
                      <span>{video.tag}</span>
                    </div>
                    <div className="bz-video-frame">
                      <iframe
                        src={`https://player.vimeo.com/video/${video.id}?badge=0&autopause=0&player_id=0&app_id=58479&playsinline=1&title=0&byline=0&portrait=0&dnt=1&transparent=0&color=ffffff`}
                        title={`bisne$ podcast — ${video.title}`}
                        allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>
                    <figcaption className="bz-video-caption">
                      <div>
                        <strong>{video.title}</strong>
                        <p>{video.caption}</p>
                      </div>
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bz-video-ext"
                      >
                        Ver en Vimeo ↗
                      </a>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </article>

            {/* Demos visuales de Pantalla de patrocinantes y Cintillo 30s */}
            <div className="bz-showcase-grid">
              <article className="bz-feature" data-reveal>
                <div className="bz-feature-media bz-logo-screen">
                  <img src={studioBlurImg} alt="Estudio de bisne$ desenfocado con pantalla de patrocinantes" loading="lazy" />
                  <div className="bz-logo-overlay" aria-hidden="true">
                    <span className="bz-logo-overlay-kicker">Patrocinantes oficiales</span>
                    <div className="bz-logo-chips">
                      <span>Tu logo</span>
                      <span>Tu marca</span>
                      <span>Tu empresa</span>
                    </div>
                  </div>
                </div>
                <div className="bz-feature-body">
                  <p className="bz-tags">Oro · Premium</p>
                  <h3>{FEATURES.logo.title}</h3>
                  <p>{FEATURES.logo.shortText}</p>
                </div>
              </article>

              <article className="bz-feature" data-reveal>
                <div className="bz-feature-media bz-lower-third-demo">
                  <img
                    src={hostsImg}
                    alt="Hosts de bisne$ conversando en el estudio con cintillo inferior"
                    loading="lazy"
                  />
                  <span className="bz-demo-pill" aria-hidden="true">
                    30 seg en pantalla
                  </span>
                  <div className="bz-lower-third" aria-hidden="true">
                    <span className="bz-lower-third-mark">Logo</span>
                    <span className="bz-lower-third-sep" />
                    <span>Tu marca o servicio aquí</span>
                  </div>
                </div>
                <div className="bz-feature-body">
                  <p className="bz-tags">Oro</p>
                  <h3>{FEATURES.cintillo.title}</h3>
                  <p>{FEATURES.cintillo.shortText}</p>
                </div>
              </article>
            </div>

            <div className="bz-showcase-grid bz-showcase-text-row">
              {['gracias', 'ejemplos'].map((key) => (
                <article key={key} className="bz-feature bz-feature-text" data-reveal>
                  <div className="bz-feature-body">
                    <p className="bz-tags">Oro · Premium</p>
                    <h3>{FEATURES[key].title}</h3>
                    <p>{FEATURES[key].text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CIERRE — Página 10 del brochure */}
        <section id="contacto" className="bz-closing" aria-labelledby="bz-closing-title">
          <img className="bz-closing-bg" src={micPurpleImg} alt="" loading="lazy" />
          <div className="bz-closing-shade" aria-hidden="true" />
          <div className="bz-closing-content" data-reveal>
            <img
              className="bz-closing-logo"
              src={logoImg}
              alt="bisne$ podcast"
              loading="lazy"
              width="553"
              height="249"
            />
            <h2 id="bz-closing-title" className="bz-closing-title">
              <span className="bz-closing-big">Súmate</span>
              <span className="bz-closing-light">a este proyecto como</span>
              <span className="bz-white-box">patrocinador</span>
            </h2>
            <DoubleChevronIcon />
            <p className="bz-closing-copy">Y conviértete en referente en tu sector.</p>

            <div className="bz-closing-selector" role="group" aria-label="Elige un pack de patrocinio">
              {PACKAGES.map((pack) => {
                const isSelected = selectedPack === pack.packLabel
                return (
                  <button
                    key={pack.id}
                    type="button"
                    className={`bz-pack-chip ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSelectedPack(pack.packLabel)}
                    aria-pressed={isSelected}
                  >
                    <span>{pack.name}</span>
                    <strong>{pack.price}</strong>
                  </button>
                )
              })}
            </div>

            <a
              href={whatsappHref(selectedPack)}
              className="bz-btn bz-btn-light bz-closing-cta"
              target="_blank"
              rel="noopener noreferrer"
            >
              Reservar {selectedPack}
            </a>
          </div>
        </section>
      </main>

      <footer className="bz-footer">
        <img src={logoImg} alt="bisne$ podcast" loading="lazy" width="553" height="249" />
        <p>El PODCAST #1 de negocios en Venezuela</p>
      </footer>
    </div>
  )
}
