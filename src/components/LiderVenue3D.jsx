import { useEffect, useRef } from 'react'
import { createLiderVenueScene } from '../lib/liderVenueScene'
import './LiderVenue3D.css'

export default function LiderVenue3D() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const controllerRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctrl = createLiderVenueScene(canvas, { reducedMotion })
    controllerRef.current = ctrl

    const resizeObserver = new ResizeObserver(() => ctrl.resize())
    resizeObserver.observe(wrap)

    let hasAutoStarted = false
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        ctrl.setVisible(entry.isIntersecting)
        if (entry.isIntersecting && !hasAutoStarted) {
          hasAutoStarted = true
          ctrl.replay()
        }
      },
      { threshold: 0.18 },
    )
    io.observe(wrap)

    return () => {
      io.disconnect()
      resizeObserver.disconnect()
      ctrl.dispose()
      controllerRef.current = null
    }
  }, [])

  function handlePointerMove(event) {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect || !controllerRef.current) return
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
    controllerRef.current.setPointer(nx, ny)
  }

  function handlePointerLeave() {
    controllerRef.current?.setPointer(0, 0)
  }

  return (
    <div
      ref={wrapRef}
      className="lider3d-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Animación 3D del Centro Comercial Líder con el logo de eCOM 2027"
    >
      <canvas ref={canvasRef} className="lider3d-canvas" />
      <button
        type="button"
        className="lider3d-replay"
        onClick={() => controllerRef.current?.replay()}
        aria-label="Repetir animación 3D de eCOM 2027 en CC Líder"
      >
        ↻ Repetir animación
      </button>
    </div>
  )
}
