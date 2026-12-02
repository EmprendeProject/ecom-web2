import { useEffect, useRef, useState } from 'react'

const VIMEO_ID = '1246927283'
const VIMEO_HASH = 'cde4f5798c'
const VIMEO_DIRECT_URL = `https://vimeo.com/${VIMEO_ID}/${VIMEO_HASH}?fl=ip&fe=ec`
const VIMEO_EMBED_URL = `https://player.vimeo.com/video/${VIMEO_ID}?h=${VIMEO_HASH}&badge=0&autopause=0&api=1&color=9333ea&title=0&byline=0&portrait=0&dnt=1`

export function VideoStage({ onComplete, onBack }) {
  const iframeRef = useRef(null)
  const dimsRef = useRef({ width: 0, height: 0 })
  const autoAdvanceRef = useRef(null)

  const [playerVisible, setPlayerVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [isPortrait, setIsPortrait] = useState(false)
  const [hasPlayed, setHasPlayed] = useState(false)
  const [watchPercent, setWatchPercent] = useState(0)
  const [videoFinished, setVideoFinished] = useState(false)

  // Brief interactive tease ("Pero antes mira este video de eCOM 2026") before smoothly unveiling the player
  useEffect(() => {
    if (playerVisible) return undefined
    const timer = window.setTimeout(() => {
      setPlayerVisible(true)
    }, 1550)
    return () => window.clearTimeout(timer)
  }, [playerVisible])

  // Listen to Vimeo player postMessage events for playback progress, aspect ratio, and finish auto-advance
  useEffect(() => {
    function postToVimeo(method, value) {
      const target = iframeRef.current?.contentWindow
      if (!target) return
      const payload = value === undefined ? { method } : { method, value }
      target.postMessage(JSON.stringify(payload), '*')
    }

    function handleMessage(event) {
      if (typeof event.origin !== 'string' || !event.origin.includes('vimeo.com')) {
        return
      }

      let data = event.data
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data)
        } catch {
          return
        }
      }

      if (!data || typeof data !== 'object') return

      if (data.event === 'ready') {
        postToVimeo('addEventListener', 'play')
        postToVimeo('addEventListener', 'playProgress')
        postToVimeo('addEventListener', 'finish')
        postToVimeo('getVideoWidth')
        postToVimeo('getVideoHeight')
      }

      if (data.method === 'getVideoWidth' && typeof data.value === 'number') {
        dimsRef.current.width = data.value
        if (dimsRef.current.height > 0) {
          setIsPortrait(dimsRef.current.height > dimsRef.current.width)
        }
      }

      if (data.method === 'getVideoHeight' && typeof data.value === 'number') {
        dimsRef.current.height = data.value
        if (dimsRef.current.width > 0) {
          setIsPortrait(dimsRef.current.height > dimsRef.current.width)
        }
      }

      if (data.event === 'play') {
        setHasPlayed(true)
      }

      if (data.event === 'playProgress' && data.data && typeof data.data.percent === 'number') {
        const pct = Math.min(100, Math.round(data.data.percent * 100))
        setHasPlayed(true)
        setWatchPercent((prev) => Math.max(prev, pct))
      }

      if (data.event === 'finish') {
        setWatchPercent(100)
        setVideoFinished(true)
        if (!autoAdvanceRef.current) {
          autoAdvanceRef.current = window.setTimeout(() => {
            onComplete()
          }, 1400)
        }
      }
    }

    window.addEventListener('message', handleMessage)
    return () => {
      window.removeEventListener('message', handleMessage)
      if (autoAdvanceRef.current) {
        window.clearTimeout(autoAdvanceRef.current)
      }
    }
  }, [onComplete])

  function handleContinue() {
    if (autoAdvanceRef.current) {
      window.clearTimeout(autoAdvanceRef.current)
    }
    onComplete()
  }

  return (
    <section
      className={`stage-panel video-stage ${playerVisible ? 'is-player-open' : 'is-teasing'}`}
      aria-label="Video resumen eCOM 2026"
    >
      <div className="video-header">
        <div className="status-pill status-pill-compact">
          <span className="status-dot" aria-hidden="true" />
          <span>UN MOMENTO ANTES DE CONTINUAR</span>
        </div>

        <h2 className="stage-headline" aria-label="Pero antes, mira este video de eCOM 2026">
          <span className="stage-kicker">Pero antes, mira este</span>
          <span className="stage-display-row">
            <span className="stage-display">VIDEO DE ECOM</span>
            <span className="foil-sticker foil-sticker-sm">
              <span className="foil-sticker-shine" aria-hidden="true" />
              <span className="foil-sticker-peel" aria-hidden="true" />
              <span className="foil-sticker-text">(2026)</span>
            </span>
          </span>
        </h2>

        {!playerVisible && (
          <p className="tease-hint">Cargando la energía de la edición pasada...</p>
        )}
      </div>

      {playerVisible && (
        <div className="video-content-reveal">
          <div className={`video-frame-shell ${isPortrait ? 'is-portrait' : 'is-landscape'}`}>
            <div className="video-frame-inner">
              <iframe
                ref={iframeRef}
                src={VIMEO_EMBED_URL}
                title="Video oficial eCOM 2026"
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                allowFullScreen
              />
            </div>

            {/* Live subtle purple progress bar synced to Vimeo playback */}
            <div className="video-progress-bar" aria-hidden="true">
              <div
                className="video-progress-fill"
                style={{ width: `${watchPercent}%` }}
              />
            </div>
          </div>

          <div className="video-footer-actions">
            {videoFinished ? (
              <p className="video-status-msg is-unlocked" role="status">
                ✦ ¡Listo! Te estamos llevando a la validación para eCOM 2027...
              </p>
            ) : (
              <p className="video-status-msg">
                {hasPlayed
                  ? `Reproduciendo recap eCOM 2026 (${watchPercent}%) — al terminar pasarás al formulario.`
                  : 'Dale play para revivir eCOM 2026. Al finalizar pasarás automáticamente al siguiente paso.'}
              </p>
            )}

            <div className="video-btn-row">
              <button
                type="button"
                className="ghost-text-btn"
                onClick={onBack}
              >
                ← Volver
              </button>

              <button
                type="button"
                className={
                  videoFinished || watchPercent >= 70
                    ? 'primary-glow-btn btn-compact'
                    : 'outline-pill-btn'
                }
                onClick={handleContinue}
              >
                <span>
                  {videoFinished || watchPercent >= 70
                    ? 'CONTINUAR AL REGISTRO'
                    : 'YA LO VI · CONTINUAR'}
                </span>
                <span className="pill-arrow" aria-hidden="true">
                  ⟶
                </span>
              </button>
            </div>

            <a
              href={VIMEO_DIRECT_URL}
              target="_blank"
              rel="noreferrer"
              className="vimeo-fallback-link"
            >
              ¿Problemas para reproducir? Ver directo en Vimeo ↗
            </a>
          </div>
        </div>
      )}
    </section>
  )
}
