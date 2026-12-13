import { useEffect, useRef, useState } from 'react'
import { EcomLogo } from '../components/EcomLogo'
import {
  BOOTH_SPECS,
  CAMERA_PRESETS,
  initStand3DScene,
} from '../lib/stand3dScene'
import './Stand3DPage.css'

const PRESET_KEYS = Object.keys(CAMERA_PRESETS)

const STAND_FEATURES = [
  'Estructura perimetral en blanco mate con techo abierto',
  'Cenefa superior con 8 focos LED cálidos empotrados',
  'Tarima elevada color topo con borde perimetral oscuro',
  'Gráfica envolvente de gran formato en paredes laterales y fondo',
  'Panel de acento morado con pantalla vertical LED',
  'Counter de recepción morado con logo frontal y repisa interna',
  '1 mesa alta tipo cóctel y 2 taburetes blancos con base cromada',
]

export default function Stand3DPage() {
  const shellRef = useRef(null)
  const canvasHostRef = useRef(null)
  const sceneApiRef = useRef(null)

  const [activePreset, setActivePreset] = useState('frontal')
  const [autoRotate, setAutoRotate] = useState(false)
  const [lightingMode, setLightingMode] = useState('showroom')
  const [showDimensions, setShowDimensions] = useState(false)
  const [showSpecs, setShowSpecs] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'eCOM® — Stand 3D Interactivo | Modelo 01'
    return () => {
      document.title = previousTitle
    }
  }, [])

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return undefined

    const api = initStand3DScene(host, {
      onInteract: () => {
        setHasInteracted(true)
        setAutoRotate(false)
        setActivePreset('')
      },
    })
    sceneApiRef.current = api

    return () => {
      api.dispose()
      sceneApiRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneApiRef.current?.setAutoRotate(autoRotate)
  }, [autoRotate])

  useEffect(() => {
    sceneApiRef.current?.setLightingMode(lightingMode)
  }, [lightingMode])

  useEffect(() => {
    sceneApiRef.current?.setShowDimensions(showDimensions)
  }, [showDimensions])

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFsChange)
    return () => document.removeEventListener('fullscreenchange', handleFsChange)
  }, [])

  function handleSelectPreset(key) {
    setHasInteracted(true)
    setAutoRotate(false)
    setActivePreset(key)
    sceneApiRef.current?.goToPreset(key)
  }

  function handleToggleFullscreen() {
    const el = shellRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  return (
    <div className="stand3d-shell" ref={shellRef}>
      {/* Interactive WebGL 3D Canvas */}
      <div
        className="stand3d-canvas-host"
        ref={canvasHostRef}
        role="application"
        aria-label="Visor 3D interactivo del Stand Modelo 01. Arrastra para rotar y usa la rueda o pellizca para acercar."
      />

      {/* Top HUD Bar */}
      <header className="stand3d-hud-top">
        <div className="stand3d-brand-chip">
          <EcomLogo className="stand3d-logo" />
          <div className="stand3d-brand-divider" aria-hidden="true" />
          <div className="stand3d-brand-meta">
            <span className="stand3d-badge">
              <span className="stand3d-live-dot" aria-hidden="true" />
              VISOR 3D · 360°
            </span>
            <h1 className="stand3d-title">Stand Modelo 01</h1>
          </div>
        </div>

        <div className="stand3d-toolbar" role="toolbar" aria-label="Herramientas del visor 3D">
          <button
            type="button"
            className={`hud-tool-btn ${autoRotate ? 'is-active' : ''}`}
            onClick={() => {
              setHasInteracted(true)
              setAutoRotate((v) => !v)
            }}
            aria-pressed={autoRotate}
            title="Rotación automática 360°"
          >
            <span aria-hidden="true">⟳</span>
            <span className="hud-tool-label">Auto-rotar</span>
          </button>

          <button
            type="button"
            className={`hud-tool-btn ${lightingMode === 'studio' ? 'is-active' : ''}`}
            onClick={() =>
              setLightingMode((m) => (m === 'showroom' ? 'studio' : 'showroom'))
            }
            aria-pressed={lightingMode === 'studio'}
            title="Alternar iluminación Expo / Estudio"
          >
            <span aria-hidden="true">{lightingMode === 'studio' ? '☀' : '✦'}</span>
            <span className="hud-tool-label">
              {lightingMode === 'studio' ? 'Luz: Estudio' : 'Luz: Expo'}
            </span>
          </button>

          <button
            type="button"
            className={`hud-tool-btn ${showDimensions ? 'is-active' : ''}`}
            onClick={() => setShowDimensions((v) => !v)}
            aria-pressed={showDimensions}
            title="Mostrar medidas del stand en 3D"
          >
            <span aria-hidden="true">⊞</span>
            <span className="hud-tool-label">Medidas</span>
          </button>

          <button
            type="button"
            className={`hud-tool-btn ${showSpecs ? 'is-active' : ''}`}
            onClick={() => setShowSpecs((v) => !v)}
            aria-pressed={showSpecs}
            title="Ver ficha técnica del stand"
          >
            <span aria-hidden="true">ⓘ</span>
            <span className="hud-tool-label">Detalles</span>
          </button>

          <button
            type="button"
            className="hud-tool-btn hud-tool-icon"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            <span aria-hidden="true">{isFullscreen ? '⤢' : '⛶'}</span>
          </button>
        </div>
      </header>

      {/* Collapsible Specs Drawer for Client Presentations */}
      {showSpecs && (
        <aside className="stand3d-specs-drawer" aria-label="Especificaciones del Stand Modelo 01">
          <div className="specs-head">
            <div>
              <span className="specs-eyebrow">FICHA DE PRESENTACIÓN</span>
              <h2 className="specs-title">Stand Modelo 01</h2>
            </div>
            <button
              type="button"
              className="specs-close-btn"
              onClick={() => setShowSpecs(false)}
              aria-label="Cerrar detalles"
            >
              ✕
            </button>
          </div>

          <div className="specs-dims-grid">
            <div className="dim-box">
              <span className="dim-key">FRENTE</span>
              <strong className="dim-val">{BOOTH_SPECS.width.toFixed(2)} m</strong>
            </div>
            <div className="dim-box">
              <span className="dim-key">FONDO</span>
              <strong className="dim-val">{BOOTH_SPECS.depth.toFixed(2)} m</strong>
            </div>
            <div className="dim-box">
              <span className="dim-key">ALTURA</span>
              <strong className="dim-val">{BOOTH_SPECS.height.toFixed(2)} m</strong>
            </div>
          </div>

          <ul className="specs-list">
            {STAND_FEATURES.map((item) => (
              <li key={item}>
                <span className="specs-bullet" aria-hidden="true">
                  ✦
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}

      {/* Bottom Camera Presets Dock & Gesture Hint */}
      <footer className="stand3d-hud-bottom">
        {!hasInteracted && (
          <div className="stand3d-hint" aria-live="polite">
            Arrastra para rotar 360° · Rueda o pellizca para zoom · Clic derecho para mover
          </div>
        )}

        <nav className="stand3d-camera-dock" aria-label="Vistas de cámara">
          {PRESET_KEYS.map((key) => {
            const preset = CAMERA_PRESETS[key]
            const isActive = activePreset === key
            return (
              <button
                type="button"
                key={key}
                className={`camera-pill ${isActive ? 'is-active' : ''}`}
                onClick={() => handleSelectPreset(key)}
                aria-pressed={isActive}
              >
                {preset.label}
              </button>
            )
          })}
        </nav>
      </footer>
    </div>
  )
}
