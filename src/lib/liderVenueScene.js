import * as THREE from 'three'

/* ============================================================================
   Cinema-Grade PBR 3D Centro Comercial Líder + Liquid-Chrome eCOM 2027 Logo
   - Custom dark-studio HDR softbox PMREM environment (high-contrast reflections)
   - Tight-frustum PCFSoftShadowMap architectural raking sunlight + uplights
   - True 3D extruded metallic LÍDER marquee lettering casting real shadows
   - Paired Albedo + Bump + Roughness architectural textures (travertine, clay
     brick, fluted concrete, brushed metal, warm lit mall atrium interior)
   - Sleek dark mirror curtain-wall glass + precision gunmetal brise-soleil
   - Liquid-chrome & anodized-violet 3D eCOM 2027 with volumetric premiere glow
   - 100% transparent WebGL canvas (alpha: true, zero background box)
   ============================================================================ */

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2
}

function easeOutBack(t) {
  const c1 = 0.92
  const c3 = c1 + 1
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function seededNoise(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function configureTexture(tex, anisotropy, repeatX = 1, repeatY = 1, isColor = true) {
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = anisotropy
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- Custom Dark-Studio HDR Softbox Environment (PMREM) ---------- */
/* Replaces flat white RoomEnvironment with dramatic cinema softbox strips +
   obsidian dark cavities so chrome, glass, steel & anodized purple pop. */

function createCinemaStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color(0x04020b)

  const addLightPanel = (w, h, color, intensity, pos, target) => {
    const c = new THREE.Color(color).multiplyScalar(intensity)
    const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
    mesh.position.set(pos[0], pos[1], pos[2])
    mesh.lookAt(target[0], target[1], target[2])
    envScene.add(mesh)
  }

  // Main overhead-left horizontal studio strip (creates liquid chrome highlight band)
  addLightPanel(20, 3.8, 0xf8f6ff, 6.2, [-5, 10, 10], [0, 2, 0])
  // Wide front-upper softbox directly reflecting in vertical chrome eCOM 2027 faces
  addLightPanel(24, 5.2, 0xffffff, 4.8, [0, 4.2, 14], [0, 2.2, 0])
  // Vivid violet studio fill reflection band on front-left for electric purple 'e' gradient
  addLightPanel(12, 6.0, 0xc084fc, 4.2, [-8, 2.2, 13], [0, 2.5, 0])
  // Electric-violet right rim strip (carves vibrant purple reflections along edges & glass)
  addLightPanel(4.8, 16, 0xa855f7, 5.4, [13, 5, 4], [0, 2, 0])
  // Deep royal-indigo left cool rim strip
  addLightPanel(5, 14, 0x6366f1, 2.4, [-14, 5, -4], [0, 2, 0])
  // Subtle warm twilight street-level bounce reflecting into dark lower glass & chrome columns
  addLightPanel(16, 2.6, 0xffc88a, 1.9, [0, -6, 11], [0, 2, 0])
  // Soft violet zenith accent
  addLightPanel(10, 10, 0x7c2ae8, 2.2, [0, 16, -6], [0, 0, 0])

  const envRT = pmrem.fromScene(envScene, 0.035)
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) obj.material.dispose()
  })
  pmrem.dispose()
  return envRT
}

/* ---------- Paired Procedural Architectural PBR Texture Sets ---------- */

function createTravertinePBR(anisotropy) {
  const size = 1024
  const albedoCanvas = document.createElement('canvas')
  const bumpCanvas = document.createElement('canvas')
  const roughCanvas = document.createElement('canvas')
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size

  const aCtx = albedoCanvas.getContext('2d')
  const bCtx = bumpCanvas.getContext('2d')
  const rCtx = roughCanvas.getContext('2d')

  // Deep architectural shadow joints between honed limestone/travertine slabs
  aCtx.fillStyle = '#5e586e'
  aCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#121212'
  bCtx.fillRect(0, 0, size, size)
  rCtx.fillStyle = '#f0f0f0'
  rCtx.fillRect(0, 0, size, size)

  const cols = 8
  const rows = 14
  const cw = size / cols
  const ch = size / rows
  const seam = 3.6

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const n = seededNoise(c * 4.3, r * 6.9)
      const n2 = seededNoise(c * 11.1 + 3, r * 2.7)
      // Slightly warmer ivory-pearl limestone so highlights don't clip to chalky white
      const base = Math.round(218 + (n - 0.5) * 20)
      const x = c * cw + seam * 0.5
      const y = r * ch + seam * 0.5
      const w = cw - seam
      const h = ch - seam

      const pg = aCtx.createLinearGradient(x, y, x + w * 0.4, y + h)
      pg.addColorStop(0, `rgb(${base + 5}, ${base + 3}, ${base + 6})`)
      pg.addColorStop(0.65, `rgb(${base - 3}, ${base - 5}, ${base - 1})`)
      pg.addColorStop(1, `rgb(${base - 14}, ${base - 15}, ${base - 9})`)
      aCtx.fillStyle = pg
      aCtx.fillRect(x, y, w, h)

      // Subtle horizontal travertine mineral veining inside each stone slab
      for (let v = 0; v < 4; v += 1) {
        const vy = y + seededNoise(c * 19 + v, r * 23) * (h - 6) + 3
        aCtx.fillStyle =
          v % 2 === 0 ? 'rgba(118, 110, 134, 0.085)' : 'rgba(255, 252, 246, 0.14)'
        aCtx.fillRect(x + 2, vy, w - 4, 1.5 + (v % 2))
      }

      // Micro stone pores
      for (let s = 0; s < 16; s += 1) {
        const sx = x + seededNoise(c * 29 + s, r * 13) * (w - 4) + 2
        const sy = y + seededNoise(c * 17, r * 31 + s) * (h - 4) + 2
        aCtx.fillStyle = s % 3 === 0 ? 'rgba(92, 84, 108, 0.12)' : 'rgba(255,255,255,0.18)'
        aCtx.fillRect(sx, sy, 2 + (s % 4), 1.5)
      }

      // Micro chamfer highlight along top-left edge + subtle AO shadow on bottom-right edge
      aCtx.fillStyle = 'rgba(255, 255, 255, 0.34)'
      aCtx.fillRect(x, y, w, 1.5)
      aCtx.fillRect(x, y, 1.5, h)
      aCtx.fillStyle = 'rgba(38, 30, 56, 0.18)'
      aCtx.fillRect(x, y + h - 2.2, w, 2.2)

      // Raised slab bump with subtle mineral roughness
      const bv = Math.round(205 + (n - 0.5) * 32)
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`
      bCtx.fillRect(x, y, w, h)
      bCtx.strokeStyle = 'rgba(255,255,255,0.32)'
      bCtx.lineWidth = 1.4
      bCtx.strokeRect(x + 1, y + 1, w - 2, h - 2)

      // Honed stone roughness variation (each slab catches light slightly differently)
      const rv = Math.round(112 + (n2 - 0.5) * 44)
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`
      rCtx.fillRect(x, y, w, h)
    }
  }

  const map = configureTexture(new THREE.CanvasTexture(albedoCanvas), anisotropy, 0.34, 0.34, true)
  const bumpMap = configureTexture(new THREE.CanvasTexture(bumpCanvas), anisotropy, 0.34, 0.34, false)
  const roughnessMap = configureTexture(
    new THREE.CanvasTexture(roughCanvas),
    anisotropy,
    0.34,
    0.34,
    false,
  )

  // Marquee panel variant calibrated for BoxGeometry UV [0..1]
  const marqueeMap = configureTexture(
    new THREE.CanvasTexture(albedoCanvas),
    anisotropy,
    0.72,
    0.34,
    true,
  )
  const marqueeBump = configureTexture(
    new THREE.CanvasTexture(bumpCanvas),
    anisotropy,
    0.72,
    0.34,
    false,
  )
  const marqueeRough = configureTexture(
    new THREE.CanvasTexture(roughCanvas),
    anisotropy,
    0.72,
    0.34,
    false,
  )

  return { map, bumpMap, roughnessMap, marqueeMap, marqueeBump, marqueeRough }
}

