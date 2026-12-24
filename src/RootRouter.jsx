import { lazy, Suspense, useEffect, useState } from 'react'
import App from './App.jsx'

const Stand3DPage = lazy(() => import('./pages/Stand3DPage.jsx'))
const BisnesPodcastPage = lazy(() => import('./pages/BisnesPodcastPage.jsx'))
const EntradasPage = lazy(() => import('./pages/EntradasPage.jsx'))
const PatrocinioPage = lazy(() => import('./pages/PatrocinioPage.jsx'))
const StandPage = lazy(() => import('./pages/StandPage.jsx'))

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, '').toLowerCase() || '/'
}

export function RootRouter() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))

  useEffect(() => {
    function handlePopState() {
      setPath(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  if (path === '/stand3d1') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100svh',
              display: 'grid',
              placeItems: 'center',
              background: '#080212',
              color: '#e9d5ff',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              letterSpacing: '0.2em',
              fontSize: '0.8rem',
            }}
          >
            CARGANDO VISOR 3D...
          </div>
        }
      >
        <Stand3DPage />
      </Suspense>
    )
  }

  if (path === '/bisnes' || path === '/bisnespodcast') {
    return (
      <Suspense fallback={<div style={{ minHeight: '100svh', background: '#000' }} />}>
        <BisnesPodcastPage />
      </Suspense>
    )
  }

  if (path === '/entradas') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100svh',
              display: 'grid',
              placeItems: 'center',
              background: '#080212',
              color: '#e9d5ff',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              letterSpacing: '0.2em',
              fontSize: '0.8rem',
            }}
          >
            CARGANDO ENTRADAS...
          </div>
        }
      >
        <EntradasPage />
      </Suspense>
    )
  }

  if (path === '/patrocinio' || path === '/patrocinios') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100svh',
              display: 'grid',
              placeItems: 'center',
              background: '#080212',
              color: '#e9d5ff',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              letterSpacing: '0.2em',
              fontSize: '0.8rem',
            }}
          >
            CARGANDO PATROCINIOS...
          </div>
        }
      >
        <PatrocinioPage />
      </Suspense>
    )
  }

  if (path === '/stand' || path === '/stands') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100svh',
              display: 'grid',
              placeItems: 'center',
              background: '#080212',
              color: '#e9d5ff',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              letterSpacing: '0.2em',
              fontSize: '0.8rem',
            }}
          >
            CARGANDO STANDS...
          </div>
        }
      >
        <StandPage />
      </Suspense>
    )
  }

  return <App />
}
