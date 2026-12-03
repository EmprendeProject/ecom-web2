import { useCallback, useEffect, useState } from 'react'
import { IntroHeroStage } from './components/IntroHeroStage'
import { PlasmaBackdrop } from './components/PlasmaBackdrop'
import { QualificationFormStage } from './components/QualificationFormStage'
import { ThankYouStage } from './components/ThankYouStage'
import { VideoStage } from './components/VideoStage'
import './App.css'

const JOURNEY_STEPS = [
  { id: 'intro', num: '01', label: 'INICIO' },
  { id: 'video', num: '02', label: 'ECOM 2026' },
  { id: 'form', num: '03', label: 'PERFIL' },
  { id: 'thanks', num: '04', label: 'ACCESO' },
]

const TICKER_ITEMS = [
  'EDICIÓN 2027',
  'ECOM 2027',
  'EL EVENTO MÁS GRANDE DE ECOMMERCE EN VZLA',
  'PRE-ACCESO PRIORITARIO',
  'EDICIÓN 2027',
  'ECOM 2027',
  'EL EVENTO MÁS GRANDE DE ECOMMERCE EN VZLA',
  'PRE-ACCESO PRIORITARIO',
]

const VIDEO_TICKER_ITEMS = [
  'EDICIÓN 2027',
  'ECOM 2027',
  'PRE-ACCESO PRIORITARIO',
  'EDICIÓN 2027',
  'ECOM 2027',
  'PRE-ACCESO PRIORITARIO',
  'EDICIÓN 2027',
  'ECOM 2027',
]

function App() {
  const [stage, setStage] = useState('intro')
  const [submission, setSubmission] = useState(null)
  const [introKey, setIntroKey] = useState(0)
  const [pointer, setPointer] = useState({ x: 50, y: 45 })

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [stage])

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setPointer({ x, y })
  }

  const goToVideo = useCallback(() => setStage('video'), [])
  const goToForm = useCallback(() => setStage('form'), [])
  const goToIntro = useCallback(() => setStage('intro'), [])

  const handleFormComplete = useCallback((data) => {
    setSubmission(data)
    setStage('thanks')
  }, [])

  const handleRestart = useCallback(() => {
    setSubmission(null)
    setIntroKey((k) => k + 1)
    setStage('intro')
  }, [])

  const activeIndex = JOURNEY_STEPS.findIndex((item) => item.id === stage)
  const tickerItems = stage === 'video' ? VIDEO_TICKER_ITEMS : TICKER_ITEMS

  return (
    <div
      className={`ecom-shell stage-${stage}`}
      onPointerMove={handlePointerMove}
      style={{
        '--pointer-x': `${pointer.x}%`,
        '--pointer-y': `${pointer.y}%`,
      }}
    >
      <PlasmaBackdrop stage={stage} />

      {/* Top micro-header + subtle 4-step journey progress */}
      <header className="top-bar">
        {stage !== 'video' && (
          <p className="top-eyebrow">EL EVENTO MÁS GRANDE DE ECOMMERCE EN VZLA</p>
        )}

        <nav className="journey-rail" aria-label="Progreso de la experiencia">
          {JOURNEY_STEPS.map((item, idx) => {
            const isActive = idx === activeIndex
            const isCompleted = idx < activeIndex
            return (
              <div
                key={item.id}
                className={`rail-node ${isActive ? 'is-active' : ''} ${isCompleted ? 'is-done' : ''}`}
              >
                <span className="rail-num">{item.num}</span>
                <span className="rail-label">{item.label}</span>
              </div>
            )
          })}
        </nav>
      </header>

      {/* Main interactive stage container */}
      <main className="experience-main">
        {stage === 'intro' && (
          <IntroHeroStage key={introKey} onStart={goToVideo} />
        )}

        {stage === 'video' && (
          <VideoStage onComplete={goToForm} onBack={goToIntro} />
        )}

        {stage === 'form' && (
          <QualificationFormStage
            onComplete={handleFormComplete}
            onBackToVideo={goToVideo}
          />
        )}

        {stage === 'thanks' && (
          <ThankYouStage
            submission={submission}
            onReplayVideo={goToVideo}
            onRestart={handleRestart}
          />
        )}
      </main>

      {/* Bottom edge repeating micro-marquee */}
      <footer className="bottom-ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span className="ticker-item" key={idx}>
              {item}
            </span>
          ))}
        </div>
      </footer>
    </div>
  )
}

export default App
