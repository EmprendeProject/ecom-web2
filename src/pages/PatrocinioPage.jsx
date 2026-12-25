import { useEffect, useRef } from 'react'
import { EcomLogo } from '../components/EcomLogo'
import { PlasmaBackdrop } from '../components/PlasmaBackdrop'
import './EcomSalesShared.css'

const WHATSAPP_NUMBER = '584226324938'
const DISPLAY_PHONE = '0422-6324938'

function whatsappLink(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}

const REASONS = [
  {
    num: '#1',
    title: 'AUTORIDAD TOTAL EN LA INDUSTRIA',
    lead: 'Domina el mercado:',
    text: 'posiciona tu marca como el referente y líder indiscutible frente a todo el ecosistema digital.',
  },
  {
    num: '#2',
    title: 'CAPTACIÓN MASIVA DE CLIENTES',
    lead: 'Negocios en tiempo real:',
    text: 'accede directamente a miles de tomadores de decisiones listos para invertir y cerrar acuerdos en el acto.',
  },
  {
    num: '#3',
    title: 'ALIANZAS ESTRATÉGICAS',
    lead: 'Networking de negocios:',
    text: 'acceso exclusivo a círculos VIP para cerrar acuerdos, integraciones y sociedades con los otros dueños de negocio de la industria.',
  },
]

const BRAND_ROWS = [
  {
    id: 'row-1',
    className: '',
    brands: [
      { name: 'R4', style: 'style-bold' },
      { name: 'ZOOM', style: 'style-bold' },
      { name: 'ENTRECAJAS', style: 'style-wide' },
      { name: 'DHL', style: 'style-bold' },
      { name: 'Guaybo', style: 'style-clean' },
      { name: 'Tula Store', style: 'style-clean' },
    ],
  },
  {
    id: 'row-2',
    className: 'is-reverse',
    brands: [
      { name: 'DROPI', style: 'style-bold' },
      { name: 'SELLIBRÍ', style: 'style-clean' },
      { name: 'SMARTPAGOS', style: 'style-wide' },
      { name: 'LATIN PAGOS', style: 'style-wide' },
      { name: 'Fullfy', style: 'style-clean' },
    ],
  },
  {
    id: 'row-3',
    className: 'is-slow',
    brands: [
      { name: 'DROPANAS', style: 'style-bold' },
      { name: 'TOTALPAGOS', style: 'style-wide' },
      { name: 'UNIDIGITAL', style: 'style-bold' },
      { name: 'Banco Activo', style: 'style-clean' },
      { name: 'Total Aplica', style: 'style-clean' },
    ],
  },
]

const METRICS = [
  {
    value: '+3.500',
    label: 'asistentes',
    text: 'en la última edición: emprendedores, dueños de ecommerce, marketers y empresarios.',
  },
  {
    value: '+70',
    label: 'marcas y stands',
    text: 'participaron en 2026, mostrando sus productos y servicios en la zona de stands.',
  },
  {
    value: '3 días',
    label: 'de evento',
    text: '24, 25 y 26 de septiembre de 2027, con conferencias, stands y networking en un mismo lugar.',
  },
]

const PACKAGES = [
  {
    id: 'oro',
    name: 'Oro',
    price: '$700',
    featured: false,
    rows: [
      { label: 'Activación de marca', value: '✓', isCheck: true },
      { label: 'Aparición en cintillo de marcas', value: '✓', isCheck: true },
      { label: 'Aparición en pantallas auxiliares', value: '✓', isCheck: true },
      { label: 'Accesos de cortesía', value: '5' },
      { label: 'Post compartido en el perfil de ECOM', value: '1' },
      { label: 'Acceso al cóctel de bienvenida', value: '✓', isCheck: true },
    ],
  },
  {
    id: 'platino',
    name: 'Platino',
    price: '$1.250',
    featured: false,
    rows: [
      { label: 'Activación de marca', value: '✓', isCheck: true },
      { label: 'Aparición en cintillo de marcas', value: '✓', isCheck: true },
      { label: 'Aparición en pantallas auxiliares', value: '✓', isCheck: true },
      { label: 'Accesos de cortesía', value: '8' },
      { label: 'Espacio de publicidad física', value: '1 (pendón, araña u otro)' },
      { label: 'Post compartido en el perfil de ECOM', value: '1' },
      { label: 'Reel compartido', value: '1' },
      { label: 'Acceso al cóctel de bienvenida', value: '✓', isCheck: true },
      { label: 'Acceso al After Office de ECOM', value: '✓', isCheck: true },
    ],
  },
  {
    id: 'partner',
    name: 'Partner',
    tag: 'Nivel máximo',
    price: '$2.900',
    featured: true,
    rows: [
      { label: 'Activación de marca', value: '✓', isCheck: true },
      { label: 'Aparición en cintillo de marcas', value: '✓', isCheck: true },
      { label: 'Aparición en pantallas auxiliares', value: '✓', isCheck: true },
      { label: 'Accesos de cortesía', value: '10' },
      { label: 'Espacio de publicidad física', value: '2 (a elegir según disponibilidad)' },
      { label: 'Post compartido en el perfil de ECOM', value: '1' },
      { label: 'Reel compartido', value: '1' },
      { label: 'Acceso al cóctel de bienvenida', value: '✓', isCheck: true },
      { label: 'Acceso al After Office de ECOM', value: '✓', isCheck: true },
      { label: 'Accesos de cortesía a las Mastermind', value: '4' },
      { label: 'Accesos de cortesía a la formación Escala (durante el año)', value: '2' },
    ],
  },
]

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

