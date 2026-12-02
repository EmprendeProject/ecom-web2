import { useMemo, useState } from 'react'
import { EcomLogo } from './EcomLogo'

function generatePassCode(name, city) {
  const seed = `${name}-${city}-2027`
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9000
  }
  return `EC27-${String(1000 + Math.abs(hash)).padStart(4, '0')}`
}

export function ThankYouStage({ submission, onReplayVideo, onRestart }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 25 })

  const firstName = useMemo(() => {
    const raw = (submission?.name || '').trim()
    if (!raw) return ''
    return raw.split(/\s+/)[0]
  }, [submission?.name])

  const passCode = useMemo(
    () => generatePassCode(submission?.name || 'eCOM', submission?.city || 'VZLA'),
    [submission?.name, submission?.city],
  )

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

  return (
    <section
      className="stage-panel thanks-stage"
      aria-label="Confirmación de acceso prioritario eCOM 2027"
    >
      <div className="thanks-grid">
        {/* Left column: Celebratory confirmation copy */}
        <div className="thanks-copy-col">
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
                {submission?.role || 'Comunidad eCOM'} · {submission?.city || 'Venezuela'}
              </span>
            </div>

            {submission?.email && (
              <div className="summary-row">
                <span className="summary-key">NOTIFICACIÓN PRIORITARIA</span>
                <span className="summary-val">{submission.email}</span>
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

          <div className="thanks-actions">
            <button
              type="button"
              className="outline-pill-btn"
              onClick={onReplayVideo}
            >
              <span>VER VIDEO 2026 DE NUEVO</span>
            </button>

            <button
              type="button"
              className="ghost-text-btn"
              onClick={onRestart}
            >
              ↺ Reiniciar experiencia
            </button>
          </div>
        </div>

        {/* Right column: Interactive 3D metallic VIP Lanyard Badge inspired directly by Panel 3 */}
        <div className="thanks-badge-col">
          <div className="lanyard-rig">
            {/* Lanyard ribbon + metallic clasp */}
            <div className="lanyard-strap" aria-hidden="true">
              <span>eCOM®</span>
              <span>eCOM®</span>
            </div>
            <div className="lanyard-clasp" aria-hidden="true" />

            <div
              className="vip-pass-card"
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
                  <span className="vip-pass-code">#{passCode}</span>
                </div>

                <div className="vip-pass-center">
                  <span className="vip-pass-eyebrow">PRE-ACCESO · EDICIÓN</span>
                  <div className="vip-pass-year" aria-hidden="true">
                    <span>20</span>
                    <span>27</span>
                  </div>
                </div>

                <div className="vip-pass-holder">
                  <span className="holder-kicker">LISTA PRIORITARIA</span>
                  <strong className="holder-name">
                    {submission?.name || 'Invitado VIP'}
                  </strong>
                  <span className="holder-meta">
                    {submission?.city || 'Venezuela'}
                    {submission?.role ? ` · ${submission.role}` : ''}
                  </span>
                </div>

                <div className="vip-pass-footer" aria-hidden="true">
                  <span>ECOM2027</span>
                  <span>ECOM2027</span>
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
