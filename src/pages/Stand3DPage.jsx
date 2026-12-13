import { useEffect, useMemo, useRef, useState } from 'react'
import { EcomLogo } from '../components/EcomLogo'
import {
  AVAILABLE_STANDS,
  OCCUPIED_STANDS,
  STAND_VERSIONS,
} from '../data/venueStands'
import {
  initVenueScene,
  STAND_CAMERA_PRESETS,
  VENUE_CAMERA_PRESETS,
} from '../lib/venueScene'
import './Stand3DPage.css'

const VENUE_PRESET_KEYS = Object.keys(VENUE_CAMERA_PRESETS)
const STAND_PRESET_KEYS = Object.keys(STAND_CAMERA_PRESETS)
const VERSION_KEYS = Object.keys(STAND_VERSIONS)

const COUNTS_BY_VERSION = AVAILABLE_STANDS.reduce(
  (acc, item) => {
    acc[item.defaultVersion] = (acc[item.defaultVersion] || 0) + 1
    return acc
  },
  { clasico: 0, esquina: 0, premium: 0 },
)

export default function Stand3DPage() {
  const shellRef = useRef(null)
  const canvasHostRef = useRef(null)
  const sceneApiRef = useRef(null)
  const toastTimerRef = useRef(null)

  const [selectedStand, setSelectedStand] = useState(null)
  const [activeVersion, setActiveVersion] = useState('clasico')
  const [venuePreset, setVenuePreset] = useState('expo')
  const [standPreset, setStandPreset] = useState('frontal')
  const [filterType, setFilterType] = useState('all')
  const [autoRotate, setAutoRotate] = useState(false)
  const [lightingMode, setLightingMode] = useState('showroom')
  const [showDimensions, setShowDimensions] = useState(false)
  const [showSpecs, setShowSpecs] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hoveredInfo, setHoveredInfo] = useState(null)
  const [occupiedToast, setOccupiedToast] = useState(false)

  const filteredStands = useMemo(() => {
    const list =
      filterType === 'all'
        ? AVAILABLE_STANDS
        : AVAILABLE_STANDS.filter((s) => s.defaultVersion === filterType)
    return [...list].sort((a, b) => a.number - b.number)
  }, [filterType])

  const activeVersionSpec = STAND_VERSIONS[activeVersion] || STAND_VERSIONS.clasico

  useEffect(() => {
    const previousTitle = document.title
    document.title = selectedStand
      ? `eCOM® — Stand #${selectedStand.number} en 3D`
      : 'eCOM® — Mapa 3D Interactivo de Stands'
    return () => {
      document.title = previousTitle
    }
  }, [selectedStand])

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return undefined

    const api = initVenueScene(host, {
      onHoverStand: (info) => setHoveredInfo(info),
      onSelectStand: (stand) => {
        setHoveredInfo(null)
        setOccupiedToast(false)
        setAutoRotate(false)
        setSelectedStand(stand)
        setActiveVersion(stand.defaultVersion)
        setStandPreset('frontal')
        api.selectStand(stand.id, stand.defaultVersion)
      },
      onSelectOccupied: () => {
        setOccupiedToast(true)
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
        toastTimerRef.current = window.setTimeout(() => {
          setOccupiedToast(false)
        }, 2800)
      },
      onInteract: () => {
        setAutoRotate(false)
      },
    })
    sceneApiRef.current = api

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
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
    sceneApiRef.current?.setFilter(filterType)
  }, [filterType])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && selectedStand) {
        handleExitStand()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedStand])

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFsChange)
    return () => document.removeEventListener('fullscreenchange', handleFsChange)
  }, [])

  function handlePickStandFromUI(stand) {
    setHoveredInfo(null)
    setOccupiedToast(false)
    setAutoRotate(false)
    setSelectedStand(stand)
    setActiveVersion(stand.defaultVersion)
    setStandPreset('frontal')
    sceneApiRef.current?.selectStand(stand.id, stand.defaultVersion)
  }

  function handleExitStand() {
    setSelectedStand(null)
    setShowSpecs(false)
    setAutoRotate(false)
    setVenuePreset('expo')
    sceneApiRef.current?.exitStand('expo')
  }

  function handleChangeVersion(versionId) {
    setActiveVersion(versionId)
    sceneApiRef.current?.setStandVersion(versionId)
  }

  function handleSelectVenuePreset(key) {
    setAutoRotate(false)
    setVenuePreset(key)
    sceneApiRef.current?.goToVenuePreset(key)
  }

  function handleSelectStandPreset(key) {
    setAutoRotate(false)
    setStandPreset(key)
    sceneApiRef.current?.goToStandPreset(key)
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
      {/* Unified Interactive WebGL 3D Venue + Fly-In Stand Canvas */}
      <div
        className="stand3d-canvas-host"
        ref={canvasHostRef}
        role="application"
        aria-label="Mapa 3D interactivo de stands eCOM. Toca cualquier stand disponible para acercarte y verlo en 3D."
      />

      {/* Dynamic Hover Tooltip (Map Mode) */}
      {!selectedStand && hoveredInfo && (
        <div
          className={`stand-hover-tooltip ${hoveredInfo.kind === 'occupied' ? 'is-occupied' : ''}`}
          style={{
            left: `${Math.min(window.innerWidth - 230, Math.max(16, hoveredInfo.x + 16))}px`,
            top: `${Math.max(16, hoveredInfo.y - 74)}px`,
          }}
        >
          {hoveredInfo.kind === 'available' ? (
            <>
              <div className="tooltip-head">
                <strong>Stand #{hoveredInfo.stand.number}</strong>
                <span className="tooltip-status is-free">DISPONIBLE</span>
              </div>
              <span className="tooltip-sub">
                {STAND_VERSIONS[hoveredInfo.stand.defaultVersion]?.shortLabel} ·{' '}
                {hoveredInfo.stand.zone}
              </span>
              <span className="tooltip-cta">Clic para acercar en 3D ⟶</span>
            </>
          ) : (
            <>
              <div className="tooltip-head">
                <strong>Stand reservado</strong>
                <span className="tooltip-status is-busy">NO DISPONIBLE</span>
              </div>
              <span className="tooltip-sub">Elige un stand numerado para verlo en 3D</span>
            </>
          )}
        </div>
      )}

      {/* Occupied stand feedback toast */}
      {occupiedToast && !selectedStand && (
        <div className="occupied-toast" role="status">
          <span className="toast-dot" aria-hidden="true" />
          Este stand ya está ocupado. Toca cualquier stand numerado para verlo en 3D.
        </div>
      )}

      {/* TOP HUD */}
      <header className="stand3d-hud-top">
        {selectedStand ? (
          <div className="stand3d-focus-header">
            <button
              type="button"
              className="back-map-btn"
              onClick={handleExitStand}
            >
              ← Volver al plano
            </button>

            <div className="stand3d-brand-chip stand3d-selected-chip">
              <div className="stand3d-brand-meta">
                <span className="stand3d-badge">
                  <span className="stand3d-live-dot is-green" aria-hidden="true" />
                  DISPONIBLE · {selectedStand.zone.toUpperCase()}
                </span>
                <h1 className="stand3d-title">
                  Stand #{selectedStand.number} — {activeVersionSpec.shortLabel}
                </h1>
              </div>
            </div>
          </div>
        ) : (
          <div className="stand3d-brand-chip">
            <EcomLogo className="stand3d-logo" />
            <div className="stand3d-brand-divider" aria-hidden="true" />
            <div className="stand3d-brand-meta">
              <span className="stand3d-badge">
                <span className="stand3d-live-dot" aria-hidden="true" />
                MAPA INTERACTIVO 3D
              </span>
              <h1 className="stand3d-title">
                {AVAILABLE_STANDS.length} disponibles · {OCCUPIED_STANDS.length} ocupados
              </h1>
            </div>
          </div>
        )}

        <div className="stand3d-toolbar" role="toolbar" aria-label="Herramientas del visor 3D">
          {!selectedStand && (
            <div className="venue-view-switcher" role="group" aria-label="Vistas del recinto">
              {VENUE_PRESET_KEYS.map((key) => (
                <button
                  type="button"
                  key={key}
                  className={`hud-mini-pill ${venuePreset === key ? 'is-active' : ''}`}
                  onClick={() => handleSelectVenuePreset(key)}
                >
                  {VENUE_CAMERA_PRESETS[key].label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className={`hud-tool-btn ${autoRotate ? 'is-active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            title="Rotación automática 360°"
          >
            <span aria-hidden="true">⟳</span>
            <span className="hud-tool-label">Auto-rotar</span>
          </button>

          {selectedStand && (
            <>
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
                  {lightingMode === 'studio' ? 'Estudio' : 'Expo'}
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
                title="Ver detalles del stand"
              >
                <span aria-hidden="true">ⓘ</span>
                <span className="hud-tool-label">Detalles</span>
              </button>
            </>
          )}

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

      {/* Specs Drawer (Focused Stand Mode) */}
      {selectedStand && showSpecs && (
        <aside className="stand3d-specs-drawer" aria-label="Especificaciones del stand">
          <div className="specs-head">
            <div>
              <span className="specs-eyebrow">
                STAND #{selectedStand.number} · {selectedStand.zone.toUpperCase()}
              </span>
              <h2 className="specs-title">{activeVersionSpec.name}</h2>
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
              <strong className="dim-val">{activeVersionSpec.width.toFixed(2)} m</strong>
            </div>
            <div className="dim-box">
              <span className="dim-key">FONDO</span>
              <strong className="dim-val">{activeVersionSpec.depth.toFixed(2)} m</strong>
            </div>
            <div className="dim-box">
              <span className="dim-key">ALTURA</span>
              <strong className="dim-val">{activeVersionSpec.height.toFixed(2)} m</strong>
            </div>
          </div>

          <ul className="specs-list">
            {activeVersionSpec.features.map((item) => (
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

      {/* BOTTOM HUD */}
      <footer className="stand3d-hud-bottom">
        {selectedStand ? (
          <>
            {/* Live Version Switcher right on the selected plot */}
            <div className="version-switcher-bar" role="group" aria-label="Versión del stand">
              <span className="version-switcher-label">VERSIÓN 3D:</span>
              {VERSION_KEYS.map((vKey) => {
                const v = STAND_VERSIONS[vKey]
                const isActive = activeVersion === vKey
                return (
                  <button
                    type="button"
                    key={vKey}
                    className={`version-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleChangeVersion(vKey)}
                    aria-pressed={isActive}
                  >
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: v.colorHex }}
                      aria-hidden="true"
                    />
                    <span>{v.shortLabel}</span>
                  </button>
                )
              })}
            </div>

            {/* Stand Camera Presets */}
            <nav className="stand3d-camera-dock" aria-label="Vistas de cámara del stand">
              {STAND_PRESET_KEYS.map((key) => {
                const preset = STAND_CAMERA_PRESETS[key]
                const isActive = standPreset === key
                return (
                  <button
                    type="button"
                    key={key}
                    className={`camera-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectStandPreset(key)}
                    aria-pressed={isActive}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </nav>
          </>
        ) : (
          <div className="map-bottom-panel">
            <div className="map-filter-row">
              <button
                type="button"
                className={`filter-chip ${filterType === 'all' ? 'is-active' : ''}`}
                onClick={() => setFilterType('all')}
              >
                Todos ({AVAILABLE_STANDS.length})
              </button>
              {VERSION_KEYS.map((vKey) => {
                const v = STAND_VERSIONS[vKey]
                return (
                  <button
                    type="button"
                    key={vKey}
                    className={`filter-chip ${filterType === vKey ? 'is-active' : ''}`}
                    onClick={() => setFilterType(vKey)}
                  >
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: v.colorHex }}
                      aria-hidden="true"
                    />
                    <span>
                      {v.shortLabel.split(' · ')[1]} ({COUNTS_BY_VERSION[vKey]})
                    </span>
                  </button>
                )
              })}
              <span className="occupied-legend">
                <span className="legend-dot is-red" aria-hidden="true" />
                Ocupados ({OCCUPIED_STANDS.length})
              </span>
            </div>

            <div className="stand-quick-strip" aria-label="Acceso rápido por número de stand">
              <span className="quick-strip-hint">Toca un stand en el mapa o elige #:</span>
              <div className="quick-pills-scroll">
                {filteredStands.map((stand) => {
                  const v = STAND_VERSIONS[stand.defaultVersion]
                  return (
                    <button
                      type="button"
                      key={stand.id}
                      className="stand-num-pill"
                      onClick={() => handlePickStandFromUI(stand)}
                      title={`Stand #${stand.number} · ${v.shortLabel} · ${stand.zone}`}
                    >
                      <span
                        className="num-pill-dot"
                        style={{ backgroundColor: v.colorHex }}
                        aria-hidden="true"
                      />
                      #{stand.number}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </footer>
    </div>
  )
}
