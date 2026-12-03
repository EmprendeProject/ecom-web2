import { useEffect, useMemo, useRef, useState } from 'react'
import { buildShareStoryFile, triggerFileDownload } from '../lib/shareCard'
import { EcomLogo } from './EcomLogo'

function generatePassCode(name, city) {
  const seed = `${name}-${city}-2027`
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9000
  }
  return `EC27-${String(1000 + Math.abs(hash)).padStart(4, '0')}`
}

export function ThankYouStage({ submission }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 25 })
  const [shareState, setShareState] = useState('idle') // 'idle' | 'working' | 'shared' | 'downloaded' | 'error'
  const readyFileRef = useRef(null)

  const isCompany = submission?.audienceType === 'company'
  const queueNumber = submission?.queueNumber || 35

  const firstName = useMemo(() => {
    const raw = (submission?.name || '').trim()
    if (!raw) return ''
    return raw.split(/\s+/)[0]
  }, [submission?.name])

  const passCode = useMemo(() => {
    if (isCompany) return `B2B-#${queueNumber}`
    return generatePassCode(submission?.name || 'eCOM', submission?.city || 'VZLA')
  }, [isCompany, queueNumber, submission?.name, submission?.city])

  // Pre-generate the 9:16 Story PNG immediately on mount so mobile Web Share fires inside the click gesture
  useEffect(() => {
    let active = true
    readyFileRef.current = null

    buildShareStoryFile({
      isCompany,
      submission,
      passCode,
      queueNumber,
    })
      .then((file) => {
        if (active) readyFileRef.current = file
      })
      .catch(() => {
        // Will retry lazily on button click if needed
      })

    return () => {
      active = false
    }
  }, [isCompany, submission, passCode, queueNumber])

  function handleBadgeMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    const ry = (px - 0.5) * 18
    const rx = (0.5 - py) * 16
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    })
  }

  function handleBadgeLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 25 })
  }

  async function ensureStoryFile() {
    if (readyFileRef.current) return readyFileRef.current
    const file = await buildShareStoryFile({
      isCompany,
      submission,
      passCode,
      queueNumber,
    })
    readyFileRef.current = file
    return file
  }

  async function handleShareResult() {
    setShareState('working')
    try {
      const file = await ensureStoryFile()
      const shareText = isCompany
        ? `¡${submission?.companyName || 'Nuestra empresa'} fue preseleccionada en la lista de espera de eCOM Venezuela 2027 (#${queueNumber})!`
        : '¡Definitivamente eCOM es para mí! Ya estoy en la lista prioritaria para eCOM Venezuela 2027.'

      const sharePayload = {
        files: [file],
        title: 'eCOM Venezuela 2027',
        text: shareText,
      }

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share(sharePayload)
        setShareState('shared')
        return
      }

      triggerFileDownload(file)
      setShareState('downloaded')
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setShareState('idle')
        return
      }
      // Fallback to direct download if Web Share rejects
      try {
        const file = await ensureStoryFile()
        triggerFileDownload(file)
        setShareState('downloaded')
      } catch {
        setShareState('error')
      }
    }
  }

  async function handleDownloadStory() {
    setShareState('working')
    try {
      const file = await ensureStoryFile()
      triggerFileDownload(file)
      setShareState('downloaded')
    } catch {
      setShareState('error')
    }
  }

  return (
    <section
      className={`stage-panel thanks-stage ${isCompany ? 'is-company-thanks' : ''}`}
      aria-label={
        isCompany
          ? 'Preselección empresarial eCOM 2027'
          : 'Confirmación de acceso prioritario eCOM 2027'
      }
    >
      <div className="thanks-grid">
        {/* Left column: Celebratory confirmation copy */}
        <div className="thanks-copy-col">
          {isCompany ? (
            <>
              <h2 className="thanks-headline">
                <span className="thanks-kicker">
                  {submission?.companyName
                    ? `¡${submission.companyName} fue preseleccionada!`
                    : '¡Tu empresa fue preseleccionada!'}
                </span>
                <span className="thanks-display">EN LISTA</span>
                <span className="thanks-subrow">
                  <span className="thanks-subtext">de espera empresarial</span>
                  <span className="foil-sticker foil-sticker-sm">
                    <span className="foil-sticker-shine" aria-hidden="true" />
                    <span className="foil-sticker-peel" aria-hidden="true" />
                    <span className="foil-sticker-text">(#{queueNumber})</span>
                  </span>
                </span>
              </h2>

              {/* High-status scarcity callout */}
              <div className="scarcity-callout" role="status">
                <div className="scarcity-top">
                  <span className="scarcity-pill">
                    <span className="scarcity-pulse" aria-hidden="true" />
                    CUPOS EMPRESARIALES LIMITADOS
                  </span>
                  <span className="scarcity-rank">TURNO #{queueNumber}</span>
                </div>
                <p className="scarcity-headline">
                  Eres la empresa <strong>#{queueNumber}</strong> en escribirnos para eCOM 2027.
                </p>
                <p className="scarcity-sub">
                  Evaluamos cada postulación de marca por orden de llegada para cuidar el
                  nivel del ecosistema y las oportunidades de negocio.
                </p>
                <div className="scarcity-meter" aria-hidden="true">
                  <div className="scarcity-meter-fill" />
                </div>
              </div>

              <p className="thanks-lead">
                Nuestro equipo ya tiene el perfil de tu marca en revisión y{' '}
                <strong>te estaremos contactando</strong> muy pronto con los próximos
                pasos para confirmar tu participación.
              </p>
            </>
          ) : (
            <>
              <div className="status-pill status-pill-success">
                <span className="status-dot" aria-hidden="true" />
                <span>ACCESO PRIORITARIO DESBLOQUEADO</span>
              </div>

              <h2 className="thanks-headline">
                <span className="thanks-kicker">
                  {firstName ? `¡Felicidades, ${firstName}!` : '¡Felicidades!'}
                </span>
                <span className="thanks-display">DEFINITIVAMENTE</span>
                <span className="thanks-subrow">
                  <span className="thanks-subtext">eCOM es para ti</span>
                  <span className="foil-sticker foil-sticker-sm">
                    <span className="foil-sticker-shine" aria-hidden="true" />
                    <span className="foil-sticker-peel" aria-hidden="true" />
                    <span className="foil-sticker-text">(2027)</span>
                  </span>
                </span>
              </h2>

              <p className="thanks-lead">
                Te avisaremos cuando las entradas estén disponibles para la venta.{' '}
                <strong>Serás el primero en adquirirlas.</strong>
              </p>

              <div className="thanks-summary-box">
                <div className="summary-row">
                  <span className="summary-key">PERFIL VALIDADO</span>
                  <span className="summary-val">
                    {submission?.role || 'Comunidad eCOM'} ·{' '}
                    {submission?.city || 'Venezuela'}
                  </span>
                </div>

                {(submission?.phone || submission?.email) && (
                  <div className="summary-row">
                    <span className="summary-key">NOTIFICACIÓN PRIORITARIA</span>
                    <span className="summary-val">
                      {[submission.phone, submission.email].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                )}

                {submission?.topics?.length > 0 && (
                  <div className="summary-topics">
                    {submission.topics.slice(0, 3).map((topic) => (
                      <span className="topic-chip" key={topic}>
                        ✦ {topic}
                      </span>
                    ))}
                    {submission.topics.length > 3 && (
                      <span className="topic-chip">
                        +{submission.topics.length - 3} más
                      </span>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Share result for Instagram Stories / WhatsApp Status */}
          <div className="thanks-share-zone">
            <div className="thanks-actions">
              <button
                type="button"
                className="primary-glow-btn btn-compact"
                onClick={() => void handleShareResult()}
                disabled={shareState === 'working'}
              >
                <span className="btn-sheen" aria-hidden="true" />
                <span>
                  {shareState === 'working'
                    ? 'GENERANDO IMAGEN...'
                    : 'COMPARTIR RESULTADO'}
                </span>
                <span className="btn-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>

              <button
                type="button"
                className="outline-pill-btn"
                onClick={() => void handleDownloadStory()}
                disabled={shareState === 'working'}
              >
                <span>↓ GUARDAR PARA STORIES</span>
              </button>
            </div>

            {shareState === 'shared' && (
              <p className="share-feedback" role="status">
                ✦ ¡Listo para compartir en tus Stories o Estados!
              </p>
            )}

            {shareState === 'downloaded' && (
              <p className="share-feedback" role="status">
                ✦ Imagen 9:16 descargada — súbela directo a tus Stories de Instagram o Estados de WhatsApp.
              </p>
            )}

            {shareState === 'error' && (
              <p className="share-feedback is-error" role="alert">
                No se pudo generar la imagen. Intenta de nuevo.
              </p>
            )}
          </div>
        </div>

        {/* Right column: Interactive 3D metallic VIP Lanyard Badge */}
        <div className="thanks-badge-col">
          <div className="lanyard-rig">
            <div className="lanyard-strap" aria-hidden="true">
              <span>eCOM®</span>
              <span>eCOM®</span>
            </div>
            <div className="lanyard-clasp" aria-hidden="true" />

            <div
              className={`vip-pass-card ${isCompany ? 'is-company-pass' : ''}`}
              onPointerMove={handleBadgeMove}
              onPointerLeave={handleBadgeLeave}
              style={{
                transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                '--glare-x': `${tilt.gx}%`,
                '--glare-y': `${tilt.gy}%`,
              }}
            >
              <div className="vip-pass-glare" aria-hidden="true" />
              <div className="vip-pass-ribbon-top" aria-hidden="true" />
              <div className="vip-pass-ribbon-bottom" aria-hidden="true" />
              <div className="vip-pass-slot" aria-hidden="true" />

              <div className="vip-pass-inner">
                <div className="vip-pass-head">
                  <EcomLogo className="vip-pass-logo" />
                  <span className="vip-pass-code">
                    {isCompany ? passCode : `#${passCode}`}
                  </span>
                </div>

                <div className="vip-pass-center">
                  <span className="vip-pass-eyebrow">
                    {isCompany ? 'PRESELECCIÓN · EMPRESAS' : 'PRE-ACCESO · EDICIÓN'}
                  </span>
                  <div className="vip-pass-year" aria-hidden="true">
                    <span>20</span>
                    <span>27</span>
                  </div>
                </div>

                <div className="vip-pass-holder">
                  <span className="holder-kicker">
                    {isCompany
                      ? `LISTA DE ESPERA · EMPRESA #${queueNumber}`
                      : 'LISTA PRIORITARIA'}
                  </span>
                  <strong className="holder-name">
                    {isCompany
                      ? submission?.companyName || 'Empresa Preseleccionada'
                      : submission?.name || 'Invitado VIP'}
                  </strong>
                  <span className="holder-meta">
                    {isCompany
                      ? `${submission?.name || ''}${submission?.jobTitle ? ` · ${submission.jobTitle}` : ''}`
                      : `${submission?.city || 'Venezuela'}${submission?.role ? ` · ${submission.role}` : ''}`}
                  </span>
                </div>

                <div className="vip-pass-footer" aria-hidden="true">
                  <span>ECOM2027</span>
                  <span>{isCompany ? 'B2B VIP' : 'ECOM2027'}</span>
                  <span>ECOM2027</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