function createClayBrickPBR(anisotropy) {
  const size = 1024
  const albedoCanvas = document.createElement('canvas')
  const bumpCanvas = document.createElement('canvas')
  const roughCanvas = document.createElement('canvas')
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size

  const aCtx = albedoCanvas.getContext('2d')
  const bCtx = bumpCanvas.getContext('2d')
  const rCtx = roughCanvas.getContext('2d')

  // Deep shadow mortar joints (no light stripes!)
  aCtx.fillStyle = '#241714'
  aCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#141414'
  bCtx.fillRect(0, 0, size, size)
  rCtx.fillStyle = '#f5f5f5'
  rCtx.fillRect(0, 0, size, size)

  const courses = 64
  const ch = size / courses
  const bricksPerRow = 14
  const bw = size / bricksPerRow

  for (let row = 0; row < courses; row += 1) {
    const y = row * ch
    // Subtle dark architectural shadow reveal every 12 courses (recessed, authentic to CC Líder)
    const isShadowGroove = row % 12 === 0
    const offset = row % 2 === 0 ? 0 : bw * 0.5

    if (isShadowGroove) {
      aCtx.fillStyle = '#33211b'
      aCtx.fillRect(0, y + 3, size, ch - 5)
      bCtx.fillStyle = '#3c3c3c'
      bCtx.fillRect(0, y + 3, size, ch - 5)
      rCtx.fillStyle = '#dcdcdc'
      rCtx.fillRect(0, y + 3, size, ch - 5)
      continue
    }

    for (let c = -1; c <= bricksPerRow; c += 1) {
      const n = seededNoise(c * 7.3 + row * 1.9, row * 4.1)
      const n2 = seededNoise(c * 13.7, row * 8.3)
      const x = c * bw + offset + 1.1
      // Authentic warm kiln-fired terracotta-umber palette matching CC Líder
      const rCol = Math.round(112 + (n - 0.5) * 32)
      const gCol = Math.round(74 + (n - 0.5) * 22)
      const bCol = Math.round(58 + (n - 0.5) * 18)

      const bg = aCtx.createLinearGradient(x, y, x, y + ch)
      bg.addColorStop(0, `rgb(${rCol + 10},${gCol + 7},${bCol + 5})`)
      bg.addColorStop(0.75, `rgb(${rCol},${gCol},${bCol})`)
      bg.addColorStop(1, `rgb(${Math.max(20, rCol - 18)},${Math.max(15, gCol - 14)},${Math.max(12, bCol - 10)})`)
      aCtx.fillStyle = bg
      aCtx.fillRect(x, y + 1.2, bw - 2.2, ch - 2.4)

      // Kiln clay grain texture inside each brick
      for (let g = 0; g < 3; g += 1) {
        const gx = x + seededNoise(c * 5 + g, row * 11) * (bw - 8)
        aCtx.fillStyle = g === 0 ? 'rgba(30,15,10,0.22)' : 'rgba(210,165,138,0.11)'
        aCtx.fillRect(gx, y + 3, 6, ch - 6)
      }

      const bv = Math.round(178 + (n - 0.5) * 56)
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`
      bCtx.fillRect(x, y + 1.2, bw - 2.2, ch - 2.4)

      const rv = Math.round(192 + (n2 - 0.5) * 38)
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`
      rCtx.fillRect(x, y + 1.2, bw - 2.2, ch - 2.4)
    }
  }

  // Calibrated for ExtrudeGeometry world UVs
  const map = configureTexture(new THREE.CanvasTexture(albedoCanvas), anisotropy, 0.38, 0.38, true)
  const bumpMap = configureTexture(new THREE.CanvasTexture(bumpCanvas), anisotropy, 0.38, 0.38, false)
  const roughnessMap = configureTexture(
    new THREE.CanvasTexture(roughCanvas),
    anisotropy,
    0.38,
    0.38,
    false,
  )

  // Calibrated for BoxGeometry UV [0..1] on leftWing so brick scale matches identically
  const wingMap = configureTexture(new THREE.CanvasTexture(albedoCanvas), anisotropy, 1.15, 1.35, true)
  const wingBump = configureTexture(
    new THREE.CanvasTexture(bumpCanvas),
    anisotropy,
    1.15,
    1.35,
    false,
  )
  const wingRough = configureTexture(
    new THREE.CanvasTexture(roughCanvas),
    anisotropy,
    1.15,
    1.35,
    false,
  )

  return { map, bumpMap, roughnessMap, wingMap, wingBump, wingRough }
}

function createFlutedConcretePBR(anisotropy) {
  const size = 512
  const albedoCanvas = document.createElement('canvas')
  const bumpCanvas = document.createElement('canvas')
  const roughCanvas = document.createElement('canvas')
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size

  const aCtx = albedoCanvas.getContext('2d')
  const bCtx = bumpCanvas.getContext('2d')
  const rCtx = roughCanvas.getContext('2d')

  // Authentic warm architectural taupe-concrete matching CC Líder's right wing
  aCtx.fillStyle = '#7c757d'
  aCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#505050'
  bCtx.fillRect(0, 0, size, size)
  rCtx.fillStyle = '#c8c8c8'
  rCtx.fillRect(0, 0, size, size)

  const flutes = 56
  const fw = size / flutes
  for (let i = 0; i < flutes; i += 1) {
    const x = i * fw
    const n = seededNoise(i * 3.1, 2.5)
    const shift = Math.round((n - 0.5) * 14)

    const g = aCtx.createLinearGradient(x, 0, x + fw, 0)
    g.addColorStop(0, `rgb(${78 + shift}, ${72 + shift}, ${78 + shift})`)
    g.addColorStop(0.35, `rgb(${136 + shift}, ${128 + shift}, ${134 + shift})`)
    g.addColorStop(0.68, `rgb(${114 + shift}, ${106 + shift}, ${112 + shift})`)
    g.addColorStop(1, `rgb(${64 + shift}, ${58 + shift}, ${64 + shift})`)
    aCtx.fillStyle = g
    aCtx.fillRect(x, 0, fw, size)

    const bg = bCtx.createLinearGradient(x, 0, x + fw, 0)
    bg.addColorStop(0, '#1e1e1e')
    bg.addColorStop(0.5, '#f0f0f0')
    bg.addColorStop(1, '#1e1e1e')
    bCtx.fillStyle = bg
    bCtx.fillRect(x, 0, fw, size)
  }

  // Horizontal precast panel expansion reveals
  for (const ry of [128, 256, 384]) {
    aCtx.fillStyle = '#332d35'
    aCtx.fillRect(0, ry, size, 4)
    bCtx.fillStyle = '#0c0c0c'
    bCtx.fillRect(0, ry, size, 4)
  }

  const map = configureTexture(new THREE.CanvasTexture(albedoCanvas), anisotropy, 1.8, 1.2, true)
  const bumpMap = configureTexture(new THREE.CanvasTexture(bumpCanvas), anisotropy, 1.8, 1.2, false)
  const roughnessMap = configureTexture(
    new THREE.CanvasTexture(roughCanvas),
    anisotropy,
    1.8,
    1.2,
    false,
  )
  return { map, bumpMap, roughnessMap }
}

function createBrushedMetalBump(anisotropy) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)

  for (let y = 0; y < size; y += 1) {
    const v = Math.round(112 + (seededNoise(y * 1.7, 9.2) - 0.5) * 46)
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(0, y, size, 1)
  }
  return configureTexture(new THREE.CanvasTexture(canvas), anisotropy, 2, 2, false)
}

