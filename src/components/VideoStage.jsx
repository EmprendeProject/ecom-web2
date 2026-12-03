import { useEffect, useRef, useState } from 'react'

const VIMEO_ID = '1246927283'
const VIMEO_HASH = 'cde4f5798c'
const VIMEO_DIRECT_URL = `https://vimeo.com/${VIMEO_ID}/${VIMEO_HASH}?fl=ip&fe=ec`
const VIMEO_EMBED_URL = `https://player.vimeo.com/video/${VIMEO_ID}?h=${VIMEO_HASH}&autoplay=1&muted=1&playsinline=1&badge=0&autopause=0&api=1&color=9333ea&title=0&byline=0&portrait=0&dnt=1&transparent=0`

export function VideoStage({ onComplete, onBack }) {
  const iframeRef = useRef(null)
  const dimsRef = useRef({ width: 0, height: 0 })
  const autoAdvanceRef = useRef(null)

  const [videoRatio, setVideoRatio] = useState(16 / 9)
  const [isPortrait, setIsPortrait] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [videoFinished, setVideoFinished] = useState(false)

  function postToVimeo(method, value) {
    const target = iframeRef.current?.contentWindow
    if (!target) return
    const payload = value === undefined ? { method } : { method, value }
    target.postMessage(JSON.stringify(payload), '*')
  }

  // Listen to Vimeo player postMessage events for aspect ratio, volume, and finish auto-advance
  useEffect(() => {
    function sendCommand(method, value) {
      const target = iframeRef.current?.contentWindow
      if (!target) return
      const payload = value === undefined ? { method } : { method, value }
      target.postMessage(JSON.stringify(payload), '*')
    }

    function applyAspectRatio() {
      const { width, height } = dimsRef.current
      if (width > 0 && height > 0) {
        setVideoRatio(width / height)
        setIsPortrait(height > width)
      }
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
        sendCommand('addEventListener', 'finish')
        sendCommand('addEventListener', 'volumechange')
        sendCommand('getVideoWidth')
        sendCommand('getVideoHeight')
        sendCommand('play')
      }

      if (data.method === 'getVideoWidth' && typeof data.value === 'number') {
        dimsRef.current.width = data.value
        applyAspectRatio()
      }

      if (data.method === 'getVideoHeight' && typeof data.value === 'number') {
        dimsRef.current.height = data.value
        applyAspectRatio()
      }

      if (data.event === 'volumechange' && data.data) {
        if (typeof data.data.muted === 'boolean') {
          setIsMuted(data.data.muted)
        } else if (typeof data.data.volume === 'number') {
          setIsMuted(data.data.volume === 0)
        }
      }

      if (data.event === 'finish') {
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

  function handleUnmute() {
    postToVimeo('setMuted', false)
    postToVimeo('setVolume', 1)
    postToVimeo('play')
    setIsMuted(false)
  }

  function handleContinue() {
    if (autoAdvanceRef.current) {
      window.clearTimeout(autoAdvanceRef.current)
    }
    onComplete()
  }

  return (
    <section
      className="stage-panel video-stage is-player-open"
      aria-label="Video resumen eCOM 2026"
    >
      <div className="video-header">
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
      </div>

      <div className="video-content-reveal">
        <div
          className={`video-frame-shell ${isPortrait ? 'is-portrait' : 'is-landscape'}`}
          style={{ '--video-ratio': String(videoRatio) }}
        >
          <div className="video-frame-inner">
            <iframe
              ref={iframeRef}
              src={VIMEO_EMBED_URL}
              title="Video oficial eCOM 2026"
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
              allowFullScreen
            />
          </div>

          {isMuted && (
            <button
              type="button"
              className="video-unmute-pill"
              onClick={handleUnmute}
            >
              <span aria-hidden="true">🔊</span>
              <span>ACTIVAR SONIDO</span>
            </button>
          )}
        </div>

        <div className="video-footer-actions">
          {videoFinished && (
            <p className="video-status-msg is-unlocked" role="status">
              ✦ ¡Listo! Te estamos llevando a la validación para eCOM 2027...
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
              className="primary-glow-btn btn-compact"
              onClick={handleContinue}
            >
              <span className="btn-sheen" aria-hidden="true" />
              <span>CONTINUAR AL REGISTRO</span>
              <span className="btn-arrow" aria-hidden="true">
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
    </section>
  )
}