export default function PatrocinioPage() {
  const rootRef = useRef(null)
  useRevealOnScroll(rootRef)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Patrocinios eCOM® 2027 — Posiciona tu marca en el evento #1 de eCommerce en VZLA'
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="es-page" ref={rootRef}>
      <PlasmaBackdrop stage="intro" />

      <header className="es-header">
        <div className="es-container es-header-inner">
          <a href="#inicio" className="es-brand" aria-label="eCOM® 2027 — Patrocinios">
            <EcomLogo className="es-brand-logo" />
          </a>
          <div className="es-header-right">
            <nav className="es-header-nav" aria-label="Secciones">
              <a href="#razones">Por qué patrocinar</a>
              <a href="#marcas">Marcas</a>
              <a href="#paquetes">Paquetes</a>
              <a href="#precios">Precios</a>
            </nav>
            <span className="es-header-meta">24 · 25 · 26 SEPT 2027 · C.C. LÍDER, CARACAS</span>
          </div>
        </div>
      </header>

      <main className="es-main">
        {/* 1. HERO */}
        <section id="inicio" className="es-section es-hero" aria-labelledby="pat-hero-title">
          <div className="es-container es-hero-inner">
            <h1 id="pat-hero-title" className="es-hero-title">
              <span>SER PATROCINADOR DE</span>
              <strong>ECOM 2027 ES:</strong>
            </h1>

            <p className="es-hero-copy">
              Posicionar tu marca en el <strong>TOP OF MIND</strong> de la industria, logrando una{' '}
              <strong>EXPOSICIÓN ESTRATÉGICA</strong> que perdura en la mente de los asistentes
              desde la preventa hasta el cierre del evento.
            </p>

            <a href="#paquetes" className="primary-glow-btn">
              <span className="btn-sheen" aria-hidden="true" />
              <span>Quiero patrocinar</span>
              <span className="btn-arrow" aria-hidden="true">
                ⟶
              </span>
            </a>
          </div>
        </section>

        {/* 2. 3 RAZONES */}
        <section id="razones" className="es-section" aria-labelledby="pat-reasons-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="pat-reasons-title" className="es-section-title">
                ESTAS SON 3 RAZONES POR LAS QUE{' '}
                <span className="es-hl">DEBERÍAS SER PATROCINADOR</span>
              </h2>
            </header>

            <div className="es-grid-3">
              {REASONS.map((item) => (
                <article key={item.num} className="es-card">
                  <span className="es-reason-num">{item.num}</span>
                  <h3 className="es-reason-title">{item.title}</h3>
                  <p className="es-card-copy">
                    <strong>{item.lead}</strong> {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. MARCAS QUE HAN CONFIADO EN NOSOTROS */}
        <section id="marcas" className="es-section es-brands-section" aria-labelledby="pat-brands-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="pat-brands-title" className="es-section-title">
                MARCAS QUE <span className="es-hl">HAN CONFIADO</span> EN NOSOTROS
              </h2>
            </header>
          </div>

          <div className="es-marquee-stack" aria-label="Marcas aliadas de eCOM">
            {BRAND_ROWS.map((row) => (
              <div key={row.id} className={`es-marquee-row ${row.className}`}>
                {[0, 1].map((dup) => (
                  <div key={dup} className="es-marquee-track" aria-hidden={dup === 1}>
                    {row.brands.map((brand) => (
                      <span key={`${dup}-${brand.name}`} className={`es-brand-mark ${brand.style}`}>
                        {brand.name}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* 4. CIFRAS QUE NOS RESPALDAN */}
        <section id="cifras" className="es-section" aria-labelledby="pat-metrics-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="pat-metrics-title" className="es-section-title">
                Y estas son las <span className="es-hl">cifras que nos respaldan</span>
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

        {/* 5. PAQUETES DE PATROCINIO */}
        <section id="paquetes" className="es-section" aria-labelledby="pat-packs-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="pat-packs-title" className="es-section-title">
                ¿Listo para elegir tu nivel de <span className="es-hl">PARTICIPACIÓN?</span>
              </h2>
              <p className="es-section-sub">Estos son nuestros paquetes de patrocinio.</p>
            </header>

            <div className="es-packs-grid">
              {PACKAGES.map((pack) => (
                <article
                  key={pack.id}
                  className={`es-pack-card ${pack.featured ? 'is-partner' : ''}`}
                  aria-labelledby={`pack-${pack.id}`}
                >
                  <header className="es-pack-head">
                    <h3 id={`pack-${pack.id}`} className="es-pack-name">
                      {pack.name}
                    </h3>
                    {pack.tag && <span className="es-pack-tag">{pack.tag}</span>}
                  </header>

                  <ul className="es-pack-list">
                    {pack.rows.map((row) => (
                      <li key={row.label}>
                        <span className="es-pack-label">{row.label}</span>
                        <span className={`es-pack-val ${row.isCheck ? 'es-pack-check' : ''}`}>
                          {row.value}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={whatsappLink(
                      `Hola, quiero información sobre el paquete de patrocinio ${pack.name} (${pack.price} + IVA) para eCOM 2027.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="es-pack-link"
                  >
                    Reservar {pack.name} · {pack.price}
                  </a>
                </article>
              ))}
            </div>

            <div className="es-custom-callout">
              <p>
                Si quieres algo <strong>personalizado</strong>, tenemos unos paquetes de patrocinio{' '}
                <strong>exclusivos</strong>. Contáctanos y entérate de más.
              </p>
              <a
                href={whatsappLink(
                  'Hola, me interesa un paquete de patrocinio personalizado y exclusivo para eCOM 2027.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-glow-btn btn-compact"
              >
                <span className="btn-sheen" aria-hidden="true" />
                <span>Escribir por WhatsApp</span>
              </a>
            </div>
          </div>
        </section>

        {/* 6. MIENTRAS ANTES RESERVAS, MENOS PAGAS */}
        <section id="precios" className="es-section" aria-labelledby="pat-prices-title">
          <div className="es-container" data-reveal>
            <header className="es-section-head">
              <h2 id="pat-prices-title" className="es-section-title">
                Mientras antes reservas, <span className="es-hl">menos pagas</span>
              </h2>
              <p className="es-section-sub">Precios de los paquetes en dólares (USD) + IVA.</p>
            </header>

            <div className="es-stages-grid">
              <article className="es-stage-card">
                <span className="es-stage-label">ETAPA ACTUAL</span>
                <h3 className="es-stage-name">Fundadores</h3>
                <p className="es-stage-dates">Del 3 al 31 de enero de 2027</p>
                <ul className="es-price-rows">
                  {PACKAGES.map((pack) => (
                    <li key={pack.id}>
                      <span>{pack.name}</span>
                      <strong>{pack.price}</strong>
                    </li>
                  ))}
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

        {/* 7. CIERRE WHATSAPP */}
        <section id="contacto" className="es-section es-closing" aria-labelledby="pat-close-title">
          <div className="es-narrow es-closing-inner" data-reveal>
            <h2 id="pat-close-title" className="es-closing-title">
              Patrocina <strong className="es-hl">en ECOM 2027</strong>
            </h2>
            <p className="es-closing-copy">
              Hablemos por WhatsApp para elegir tu paquete o armar un patrocinio especial a tu
              medida.
            </p>
            <a
              href={whatsappLink('Hola, quiero ser patrocinador de eCOM 2027. ¿Podemos conversar?')}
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