function createMallInteriorTexture(anisotropy) {
  const w = 512
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  // Deep shadowy mall atrium interior with soft warm retail light bands
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#070a14')
  bg.addColorStop(0.5, '#101526')
  bg.addColorStop(1, '#1a1228')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // 4 warm architectural interior mall floors visible dimly through dark glass
  const floorYs = [90, 200, 315, 425]
  for (let i = 0; i < floorYs.length; i += 1) {
    const fy = floorYs[i]
    // Warm recessed soffit glow
    const glow = ctx.createLinearGradient(0, fy - 24, 0, fy + 44)
    glow.addColorStop(0, 'rgba(255, 214, 150, 0)')
    glow.addColorStop(0.45, i % 2 === 0 ? 'rgba(255, 212, 150, 0.34)' : 'rgba(196, 156, 255, 0.28)')
    glow.addColorStop(1, 'rgba(255, 214, 150, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(24, fy - 24, w - 48, 68)

    // Crisp recessed ceiling downlight pockets
    for (let lx = 64; lx < w - 50; lx += 82) {
      const spot = ctx.createRadialGradient(lx, fy, 1, lx, fy, 26)
      spot.addColorStop(0, 'rgba(255, 240, 210, 0.72)')
      spot.addColorStop(1, 'rgba(255, 210, 140, 0)')
      ctx.fillStyle = spot
      ctx.fillRect(lx - 28, fy - 18, 56, 36)
    }

    // Dark concrete mezzanine slab silhouette
    ctx.fillStyle = '#090b12'
    ctx.fillRect(0, fy + 26, w, 16)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

function createLobbyDepthTexture(anisotropy) {
  const w = 512
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  // Warm luxury twilight mall foyer interior seen behind glass sliding doors
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#090710')
  bg.addColorStop(0.35, '#191426')
  bg.addColorStop(0.75, '#2b2029')
  bg.addColorStop(1, '#120d18')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Warm recessed mall lobby ceiling spots
  for (const sx of [120, 256, 392]) {
    const g = ctx.createRadialGradient(sx, 110, 4, sx, 160, 120)
    g.addColorStop(0, 'rgba(255, 232, 196, 0.75)')
    g.addColorStop(0.45, 'rgba(255, 198, 138, 0.25)')
    g.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  // Polished lobby floor warm specular reflection
  const floorGlow = ctx.createLinearGradient(0, 340, 0, h)
  floorGlow.addColorStop(0, 'rgba(255, 215, 165, 0.16)')
  floorGlow.addColorStop(1, 'rgba(18, 12, 28, 0.88)')
  ctx.fillStyle = floorGlow
  ctx.fillRect(0, 340, w, h - 340)

  // Subtle violet eCOM welcome screen deep inside foyer
  const screenGlow = ctx.createRadialGradient(256, 265, 6, 256, 265, 92)
  screenGlow.addColorStop(0, 'rgba(168, 85, 247, 0.55)')
  screenGlow.addColorStop(1, 'rgba(168, 85, 247, 0)')
  ctx.fillStyle = screenGlow
  ctx.fillRect(140, 180, 232, 170)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

function createEventPosterTexture(anisotropy, variant = 0) {
  const w = 256
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  // Editorial dark luxury mall billboard poster for eCOM 2027
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, variant === 0 ? '#110724' : '#0b0918')
  bg.addColorStop(0.52, variant === 0 ? '#2b0f5e' : '#1f0d46')
  bg.addColorStop(1, '#080510')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Soft diagonal spotlight sweep across billboard
  const sweep = ctx.createRadialGradient(w * 0.5, h * 0.36, 12, w * 0.5, h * 0.36, 180)
  sweep.addColorStop(0, variant === 0 ? 'rgba(168, 85, 247, 0.65)' : 'rgba(192, 132, 252, 0.5)')
  sweep.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = sweep
  ctx.fillRect(0, 0, w, h)

  // Minimal editorial typography
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.font = '700 44px "Space Grotesk", sans-serif'
  ctx.fillText(variant === 0 ? 'eCOM' : '2027', w / 2, h * 0.44)

  ctx.fillStyle = 'rgba(233, 213, 255, 0.85)'
  ctx.font = '600 18px "Space Grotesk", sans-serif'
  ctx.fillText(variant === 0 ? 'SEPT 2027' : 'CARACAS', w / 2, h * 0.54)

  // Subtle architectural glass glare diagonal line
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(w * 0.65, 0)
  ctx.lineTo(0, h * 0.45)
  ctx.closePath()
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

function createVolumetricGlowTexture() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(216, 180, 254, 0.68)')
  g.addColorStop(0.26, 'rgba(139, 92, 246, 0.36)')
  g.addColorStop(0.6, 'rgba(109, 30, 232, 0.1)')
  g.addColorStop(1, 'rgba(109, 30, 232, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createBeamGradientTexture() {
  const w = 128
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  const vg = ctx.createLinearGradient(0, h, 0, 0)
  vg.addColorStop(0, 'rgba(192, 132, 252, 0.42)')
  vg.addColorStop(0.45, 'rgba(147, 51, 234, 0.16)')
  vg.addColorStop(1, 'rgba(147, 51, 234, 0)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, w, h)

  // Soft horizontal feathering so beam edges are completely seamless
  ctx.globalCompositeOperation = 'destination-in'
  const hg = ctx.createLinearGradient(0, 0, w, 0)
  hg.addColorStop(0, 'rgba(0,0,0,0)')
  hg.addColorStop(0.5, 'rgba(0,0,0,1)')
  hg.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = hg
  ctx.fillRect(0, 0, w, h)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- 3D Extruded Letterforms for eCOM 2027 & Architectural LÍDER ---------- */

function createShapeE() {
  const s = new THREE.Shape()
  s.moveTo(1.12, 0.0)
  s.lineTo(1.12, 0.21)
  s.lineTo(0.45, 0.21)
  s.lineTo(1.01, 0.59)
  s.quadraticCurveTo(1.12, 0.66, 1.12, 0.77)
  s.quadraticCurveTo(1.12, 1.0, 0.84, 1.0)
  s.lineTo(0.36, 1.0)
  s.quadraticCurveTo(0.0, 1.0, 0.0, 0.64)
  s.lineTo(0.0, 0.36)
  s.quadraticCurveTo(0.0, 0.0, 0.36, 0.0)
  s.closePath()

  const hole = new THREE.Path()
  hole.moveTo(0.84, 0.8)
  hole.lineTo(0.39, 0.8)
  hole.quadraticCurveTo(0.21, 0.8, 0.21, 0.62)
  hole.lineTo(0.21, 0.36)
  hole.lineTo(0.84, 0.8)
  hole.closePath()
  s.holes.push(hole)
  return s
}

function createShapeC() {
  const s = new THREE.Shape()
  s.moveTo(1.06, 0.0)
  s.lineTo(1.06, 0.21)
  s.lineTo(0.39, 0.21)
  s.quadraticCurveTo(0.21, 0.21, 0.21, 0.39)
  s.lineTo(0.21, 0.61)
  s.quadraticCurveTo(0.21, 0.79, 0.39, 0.79)
  s.lineTo(1.06, 0.79)
  s.lineTo(1.06, 1.0)
  s.lineTo(0.36, 1.0)
  s.quadraticCurveTo(0.0, 1.0, 0.0, 0.64)
  s.lineTo(0.0, 0.36)
  s.quadraticCurveTo(0.0, 0.0, 0.36, 0.0)
  s.closePath()
  return s
}

function createShapeO() {
  const s = new THREE.Shape()
  const w = 1.14
  const r = 0.34
  s.moveTo(r, 0)
  s.lineTo(w - r, 0)
  s.quadraticCurveTo(w, 0, w, r)
  s.lineTo(w, 1 - r)
  s.quadraticCurveTo(w, 1, w - r, 1)
  s.lineTo(r, 1)
  s.quadraticCurveTo(0, 1, 0, 1 - r)
  s.lineTo(0, r)
  s.quadraticCurveTo(0, 0, r, 0)
  s.closePath()

  const hole = new THREE.Path()
  const ix = 0.21
  const iy = 0.21
  const iw = w - ix * 2
  const ih = 1 - iy * 2
  const ir = 0.16
  hole.moveTo(ix + ir, iy)
  hole.quadraticCurveTo(ix, iy, ix, iy + ir)
  hole.lineTo(ix, iy + ih - ir)
  hole.quadraticCurveTo(ix, iy + ih, ix + ir, iy + ih)
  hole.lineTo(ix + iw - ir, iy + ih)
  hole.quadraticCurveTo(ix + iw, iy + ih, ix + iw, iy + ih - ir)
  hole.lineTo(ix + iw, iy + ir)
  hole.quadraticCurveTo(ix + iw, iy, ix + iw - ir, iy)
  hole.closePath()
  s.holes.push(hole)
  return s
}

function createShapeM() {
  const s = new THREE.Shape()
  s.moveTo(0.0, 0.0)
  s.lineTo(0.21, 0.0)
  s.lineTo(0.21, 0.79)
  s.lineTo(0.48, 0.79)
  s.quadraticCurveTo(0.585, 0.79, 0.585, 0.68)
  s.lineTo(0.585, 0.0)
  s.lineTo(0.795, 0.0)
  s.lineTo(0.795, 0.79)
  s.lineTo(1.04, 0.79)
  s.quadraticCurveTo(1.17, 0.79, 1.17, 0.66)
  s.lineTo(1.17, 0.0)
  s.lineTo(1.38, 0.0)
  s.lineTo(1.38, 0.66)
  s.quadraticCurveTo(1.38, 1.0, 1.04, 1.0)
  s.lineTo(0.24, 1.0)
  s.quadraticCurveTo(0.0, 1.0, 0.0, 0.76)
  s.closePath()
  return s
}

function createDigit2() {
  const s = new THREE.Shape()
  s.moveTo(0.0, 0.0)
  s.lineTo(0.68, 0.0)
  s.lineTo(0.68, 0.16)
  s.lineTo(0.24, 0.16)
  s.lineTo(0.57, 0.48)
  s.quadraticCurveTo(0.68, 0.59, 0.68, 0.74)
  s.quadraticCurveTo(0.68, 1.0, 0.35, 1.0)
  s.quadraticCurveTo(0.04, 1.0, 0.01, 0.72)
  s.lineTo(0.18, 0.72)
  s.quadraticCurveTo(0.2, 0.84, 0.35, 0.84)
  s.quadraticCurveTo(0.5, 0.84, 0.5, 0.72)
  s.quadraticCurveTo(0.5, 0.64, 0.41, 0.55)
  s.lineTo(0.0, 0.15)
  s.closePath()
  return s
}

function createDigit0() {
  const s = new THREE.Shape()
  const w = 0.68
  const r = 0.3
  s.moveTo(r, 0)
  s.lineTo(w - r, 0)
  s.quadraticCurveTo(w, 0, w, r)
  s.lineTo(w, 1 - r)
  s.quadraticCurveTo(w, 1, w - r, 1)
  s.lineTo(r, 1)
  s.quadraticCurveTo(0, 1, 0, 1 - r)
  s.lineTo(0, r)
  s.quadraticCurveTo(0, 0, r, 0)
  s.closePath()

  const hole = new THREE.Path()
  hole.moveTo(0.32, 0.16)
  hole.quadraticCurveTo(0.17, 0.16, 0.17, 0.31)
  hole.lineTo(0.17, 0.69)
  hole.quadraticCurveTo(0.17, 0.84, 0.32, 0.84)
  hole.lineTo(0.36, 0.84)
  hole.quadraticCurveTo(0.51, 0.84, 0.51, 0.69)
  hole.lineTo(0.51, 0.31)
  hole.quadraticCurveTo(0.51, 0.16, 0.36, 0.16)
  hole.closePath()
  s.holes.push(hole)
  return s
}

function createDigit7() {
  const s = new THREE.Shape()
  s.moveTo(0.02, 1.0)
  s.lineTo(0.68, 1.0)
  s.lineTo(0.68, 0.85)
  s.lineTo(0.32, 0.0)
  s.lineTo(0.13, 0.0)
  s.lineTo(0.48, 0.83)
  s.lineTo(0.02, 0.83)
  s.closePath()
  return s
}

/* ---------- Real 3D Extruded Architectural Sign Letters: L I D E r ---------- */

function createSignL() {
  const s = new THREE.Shape()
  s.moveTo(0.0, 0.0)
  s.lineTo(0.66, 0.0)
  s.lineTo(0.66, 0.19)
  s.lineTo(0.22, 0.19)
  s.lineTo(0.22, 1.0)
  s.lineTo(0.0, 1.0)
  s.closePath()
  return s
}

function createSignI() {
  const s = new THREE.Shape()
  s.moveTo(0.0, 0.0)
  s.lineTo(0.22, 0.0)
  s.lineTo(0.22, 0.82)
  s.lineTo(0.0, 0.82)
  s.closePath()
  return s
}

function createSignD() {
  const s = new THREE.Shape()
  s.moveTo(0.0, 0.0)
  s.lineTo(0.46, 0.0)
  s.quadraticCurveTo(0.84, 0.0, 0.84, 0.41)
  s.quadraticCurveTo(0.84, 0.82, 0.46, 0.82)
  s.lineTo(0.0, 0.82)
  s.closePath()

  const h = new THREE.Path()
  h.moveTo(0.22, 0.18)
  h.lineTo(0.22, 0.64)
  h.lineTo(0.44, 0.64)
  h.quadraticCurveTo(0.62, 0.64, 0.62, 0.41)
  h.quadraticCurveTo(0.62, 0.18, 0.44, 0.18)
  h.closePath()
  s.holes.push(h)
  return s
}

function createSignE() {
  const s = new THREE.Shape()
  s.moveTo(0.0, 0.0)
  s.lineTo(0.68, 0.0)
  s.lineTo(0.68, 0.17)
  s.lineTo(0.22, 0.17)
  s.lineTo(0.22, 0.34)
  s.lineTo(0.62, 0.34)
  s.lineTo(0.62, 0.5)
  s.lineTo(0.22, 0.5)
  s.lineTo(0.22, 0.65)
  s.lineTo(0.68, 0.65)
  s.lineTo(0.68, 0.82)
  s.lineTo(0.0, 0.82)
  s.closePath()
  return s
}

function createSignR() {
  // Iconic CC Líder rounded-top arch 'r'
  const s = new THREE.Shape()
  s.moveTo(0.0, 0.0)
  s.lineTo(0.22, 0.0)
  s.lineTo(0.22, 0.52)
  s.quadraticCurveTo(0.22, 0.64, 0.38, 0.64)
  s.lineTo(0.56, 0.64)
  s.lineTo(0.56, 0.82)
  s.lineTo(0.32, 0.82)
  s.quadraticCurveTo(0.0, 0.82, 0.0, 0.5)
  s.closePath()
  return s
}

function buildLiderSign3D(shadowEnable) {
  const group = new THREE.Group()

  // Deep metallic automotive-enamel navy-teal finish matching CC Líder sign
  const signFaceMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b4c7d,
    emissive: 0x03182e,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.62,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.5,
  })
  const signSideMat = new THREE.MeshStandardMaterial({
    color: 0x062945,
    roughness: 0.34,
    metalness: 0.78,
    envMapIntensity: 1.2,
  })

  const extrude = {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 18,
  }

  const glyphs = [
    { shape: createSignL(), w: 0.66 },
    { shape: createSignI(), w: 0.22 },
    { shape: createSignD(), w: 0.84 },
    { shape: createSignE(), w: 0.68 },
    { shape: createSignR(), w: 0.56 },
  ]
  const gap = 0.14
  const totalW = glyphs.reduce((acc, g) => acc + g.w, 0) + gap * (glyphs.length - 1)
  let x = -totalW / 2

  for (const g of glyphs) {
    const mesh = shadowEnable(
      new THREE.Mesh(new THREE.ExtrudeGeometry(g.shape, extrude), [signFaceMat, signSideMat]),
    )
    mesh.position.set(x, 0, 0)
    group.add(mesh)
    x += g.w + gap
  }

  // Signature tiny warm-amber square accent tucked on the shoulder of the 'E'/'r'
  const amberDot = shadowEnable(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.09),
      new THREE.MeshPhysicalMaterial({
        color: 0xe67e22,
        roughness: 0.28,
        metalness: 0.25,
        clearcoat: 0.75,
      }),
    ),
  )
  amberDot.position.set(totalW / 2 - 0.52, 0.75, 0.045)
  group.add(amberDot)

  group.scale.set(0.47, 0.47, 1)
  return group
}

/* ---------- Cinema Liquid-Chrome & Anodized-Violet 3D eCOM 2027 Logo ---------- */

function buildEcom2027Logo3D(glowTex, brushedBump) {
  const root = new THREE.Group()
  const wordGroup = new THREE.Group()
  const yearGroup = new THREE.Group()

  // Luminous anodized metallic electric-violet 'e' — reflects gleaming studio softbox bands!
  const purpleFrontMat = new THREE.MeshPhysicalMaterial({
    color: 0xa855f7,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.64,
    roughness: 0.14,
    metalness: 0.46,
    bumpMap: brushedBump,
    bumpScale: 0.0035,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.75,
  })
  const purpleSideMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b0d84,
    emissive: 0x1e074a,
    emissiveIntensity: 0.38,
    roughness: 0.22,
    metalness: 0.85,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    envMapIntensity: 2.0,
  })

  // Gleaming satin liquid-chrome pearl 'C O M' matching official eCOM brand metallic aesthetic
  const chromeFrontMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0xd8b4fe,
    emissiveIntensity: 0.24,
    roughness: 0.12,
    metalness: 0.34,
    bumpMap: brushedBump,
    bumpScale: 0.003,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.85,
  })
  const chromeSideMat = new THREE.MeshPhysicalMaterial({
    color: 0x45228a,
    emissive: 0x1a083d,
    emissiveIntensity: 0.32,
    roughness: 0.2,
    metalness: 0.88,
    clearcoat: 0.75,
    clearcoatRoughness: 0.12,
    envMapIntensity: 2.1,
  })

  const extrudeWord = {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.062,
    bevelSize: 0.036,
    bevelSegments: 8,
    curveSegments: 32,
  }

  const letters = [
    { shape: createShapeE(), width: 1.12, mats: [purpleFrontMat, purpleSideMat] },
    { shape: createShapeC(), width: 1.06, mats: [chromeFrontMat, chromeSideMat] },
    { shape: createShapeO(), width: 1.14, mats: [chromeFrontMat, chromeSideMat] },
    { shape: createShapeM(), width: 1.38, mats: [chromeFrontMat, chromeSideMat] },
  ]

  const gap = 0.14
  const totalWordWidth =
    letters.reduce((sum, l) => sum + l.width, 0) + gap * (letters.length - 1)
  let cursorX = -totalWordWidth / 2

  for (const item of letters) {
    const geom = new THREE.ExtrudeGeometry(item.shape, extrudeWord)
    const mesh = new THREE.Mesh(geom, item.mats)
    mesh.position.set(cursorX, 0, -0.22)
    wordGroup.add(mesh)
    cursorX += item.width + gap
  }

  const extrudeYear = {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.034,
    bevelSize: 0.02,
    bevelSegments: 6,
    curveSegments: 24,
  }

  const digits = [createDigit2(), createDigit0(), createDigit2(), createDigit7()]
  const digitScale = 0.46
  const digitStep = 0.6
  const totalYearWidth = (digits.length - 1) * digitStep + 0.68 * digitScale
  let dx = -totalYearWidth / 2

  for (const shape of digits) {
    const geom = new THREE.ExtrudeGeometry(shape, extrudeYear)
    const mesh = new THREE.Mesh(geom, [chromeFrontMat, chromeSideMat])
    mesh.scale.set(digitScale, digitScale, 1)
    mesh.position.set(dx, 0, -0.13)
    yearGroup.add(mesh)
    dx += digitStep
  }

  // Soft volumetric violet aura floating cleanly behind the extruded letters
  const auraMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xb066ff,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const auraSprite = new THREE.Sprite(auraMat)
  auraSprite.scale.set(8.2, 4.0, 1)
  auraSprite.position.set(0.08, 0.25, -0.9)

  wordGroup.scale.setScalar(1.14)
  yearGroup.position.set(0.05, -0.72, 0.06)

  root.add(auraSprite)
  root.add(wordGroup)
  root.add(yearGroup)

  return { root, wordGroup, yearGroup, auraMat }
}

/* ---------- High-Realism PBR Architectural Model of Centro Comercial Líder ---------- */

function buildLiderBuilding3D(anisotropy, brushedBump, beamTex) {
  const building = new THREE.Group()
  const textures = []

  const travertine = createTravertinePBR(anisotropy)
  const brick = createClayBrickPBR(anisotropy)
  const concrete = createFlutedConcretePBR(anisotropy)
  const interiorTex = createMallInteriorTexture(anisotropy)
  const lobbyTex = createLobbyDepthTexture(anisotropy)
  const posterTex0 = createEventPosterTexture(anisotropy, 0)
  const posterTex1 = createEventPosterTexture(anisotropy, 1)

  textures.push(
    travertine.map,
    travertine.bumpMap,
    travertine.roughnessMap,
    travertine.marqueeMap,
    travertine.marqueeBump,
    travertine.marqueeRough,
    brick.map,
    brick.bumpMap,
    brick.roughnessMap,
    brick.wingMap,
    brick.wingBump,
    brick.wingRough,
    concrete.map,
    concrete.bumpMap,
    concrete.roughnessMap,
    interiorTex,
    lobbyTex,
    posterTex0,
    posterTex1,
  )

  const whiteStoneMat = new THREE.MeshStandardMaterial({
    map: travertine.map,
    bumpMap: travertine.bumpMap,
    bumpScale: 0.042,
    roughnessMap: travertine.roughnessMap,
    roughness: 0.78,
    metalness: 0.05,
    envMapIntensity: 0.75,
  })

  const marqueeStoneMat = new THREE.MeshStandardMaterial({
    map: travertine.marqueeMap,
    bumpMap: travertine.marqueeBump,
    bumpScale: 0.032,
    roughnessMap: travertine.marqueeRough,
    roughness: 0.7,
    metalness: 0.07,
    envMapIntensity: 0.85,
  })

  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd8d2e2,
    roughness: 0.46,
    metalness: 0.16,
    envMapIntensity: 0.9,
  })

  const brickMat = new THREE.MeshStandardMaterial({
    map: brick.map,
    bumpMap: brick.bumpMap,
    bumpScale: 0.075,
    roughnessMap: brick.roughnessMap,
    roughness: 0.92,
    metalness: 0.06,
    envMapIntensity: 0.48,
  })

  const brickWingMat = new THREE.MeshStandardMaterial({
    map: brick.wingMap,
    bumpMap: brick.wingBump,
    bumpScale: 0.075,
    roughnessMap: brick.wingRough,
    roughness: 0.92,
    metalness: 0.06,
    envMapIntensity: 0.48,
  })

  // Deep architectural smoky mirror-teal curtain-wall glass (eliminates bright cyan cartoon look)
  const curtainGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x062030,
    emissive: 0x020b14,
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.58,
    transparent: true,
    opacity: 0.76,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.9,
  })

  // Brushed architectural stainless steel (twin entrance columns, atrium column, coping)
  const stainlessMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce2f0,
    roughness: 0.2,
    metalness: 0.94,
    bumpMap: brushedBump,
    bumpScale: 0.005,
    clearcoat: 0.4,
    envMapIntensity: 1.85,
  })

  // Dark anodized titanium-bronze steel (mullions, window reveals, space-frame truss)
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x161422,
    roughness: 0.34,
    metalness: 0.84,
    envMapIntensity: 1.25,
  })

  // Sleek anodized gunmetal-aluminum brise-soleil louvers
  const louverMat = new THREE.MeshStandardMaterial({
    color: 0x6c778c,
    roughness: 0.28,
    metalness: 0.84,
    envMapIntensity: 1.55,
  })

  const shadowEnable = (mesh, cast = true, receive = true) => {
    mesh.castShadow = cast
    mesh.receiveShadow = receive
    return mesh
  }

  // Subtle dark obsidian architectural plaza plinth grounding the facade & columns cleanly
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x100c1c,
    roughness: 0.48,
    metalness: 0.35,
    envMapIntensity: 0.95,
  })
  const plinth = shadowEnable(new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.14, 3.6), plinthMat), false, true)
  plinth.position.set(0.15, -0.07, -1.0)
  building.add(plinth)

  // 1. Main angled white travertine portal tower
  const facadeShape = new THREE.Shape()
  facadeShape.moveTo(-2.7, 0.0)
  facadeShape.lineTo(-2.35, 5.65)
  facadeShape.quadraticCurveTo(-0.35, 4.95, 1.55, 3.65)
  facadeShape.lineTo(1.55, 0.0)
  facadeShape.lineTo(0.85, 0.0)
  facadeShape.lineTo(0.85, 1.58)
  facadeShape.lineTo(-1.05, 1.58)
  facadeShape.lineTo(-1.05, 0.0)
  facadeShape.closePath()

  const atriumHole = new THREE.Path()
  atriumHole.moveTo(-1.05, 2.58)
  atriumHole.lineTo(-0.92, 4.72)
  atriumHole.quadraticCurveTo(0.2, 4.28, 1.25, 3.55)
  atriumHole.lineTo(1.25, 2.58)
  atriumHole.closePath()
  facadeShape.holes.push(atriumHole)

  const mainTower = shadowEnable(
    new THREE.Mesh(
      new THREE.ExtrudeGeometry(facadeShape, {
        depth: 1.72,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.02,
        bevelSegments: 3,
      }),
      [whiteStoneMat, whiteTrimMat],
    ),
  )
  mainTower.position.set(0, 0, -1.72)
  building.add(mainTower)

  // Crisp brushed stainless roof parapet coping catching grazing top studio light
  const copingCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-2.37, 5.68, 0.03),
    new THREE.Vector3(-0.35, 4.97, 0.03),
    new THREE.Vector3(1.57, 3.67, 0.03),
  )
  const copingMesh = shadowEnable(
    new THREE.Mesh(new THREE.TubeGeometry(copingCurve, 28, 0.044, 10, false), stainlessMat),
  )
  building.add(copingMesh)

  // Dark recessed aluminum perimeter reveal inside the atrium window cutout (adds heavy depth)
  const revealSideLeft = shadowEnable(
    new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.16, 0.65), darkSteelMat),
  )
  revealSideLeft.position.set(-1.0, 3.65, -0.32)
  revealSideLeft.rotation.z = -0.06
  building.add(revealSideLeft)

  const revealSideRight = shadowEnable(
    new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.65), darkSteelMat),
  )
  revealSideRight.position.set(1.24, 3.06, -0.32)
  building.add(revealSideRight)

  // 2. Solid interior occlusion backwall + realistic warm-lit multi-story mall interior behind glass
  const coreShape = new THREE.Shape()
  coreShape.moveTo(-2.25, 0.0)
  coreShape.lineTo(-2.05, 5.15)
  coreShape.quadraticCurveTo(-0.25, 4.5, 1.48, 3.42)
  coreShape.lineTo(1.48, 0.0)
  coreShape.closePath()
  const coreMesh = shadowEnable(
    new THREE.Mesh(
      new THREE.ExtrudeGeometry(coreShape, { depth: 0.45, bevelEnabled: false }),
      darkSteelMat,
    ),
    true,
    true,
  )
  coreMesh.position.set(0, 0, -2.02)
  building.add(coreMesh)

  // Realistic softly lit retail atrium interior wall contoured strictly inside the sloped roofline
  const interiorShape = new THREE.Shape()
  interiorShape.moveTo(-1.08, 2.54)
  interiorShape.lineTo(-0.95, 4.74)
  interiorShape.quadraticCurveTo(0.2, 4.29, 1.28, 3.56)
  interiorShape.lineTo(1.28, 2.54)
  interiorShape.closePath()
  const interiorGeom = new THREE.ShapeGeometry(interiorShape)
  // Normalize UVs [0..1] across the sloped shape so interiorTex maps cleanly
  const iPos = interiorGeom.attributes.position
  const iUv = interiorGeom.attributes.uv
  for (let idx = 0; idx < iPos.count; idx += 1) {
    iUv.setXY(
      idx,
      (iPos.getX(idx) + 1.08) / 2.36,
      (iPos.getY(idx) - 2.54) / 2.2,
    )
  }
  const interiorBackMat = new THREE.MeshBasicMaterial({
    map: interiorTex,
    color: 0xd8d0e8,
  })
  const interiorPlane = new THREE.Mesh(interiorGeom, interiorBackMat)
  interiorPlane.position.set(0, 0, -1.42)
  building.add(interiorPlane)

  // Recessed interior floor slab edges (depth parallax visible through glass)
  const floorSlabMat = new THREE.MeshStandardMaterial({
    color: 0x1b1628,
    roughness: 0.72,
    metalness: 0.2,
  })
  for (const fy of [2.92, 3.44, 3.96, 4.44]) {
    const span = Math.max(0.85, 2.24 - Math.max(0, fy - 3.5) * 1.45)
    const cx = -0.96 + span * 0.5
    const slab = new THREE.Mesh(new THREE.BoxGeometry(span, 0.08, 0.78), floorSlabMat)
    slab.position.set(cx, fy, -1.04)
    building.add(slab)
  }

  // Dark architectural vertical curtain-wall mullions strictly trimmed below sloping roofline
  const mullions = [
    { x: -0.64, topY: 4.5 },
    { x: -0.24, topY: 4.32 },
    { x: 0.5, topY: 3.9 },
    { x: 0.88, topY: 3.66 },
  ]
  for (const m of mullions) {
    const h = m.topY - 2.56
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.034, h, 0.08), darkSteelMat)
    mullion.position.set(m.x, 2.56 + h * 0.5, -0.62)
    building.add(mullion)
  }

  // 3. Reflective smoky mirror-glass curtain wall pane
  const glassShape = new THREE.Shape()
  glassShape.moveTo(-1.12, 2.52)
  glassShape.lineTo(-0.98, 4.8)
  glassShape.quadraticCurveTo(0.22, 4.34, 1.32, 3.58)
  glassShape.lineTo(1.32, 2.52)
  glassShape.closePath()
  const glassMesh = new THREE.Mesh(new THREE.ShapeGeometry(glassShape), curtainGlassMat)
  glassMesh.position.set(0, 0, -0.54)
  glassMesh.receiveShadow = true
  building.add(glassMesh)

  // 4. Precision razor-thin gunmetal brise-soleil blades casting crisp shadows onto glass
  const louverCount = 20
  for (let i = 0; i < louverCount; i += 1) {
    const t = i / (louverCount - 1)
    const y = 2.63 + t * 2.0
    const maxRight = Math.min(1.22, 1.22 - Math.max(0, y - 3.52) * 1.56)
    const leftEdge = -1.03 + t * 0.12
    const span = maxRight - leftEdge
    if (span > 0.34) {
      const blade = shadowEnable(
        new THREE.Mesh(new THREE.BoxGeometry(span, 0.022, 0.24), louverMat),
      )
      blade.position.set(leftEdge + span / 2, y, -0.38)
      blade.rotation.x = 0.22
      building.add(blade)
    }
  }

  // 5. Iconic central brushed-stainless vertical column + architectural tie-struts & dark collars
  const atriumColumn = shadowEnable(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.16, 32), stainlessMat),
  )
  atriumColumn.position.set(0.14, 3.54, -0.22)
  building.add(atriumColumn)

  for (const sy of [3.28, 3.92]) {
    const strut = shadowEnable(
      new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.075, 0.13), whiteStoneMat),
    )
    strut.position.set(-0.45, sy, -0.25)
    building.add(strut)

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.065, 28), darkSteelMat)
    collar.position.set(0.14, sy, -0.22)
    building.add(collar)
  }

  // 6. Cantilevered travertine-clad marquee + REAL 3D EXTRUDED METALLIC "LÍDER" LETTERS!
  const marqueeBox = shadowEnable(
    new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.06, 0.64), [
      whiteTrimMat,
      whiteTrimMat,
      whiteTrimMat,
      darkSteelMat,
      marqueeStoneMat,
      whiteTrimMat,
    ]),
  )
  marqueeBox.position.set(-0.08, 2.08, 0.22)
  building.add(marqueeBox)

  // Brushed stainless fascia coping rail along top & dark drip edge along bottom of marquee
  const marqueeTopTrim = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.042, 0.68), stainlessMat)
  marqueeTopTrim.position.set(-0.08, 2.62, 0.22)
  building.add(marqueeTopTrim)

  const marqueeBottomTrim = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.035, 0.66), darkSteelMat)
  marqueeBottomTrim.position.set(-0.08, 1.54, 0.22)
  building.add(marqueeBottomTrim)

  // Real 3D extruded metallic LÍDER lettering mounted on standoffs (casts crisp shadows!)
  const liderSign3D = buildLiderSign3D(shadowEnable)
  liderSign3D.position.set(-0.06, 1.73, 0.56)
  building.add(liderSign3D)

  // Architectural enameled 3D colorful diamonds above LÍDER (refined realistic saturation)
  const marqueeDiamonds = [
    { x: -0.25, y: 2.34, z: 0.57, rot: -0.34, color: 0x1ea355 },
    { x: -0.12, y: 2.41, z: 0.6, rot: -0.28, color: 0xe69f24 },
    { x: 0.03, y: 2.39, z: 0.57, rot: -0.22, color: 0xd9434e },
  ]
  for (const d of marqueeDiamonds) {
    const dm = shadowEnable(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.145, 0.205, 0.065),
        new THREE.MeshPhysicalMaterial({
          color: d.color,
          roughness: 0.26,
          metalness: 0.24,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
          envMapIntensity: 1.3,
        }),
      ),
    )
    dm.position.set(d.x, d.y, d.z)
    dm.rotation.z = d.rot
    building.add(dm)
  }

  // Recessed warm architectural LED downlights tucked underneath marquee soffit
  const downlightMat = new THREE.MeshBasicMaterial({ color: 0xffebcc })
  for (const dlx of [-0.66, -0.28, 0.12, 0.5]) {
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.015, 16), downlightMat)
    puck.position.set(dlx, 1.545, 0.04)
    building.add(puck)
  }

  // Deep realistic recessed entrance foyer + warm interior lobby + glass sliding doors
  const lobbyBack = new THREE.Mesh(
    new THREE.PlaneGeometry(1.94, 1.62),
    new THREE.MeshBasicMaterial({ map: lobbyTex }),
  )
  lobbyBack.position.set(-0.1, 0.8, -1.25)
  building.add(lobbyBack)

  // Recessed dark foyer ceiling soffit & side reveals
  const foyerCeiling = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 1.32), darkSteelMat)
  foyerCeiling.position.set(-0.1, 1.56, -0.62)
  building.add(foyerCeiling)

  // Reflective smoky glass entrance sliding doors with stainless frames & push-bars
  const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.06, 0.04), curtainGlassMat)
  lobbyGlass.position.set(-0.1, 0.53, -0.96)
  building.add(lobbyGlass)

  const doorTransom = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.045, 0.08), stainlessMat)
  doorTransom.position.set(-0.1, 1.08, -0.95)
  building.add(doorTransom)

  for (const dx of [-0.91, -0.5, -0.1, 0.3, 0.71]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.08, 0.07), stainlessMat)
    frame.position.set(dx, 0.54, -0.94)
    building.add(frame)
  }

  // Twin brushed-stainless cylindrical entrance columns with dark architectural base collars
  for (const px of [-0.46, 0.34]) {
    const pillar = shadowEnable(
      new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 1.58, 32), stainlessMat),
    )
    pillar.position.set(px, 0.79, -0.06)
    building.add(pillar)

    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.12, 28), darkSteelMat)
    baseRing.position.set(px, 0.06, -0.06)
    building.add(baseRing)

    const topCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.07, 28),
      darkSteelMat,
    )
    topCollar.position.set(px, 1.52, -0.06)
    building.add(topCollar)
  }

  // 7. Upper-left 3D Architectural Pylon Emblem casting sharp raking shadows onto stone peak
  const pylonGroup = new THREE.Group()
  pylonGroup.position.set(-1.82, 4.78, 0.09)

  const pylonBar = shadowEnable(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.165, 0.74, 0.15),
      new THREE.MeshPhysicalMaterial({
        color: 0x26526d,
        roughness: 0.28,
        metalness: 0.6,
        clearcoat: 0.65,
        envMapIntensity: 1.4,
      }),
    ),
  )
  pylonBar.position.set(-0.04, -0.26, 0.04)
  pylonBar.rotation.z = -0.06
  pylonGroup.add(pylonBar)

  const pylonDiamonds = [
    { x: -0.04, y: 0.22, z: 0.08, rot: -0.34, color: 0x1ea355 },
    { x: 0.12, y: 0.33, z: 0.115, rot: -0.28, color: 0xe69f24 },
    { x: 0.32, y: 0.31, z: 0.085, rot: -0.22, color: 0xd9434e },
  ]
  for (const d of pylonDiamonds) {
    const dm = shadowEnable(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.3, 0.1),
        new THREE.MeshPhysicalMaterial({
          color: d.color,
          roughness: 0.26,
          metalness: 0.24,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
          envMapIntensity: 1.35,
        }),
      ),
    )
    dm.position.set(d.x, d.y, d.z)
    dm.rotation.z = d.rot
    pylonGroup.add(dm)
  }
  building.add(pylonGroup)

  // 8. Right angled warm terracotta clay-brick tower (no bright white stripes!)
  const brickShape = new THREE.Shape()
  brickShape.moveTo(0.0, 0.0)
  brickShape.lineTo(0.0, 3.64)
  brickShape.lineTo(1.84, 4.24)
  brickShape.lineTo(1.84, 0.0)
  brickShape.closePath()

  const brickTower = shadowEnable(
    new THREE.Mesh(
      new THREE.ExtrudeGeometry(brickShape, {
        depth: 1.45,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.016,
        bevelSegments: 2,
      }),
      [brickMat, brickMat],
    ),
  )
  brickTower.position.set(1.2, 0.0, -1.78)
  brickTower.rotation.y = -0.14
  building.add(brickTower)

  // Dark bronze parapet cap along top of terracotta tower
  const brickCap = shadowEnable(new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.065, 1.52), darkSteelMat))
  brickCap.position.set(2.1, 3.96, -0.94)
  brickCap.rotation.set(0, -0.14, 0.31)
  building.add(brickCap)

  // Architectural white vertical corner pilaster separating brick tower & right wing
  const brickEdgeTrim = shadowEnable(
    new THREE.Mesh(new THREE.BoxGeometry(0.065, 4.22, 0.11), whiteTrimMat),
  )
  brickEdgeTrim.position.set(3.0, 2.11, -0.58)
  building.add(brickEdgeTrim)

  // 9. Realistic wide right architectural fluted precast concrete wing + greenery + curved tensile sails
  const rightWingMat = new THREE.MeshStandardMaterial({
    map: concrete.map,
    bumpMap: concrete.bumpMap,
    bumpScale: 0.055,
    roughnessMap: concrete.roughnessMap,
    roughness: 0.84,
    metalness: 0.08,
    envMapIntensity: 0.65,
  })
  const rightWing = shadowEnable(new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.86, 1.28), rightWingMat))
  rightWing.position.set(3.86, 1.43, -1.68)
  rightWing.rotation.y = -0.22
  building.add(rightWing)

  const rightCornice = shadowEnable(new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.09, 1.34), darkSteelMat))
  rightCornice.position.set(3.86, 2.9, -1.68)
  rightCornice.rotation.y = -0.22
  building.add(rightCornice)

  // Subtle architectural rooftop terrace greenery strip (iconic detail from real CC Líder!)
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x264223,
    roughness: 0.9,
    metalness: 0.02,
    envMapIntensity: 0.35,
  })
  for (let f = 0; f < 9; f += 1) {
    const r = 0.16 + seededNoise(f * 3.7, 1.2) * 0.1
    const bush = shadowEnable(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), foliageMat))
    bush.scale.set(1.3, 0.72, 1.1)
    bush.position.set(3.04 + f * 0.21, 2.98 + (f % 2) * 0.04, -1.16 - f * 0.048)
    building.add(bush)
  }

  // Twin backlit eCOM 2027 architectural mall billboard lightboxes mounted flush in local frame groups
  const posterMats = [posterTex0, posterTex1].map(
    (tex) =>
      new THREE.MeshPhysicalMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.56,
        roughness: 0.14,
        metalness: 0.1,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.35,
      }),
  )
  for (let i = 0; i < 2; i += 1) {
    const lightboxGroup = new THREE.Group()
    lightboxGroup.position.set(3.54 + i * 0.82, 1.72, -0.94 - i * 0.18)
    lightboxGroup.rotation.y = -0.22

    const frame = shadowEnable(new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.18, 0.065), darkSteelMat))
    lightboxGroup.add(frame)

    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.1), posterMats[i])
    poster.position.set(0, 0, 0.036)
    lightboxGroup.add(poster)

    building.add(lightboxGroup)
  }

  // Graceful curved white tensile fabric sail canopies along right wing ground level (matching CC Líder!)
  const sailMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e2ef,
    roughness: 0.52,
    metalness: 0.06,
    clearcoat: 0.25,
    side: THREE.DoubleSide,
    envMapIntensity: 0.85,
  })
  for (let s = 0; s < 2; s += 1) {
    const sailShape = new THREE.Shape()
    sailShape.moveTo(-0.46, 0.0)
    sailShape.quadraticCurveTo(0.0, 0.24, 0.46, 0.0)
    sailShape.lineTo(0.36, -0.05)
    sailShape.quadraticCurveTo(0.0, 0.15, -0.36, -0.05)
    sailShape.closePath()
    const sail = shadowEnable(
      new THREE.Mesh(
        new THREE.ExtrudeGeometry(sailShape, { depth: 0.56, bevelEnabled: false }),
        sailMat,
      ),
    )
    sail.position.set(3.4 + s * 0.86, 0.64, -1.16 - s * 0.19)
    sail.rotation.set(0.22, -0.22, 0.04)
    building.add(sail)
  }

  // 10. Sculpted sweeping left curved overhang roof + fine dark-titanium space-frame truss!
  const canopyGroup = new THREE.Group()
  canopyGroup.position.set(-3.16, 3.38, -1.04)
  canopyGroup.rotation.set(0.06, 0.18, 0.14)

  const roofCurveShape = new THREE.Shape()
  roofCurveShape.moveTo(-1.38, 0.02)
  roofCurveShape.quadraticCurveTo(-0.18, 0.56, 1.06, 0.26)
  roofCurveShape.lineTo(1.06, 0.12)
  roofCurveShape.quadraticCurveTo(-0.18, 0.4, -1.38, -0.09)
  roofCurveShape.closePath()
  const canopyRoof = shadowEnable(
    new THREE.Mesh(
      new THREE.ExtrudeGeometry(roofCurveShape, {
        depth: 1.66,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.012,
        bevelSegments: 2,
      }),
      [whiteTrimMat, whiteTrimMat],
    ),
  )
  canopyRoof.position.set(0, 0, -0.83)
  canopyGroup.add(canopyRoof)

  // Delicate dark-titanium multi-bay space-frame lattice tucked cleanly underneath curved soffit
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x3b384a,
    roughness: 0.34,
    metalness: 0.86,
    envMapIntensity: 1.4,
  })
  const arcY = (x) => {
    const u = clamp01((x + 1.38) / 2.44)
    // Match lower curve of canopyRoof cleanly so zero truss sticks above roof
    return (1 - u) * (1 - u) * -0.09 + 2 * (1 - u) * u * 0.4 + u * u * 0.12
  }

  const bayCount = 10
  for (const tz of [0.58, 0.16, -0.26]) {
    for (let i = 0; i < bayCount; i += 1) {
      const x0 = -1.18 + (i / bayCount) * 2.08
      const x1 = -1.18 + ((i + 1) / bayCount) * 2.08
      const xm = (x0 + x1) * 0.5
      const topY0 = arcY(x0) - 0.04
      const topY1 = arcY(x1) - 0.04
      const botY = arcY(xm) - 0.36

      const pTop0 = new THREE.Vector3(x0, topY0, tz)
      const pTop1 = new THREE.Vector3(x1, topY1, tz)
      const pBot = new THREE.Vector3(xm, botY, tz)

      for (const [a, b] of [
        [pTop0, pBot],
        [pBot, pTop1],
      ]) {
        const dir = new THREE.Vector3().subVectors(b, a)
        const len = dir.length()
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, len, 6), trussMat)
        rod.position.copy(a).add(b).multiplyScalar(0.5)
        rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
        canopyGroup.add(rod)
      }
    }
    // Lower curved steel chord rail
    const lowerCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.14, arcY(-1.14) - 0.35, tz),
      new THREE.Vector3(-0.14, arcY(-0.14) - 0.36, tz),
      new THREE.Vector3(0.86, arcY(0.86) - 0.35, tz),
    )
    canopyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lowerCurve, 18, 0.014, 6, false), trussMat))
  }

  // Left terracotta clay-brick wing matching right tower brick scale identically
  const leftWing = shadowEnable(new THREE.Mesh(new THREE.BoxGeometry(1.86, 2.98, 1.38), brickWingMat))
  leftWing.position.set(-3.26, 1.49, -1.48)
  leftWing.rotation.y = 0.18
  building.add(leftWing)
  building.add(canopyGroup)

  // 11. Subtle volumetric premiere light beams rising softly behind CC Líder's roofline
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: 0xc084fc,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })
  const beamLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.4), beamMat)
  beamLeft.position.set(-1.35, 6.2, -2.55)
  beamLeft.rotation.z = 0.24
  building.add(beamLeft)

  const beamRight = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.4), beamMat)
  beamRight.position.set(1.65, 5.9, -2.55)
  beamRight.rotation.z = -0.22
  building.add(beamRight)

  return { building, textures, beamMat }
}

/* ---------- Floating Atmospheric Bokeh Particles ---------- */

function buildAmbientParticles(glowTex) {
  const count = 34
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 8.4
    positions[i * 3 + 1] = 1.6 + Math.random() * 6.0
    positions[i * 3 + 2] = -2.2 + Math.random() * 2.2
    seeds[i] = Math.random() * Math.PI * 2
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const mat = new THREE.PointsMaterial({
    map: glowTex,
    color: 0xe9d5ff,
    size: 0.12,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  const points = new THREE.Points(geom, mat)
  return { points, geom, mat, seeds }
}

/* ---------- Main Cinema PBR Scene Controller ---------- */

export function createLiderVenueScene(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()

  // Custom high-contrast dark studio softbox HDR reflection environment
  const envRT = createCinemaStudioEnv(renderer)
  scene.environment = envRT.texture
  if ('environmentIntensity' in scene) {
    scene.environmentIntensity = 0.85
  }

  const camera = new THREE.PerspectiveCamera(35, 16 / 10, 0.1, 60)

  // Low ambient hemisphere so shadow sides hold rich architectural twilight depth
  const hemi = new THREE.HemisphereLight(0xbbaef0, 0x0e0420, 0.18)
  scene.add(hemi)

  // Sharp raking architectural sunlight from high-left-front with tight high-density shadow frustum
  const isCompactViewport = window.innerWidth < 640
  const shadowSize = isCompactViewport ? 1024 : 2048
  const keyLight = new THREE.DirectionalLight(0xfff0df, 2.75)
  keyLight.position.set(-12.5, 10.6, 5.2)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(shadowSize, shadowSize)
  keyLight.shadow.camera.near = 4
  keyLight.shadow.camera.far = 28
  keyLight.shadow.camera.left = -5.4
  keyLight.shadow.camera.right = 5.6
  keyLight.shadow.camera.top = 7.2
  keyLight.shadow.camera.bottom = -1.2
  keyLight.shadow.bias = -0.0004
  keyLight.shadow.normalBias = 0.022
  scene.add(keyLight)

  // Subtle cool indigo nocturnal sky bounce from rear-left
  const coolFill = new THREE.DirectionalLight(0x6366f1, 0.36)
  coolFill.position.set(-9.0, 4.5, -6.0)
  scene.add(coolFill)

  // Sculpting electric-violet rim light carving the right facade silhouette & 3D letter bevels
  const violetRim = new THREE.DirectionalLight(0xa855f7, 2.35)
  violetRim.position.set(9.2, 6.8, 2.2)
  scene.add(violetRim)

  // Warm architectural facade grazing uplight positioned at the grand portico entrance
  const porticoWarmLight = new THREE.PointLight(0xffd2a0, 2.4, 5.2, 1.9)
  porticoWarmLight.position.set(-0.08, 1.32, 0.32)
  scene.add(porticoWarmLight)

  // Subtle violet architectural uplight grazing the lower-left travertine face
  const facadeVioletGraze = new THREE.PointLight(0x8b5cf6, 2.8, 7.5, 1.8)
  facadeVioletGraze.position.set(-1.9, 1.1, 1.35)
  scene.add(facadeVioletGraze)

  // Roofline backlighting glow that blooms as eCOM 2027 rises above CC Líder
  const roofBacklight = new THREE.PointLight(0xc084fc, 4.4, 11, 1.5)
  roofBacklight.position.set(0.25, 5.1, -1.7)
  scene.add(roofBacklight)

  // Animated cinema specular key sweeping cleanly across the 3D chrome eCOM 2027 bevels
  const logoGlint = new THREE.PointLight(0xffffff, 6.2, 12, 1.5)
  logoGlint.position.set(-2.5, 6.8, 2.8)
  scene.add(logoGlint)

  // Master stage group
  const stageGroup = new THREE.Group()
  stageGroup.position.set(-0.18, -2.52, 0)
  stageGroup.rotation.y = 0.25
  scene.add(stageGroup)

  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const glowTex = createVolumetricGlowTexture()
  const beamTex = createBeamGradientTexture()
  const brushedBump = createBrushedMetalBump(anisotropy)

  const { building, textures, beamMat } = buildLiderBuilding3D(anisotropy, brushedBump, beamTex)
  textures.push(glowTex, beamTex, brushedBump)
  stageGroup.add(building)

  const logo3D = buildEcom2027Logo3D(glowTex, brushedBump)
  logo3D.root.position.set(0.42, 2.75, -1.42)
  logo3D.root.rotation.y = -0.23
  stageGroup.add(logo3D.root)

  const particles = buildAmbientParticles(glowTex)
  stageGroup.add(particles.points)

  // Animation choreography: low-angle entrance reveal -> upward tilt -> eCOM 2027 chrome ascent
  // Final hero pose keeps BOTH full LÍDER facade & soaring 3D eCOM 2027 cleanly framed!
  const LOOP_DURATION = 12.6
  let elapsed = reducedMotion ? 6.4 : 0
  let lastNow = performance.now()
  let rafId = null
  let isPaused = false
  let isVisible = true
  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 }

  const camStartPos = new THREE.Vector3(-0.35, 0.38, 10.15)
  const camEndPos = new THREE.Vector3(-0.46, 1.82, 10.45)
  const lookStart = new THREE.Vector3(0.08, 0.68, -0.5)
  const lookEnd = new THREE.Vector3(0.16, 1.88, -0.75)
  const tmpLook = new THREE.Vector3()

  function resize() {
    const parent = canvas.parentElement
    if (!parent) return
    const width = Math.max(1, parent.clientWidth)
    const height = Math.max(1, parent.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = width < 520 ? 39 : 34
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }

  function applyPose(tSec) {
    const camProgress = easeInOutCubic(clamp01(tSec / 3.2))
    const wordRise = easeOutBack(clamp01((tSec - 2.0) / 3.0))
    const yearRise = easeOutCubic(clamp01((tSec - 2.9) / 2.4))
    const resetFade = tSec > 11.1 ? easeInOutCubic(clamp01((tSec - 11.1) / 1.45)) : 0

    const activeWord = wordRise * (1 - resetFade)
    const activeYear = yearRise * (1 - resetFade)
    const activeCam = camProgress * (1 - resetFade * 0.92)
    const hoverWave = Math.sin(tSec * 1.45) * 0.08 * clamp01((tSec - 4.4) / 1.4) * (1 - resetFade)

    logo3D.root.position.y = 2.65 + activeWord * 4.06 + hoverWave
    logo3D.root.position.z = -1.52 + activeWord * 0.56
    logo3D.wordGroup.scale.setScalar(0.94 + activeWord * 0.2)
    logo3D.wordGroup.rotation.y = Math.sin(tSec * 0.8) * 0.05 * (1 - resetFade)
    logo3D.wordGroup.rotation.x = 0.06 + (1 - activeWord) * 0.14

    logo3D.yearGroup.position.y = -1.2 + activeYear * 0.52
    logo3D.yearGroup.scale.setScalar(0.78 + activeYear * 0.24)
    logo3D.yearGroup.visible = activeYear > 0.03

    // Volumetric violet halo & premiere searchlight cones bloom softly as eCOM 2027 clears the peak
    const glowFactor = clamp01(activeWord)
    logo3D.auraMat.opacity = glowFactor * (0.42 + Math.sin(tSec * 1.8) * 0.06)
    beamMat.opacity = glowFactor * (0.14 + Math.sin(tSec * 1.2) * 0.025)
    roofBacklight.intensity = 1.6 + glowFactor * 4.4

    pointer.x += (pointer.targetX - pointer.x) * 0.07
    pointer.y += (pointer.targetY - pointer.y) * 0.07

    stageGroup.rotation.y = 0.25 + pointer.x * 0.14 + Math.sin(tSec * 0.45) * 0.028
    stageGroup.rotation.x = pointer.y * 0.055

    camera.position.lerpVectors(camStartPos, camEndPos, activeCam)
    camera.position.x += pointer.x * 0.32
    camera.position.y += pointer.y * 0.2

    tmpLook.lerpVectors(lookStart, lookEnd, activeCam)
    camera.lookAt(tmpLook)

    // Sweep gleaming studio specular highlight across 3D chrome bevels
    const sweep = Math.sin(tSec * 1.2)
    logoGlint.position.set(sweep * 3.6, 6.7 + hoverWave, 2.8)
    logoGlint.intensity = 3.2 + glowFactor * 4.2

    const posAttr = particles.geom.getAttribute('position')
    for (let i = 0; i < posAttr.count; i += 1) {
      let py = posAttr.getY(i) + 0.004
      if (py > 7.8) py = 1.6
      posAttr.setY(i, py)
      posAttr.setX(i, posAttr.getX(i) + Math.sin(tSec + particles.seeds[i]) * 0.001)
    }
    posAttr.needsUpdate = true
  }

  function renderFrame(now) {
    rafId = null
    if (isPaused || !isVisible) return

    const dt = Math.min(0.05, (now - lastNow) / 1000)
    lastNow = now

    if (!reducedMotion) {
      elapsed = (elapsed + dt) % LOOP_DURATION
    }

    applyPose(elapsed)
    renderer.render(scene, camera)

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame)
    }
  }

  function start() {
    if (rafId != null) return
    lastNow = performance.now()
    if (reducedMotion) {
      applyPose(6.4)
      renderer.render(scene, camera)
      return
    }
    rafId = window.requestAnimationFrame(renderFrame)
  }

  function stop() {
    if (rafId != null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  function setPointer(nx, ny) {
    pointer.targetX = Math.max(-1, Math.min(1, nx))
    pointer.targetY = Math.max(-1, Math.min(1, ny))
  }

  function setVisible(visible) {
    isVisible = visible
    if (visible && !isPaused) {
      start()
    } else {
      stop()
    }
  }

  function replay() {
    elapsed = 0
    lastNow = performance.now()
    if (reducedMotion) {
      applyPose(6.4)
      renderer.render(scene, camera)
      return
    }
    isPaused = false
    start()
  }

  function dispose() {
    stop()
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose())
        } else {
          obj.material.dispose()
        }
      }
    })
    textures.forEach((t) => t.dispose())
    envRT.dispose()
    renderer.dispose()
  }

  applyPose(elapsed)
  resize()
  if (!reducedMotion) start()

  return { resize, setPointer, setVisible, replay, dispose }
}
