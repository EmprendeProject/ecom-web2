import * as THREE from 'three'

/* ============================================================================
   Procedurally sculpted 3D Centro Comercial Líder + rising 3D eCOM 2027 logo
   Inspired by ECOM-2027.mp4, rendered on a 100% transparent WebGL canvas.
   ============================================================================ */

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2
}

function easeOutBack(t) {
  const c1 = 1.15
  const c3 = c1 + 1
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

/* ---------- Procedural Architectural Textures ---------- */

function createWhiteTileTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#edeaf6'
  ctx.fillRect(0, 0, 512, 512)

  // Subtle architectural stone tile grid matching CC Líder white portal facade
  const cols = 8
  const rows = 12
  const cw = 512 / cols
  const ch = 512 / rows
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const shade = 236 + (((r * 7 + c * 13) % 9) - 4) * 2
      ctx.fillStyle = `rgb(${shade}, ${shade - 2}, ${Math.min(255, shade + 6)})`
      ctx.fillRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2)
    }
  }

  ctx.strokeStyle = 'rgba(72, 56, 118, 0.22)'
  ctx.lineWidth = 1.5
  for (let c = 0; c <= cols; c += 1) {
    ctx.beginPath()
    ctx.moveTo(c * cw, 0)
    ctx.lineTo(c * cw, 512)
    ctx.stroke()
  }
  for (let r = 0; r <= rows; r += 1) {
    ctx.beginPath()
    ctx.moveTo(0, r * ch)
    ctx.lineTo(512, r * ch)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(0.42, 0.42)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createBrickTowerTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 512, 512)
  grad.addColorStop(0, '#7c5644')
  grad.addColorStop(0.55, '#624034')
  grad.addColorStop(1, '#432a28')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)

  // Signature horizontal fluted stone/brick bands from CC Líder's right tower
  const bands = 42
  const bh = 512 / bands
  for (let i = 0; i < bands; i += 1) {
    const y = i * bh
    ctx.fillStyle = i % 6 === 0 ? 'rgba(255, 236, 220, 0.32)' : 'rgba(255, 224, 200, 0.1)'
    ctx.fillRect(0, y, 512, i % 6 === 0 ? 2.8 : 1.3)
    ctx.fillStyle = 'rgba(18, 6, 22, 0.32)'
    ctx.fillRect(0, y + bh - 2, 512, 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(0.48, 0.48)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createConcreteWingTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#5f5675'
  ctx.fillRect(0, 0, 256, 256)

  // Fine vertical ribbed architectural concrete cladding
  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(12, 4, 28, 0.22)'
    ctx.fillRect(x, 0, 3, 256)
  }
  // Subtle horizontal expansion seams
  ctx.fillStyle = 'rgba(16, 6, 36, 0.28)'
  ctx.fillRect(0, 84, 256, 3)
  ctx.fillRect(0, 170, 256, 3)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1.8, 1.5)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGlassAtriumTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 512, 512)
  grad.addColorStop(0, '#104e68')
  grad.addColorStop(0.42, '#0a3952')
  grad.addColorStop(0.76, '#1c1b4d')
  grad.addColorStop(1, '#12082a')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)

  // Diagonal glass reflection streaks
  ctx.save()
  ctx.globalAlpha = 0.22
  ctx.fillStyle = '#7dd3fc'
  ctx.beginPath()
  ctx.moveTo(40, 0)
  ctx.lineTo(170, 0)
  ctx.lineTo(60, 512)
  ctx.lineTo(-40, 512)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#c084fc'
  ctx.beginPath()
  ctx.moveTo(290, 0)
  ctx.lineTo(395, 0)
  ctx.lineTo(255, 512)
  ctx.lineTo(180, 512)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Mullion grid
  ctx.strokeStyle = 'rgba(160, 215, 245, 0.25)'
  ctx.lineWidth = 2
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 512)
    ctx.stroke()
  }
  for (let y = 0; y <= 512; y += 42) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(512, y)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createLiderMarqueeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 384
  const ctx = canvas.getContext('2d')

  // Clean pearl architectural fascia with subtle panel seams
  const grad = ctx.createLinearGradient(0, 0, 768, 384)
  grad.addColorStop(0, '#f4f2fa')
  grad.addColorStop(0.55, '#e5e1f1')
  grad.addColorStop(1, '#d3cde4')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 768, 384)

  ctx.strokeStyle = 'rgba(76, 58, 118, 0.14)'
  ctx.lineWidth = 2
  for (let x = 128; x < 768; x += 128) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 384)
    ctx.stroke()
  }

  // Iconic 3 tilted colored diamonds above LÍDER
  const diamonds = [
    { x: 356, y: 108, rot: -0.34, color: '#22c55e' },
    { x: 382, y: 92, rot: -0.28, color: '#f59e0b' },
    { x: 412, y: 98, rot: -0.22, color: '#f43f5e' },
  ]
  for (const d of diamonds) {
    ctx.save()
    ctx.translate(d.x, d.y)
    ctx.rotate(d.rot)
    ctx.fillStyle = d.color
    ctx.fillRect(-16, -24, 32, 46)
    ctx.restore()
  }

  // Bold "LÍDER" architectural lettering
  ctx.save()
  ctx.font = '800 132px "Space Grotesk", "Arial Black", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(12, 24, 52, 0.24)'
  ctx.fillText('LÍDER', 392, 244)
  ctx.fillStyle = '#0c4178'
  ctx.fillText('LÍDER', 384, 236)
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ---------- 3D Extruded eCOM 2027 Letterforms ---------- */

function createShapeE() {
  const s = new THREE.Shape()
  // Outer CCW contour of official diagonal-slash lowercase "e"
  s.moveTo(1.12, 0.0)
  s.lineTo(1.12, 0.21)
  s.lineTo(0.45, 0.21)
  // Diagonal underside rising smoothly to top-right
  s.lineTo(1.01, 0.59)
  s.quadraticCurveTo(1.12, 0.66, 1.12, 0.77)
  s.quadraticCurveTo(1.12, 1.0, 0.84, 1.0)
  s.lineTo(0.36, 1.0)
  s.quadraticCurveTo(0.0, 1.0, 0.0, 0.64)
  s.lineTo(0.0, 0.36)
  s.quadraticCurveTo(0.0, 0.0, 0.36, 0.0)
  s.closePath()

  // Inner upper-left eye hole (CW)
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

  // Inner hole (CW)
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
  // Wide rounded-top geometric lowercase "m" matching ECOM-2027.mp4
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

function buildEcom2027Logo3D() {
  const root = new THREE.Group()
  const wordGroup = new THREE.Group()
  const yearGroup = new THREE.Group()

  const purpleFrontMat = new THREE.MeshStandardMaterial({
    color: 0xbf63ff,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.22,
  })
  const purpleSideMat = new THREE.MeshStandardMaterial({
    color: 0x451a8a,
    emissive: 0x240b4f,
    emissiveIntensity: 0.3,
    roughness: 0.38,
    metalness: 0.35,
  })

  const whiteFrontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xd8b4fe,
    emissiveIntensity: 0.18,
    roughness: 0.18,
    metalness: 0.16,
  })
  const whiteSideMat = new THREE.MeshStandardMaterial({
    color: 0x4b2b8a,
    emissive: 0x220d4d,
    emissiveIntensity: 0.28,
    roughness: 0.34,
    metalness: 0.38,
  })

  const extrudeWord = {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.044,
    bevelSize: 0.026,
    bevelSegments: 4,
    curveSegments: 24,
  }

  const letters = [
    { shape: createShapeE(), width: 1.12, mats: [purpleFrontMat, purpleSideMat] },
    { shape: createShapeC(), width: 1.06, mats: [whiteFrontMat, whiteSideMat] },
    { shape: createShapeO(), width: 1.14, mats: [whiteFrontMat, whiteSideMat] },
    { shape: createShapeM(), width: 1.38, mats: [whiteFrontMat, whiteSideMat] },
  ]

  const gap = 0.14
  const totalWordWidth =
    letters.reduce((sum, l) => sum + l.width, 0) + gap * (letters.length - 1)
  let cursorX = -totalWordWidth / 2

  for (const item of letters) {
    const geom = new THREE.ExtrudeGeometry(item.shape, extrudeWord)
    const mesh = new THREE.Mesh(geom, item.mats)
    mesh.position.set(cursorX, 0, -0.18)
    wordGroup.add(mesh)
    cursorX += item.width + gap
  }

  // Extruded "2 0 2 7" underneath eCOM
  const extrudeYear = {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.016,
    bevelSegments: 3,
    curveSegments: 18,
  }

  const digits = [createDigit2(), createDigit0(), createDigit2(), createDigit7()]
  const digitScale = 0.48
  const digitStep = 0.62
  const totalYearWidth = (digits.length - 1) * digitStep + 0.68 * digitScale
  let dx = -totalYearWidth / 2

  for (const shape of digits) {
    const geom = new THREE.ExtrudeGeometry(shape, extrudeYear)
    const mesh = new THREE.Mesh(geom, [whiteFrontMat, whiteSideMat])
    mesh.scale.set(digitScale, digitScale, 1)
    mesh.position.set(dx, 0, -0.11)
    yearGroup.add(mesh)
    dx += digitStep
  }

  wordGroup.scale.setScalar(1.16)
  yearGroup.position.set(0.06, -0.74, 0.05)

  root.add(wordGroup)
  root.add(yearGroup)

  return { root, wordGroup, yearGroup }
}

/* ---------- 3D Architectural Sculpture of Centro Comercial Líder ---------- */

function buildLiderBuilding3D() {
  const building = new THREE.Group()

  const tileTex = createWhiteTileTexture()
  const brickTex = createBrickTowerTexture()
  const glassTex = createGlassAtriumTexture()
  const marqueeTex = createLiderMarqueeTexture()
  const wingTex = createConcreteWingTexture()

  const whiteStoneMat = new THREE.MeshStandardMaterial({
    map: tileTex,
    color: 0xf4f1fc,
    roughness: 0.58,
    metalness: 0.08,
  })
  const whiteSideMat = new THREE.MeshStandardMaterial({
    color: 0xc8c0dc,
    roughness: 0.65,
    metalness: 0.1,
  })
  const brickMat = new THREE.MeshStandardMaterial({
    map: brickTex,
    color: 0xd4b6aa,
    roughness: 0.72,
    metalness: 0.08,
  })
  const glassMat = new THREE.MeshStandardMaterial({
    map: glassTex,
    color: 0x8be2f8,
    emissive: 0x0b3556,
    emissiveIntensity: 0.55,
    roughness: 0.14,
    metalness: 0.68,
  })
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e4f4,
    roughness: 0.24,
    metalness: 0.78,
  })
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1d1633,
    roughness: 0.42,
    metalness: 0.6,
  })
  const louverMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.34,
    metalness: 0.65,
  })
  const lobbyGlowMat = new THREE.MeshStandardMaterial({
    color: 0x24124a,
    emissive: 0x5b21b6,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.25,
  })

  // 1. Main angled white portal frame (outer silhouette with carved glass atrium & entrance bay)
  // Left peak soars at y = 5.65, sloping gracefully across to y = 3.55 on the right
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

  // Carved upper glass atrium window cutout inside the white tower
  const atriumHole = new THREE.Path()
  atriumHole.moveTo(-1.05, 2.58)
  atriumHole.lineTo(-0.92, 4.72)
  atriumHole.quadraticCurveTo(0.2, 4.28, 1.25, 3.55)
  atriumHole.lineTo(1.25, 2.58)
  atriumHole.closePath()
  facadeShape.holes.push(atriumHole)

  const mainTowerGeom = new THREE.ExtrudeGeometry(facadeShape, {
    depth: 1.55,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  })
  const mainTower = new THREE.Mesh(mainTowerGeom, [whiteStoneMat, whiteSideMat])
  mainTower.position.set(0, 0, -1.55)
  building.add(mainTower)

  // Solid architectural core behind the atrium so rising 3D logo stays cleanly occluded behind the roof
  const coreShape = new THREE.Shape()
  coreShape.moveTo(-2.25, 0.0)
  coreShape.lineTo(-2.05, 5.15)
  coreShape.quadraticCurveTo(-0.25, 4.5, 1.48, 3.42)
  coreShape.lineTo(1.48, 0.0)
  coreShape.closePath()
  const coreMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(coreShape, { depth: 0.65, bevelEnabled: false }),
    darkMetalMat,
  )
  coreMesh.position.set(0, 0, -1.95)
  building.add(coreMesh)

  // 2. Recessed glass curtain wall behind the louvers
  const glassShape = new THREE.Shape()
  glassShape.moveTo(-1.12, 2.52)
  glassShape.lineTo(-0.98, 4.82)
  glassShape.quadraticCurveTo(0.22, 4.36, 1.32, 3.6)
  glassShape.lineTo(1.32, 2.52)
  glassShape.closePath()
  const glassMesh = new THREE.Mesh(new THREE.ShapeGeometry(glassShape), glassMat)
  glassMesh.position.set(0, 0, -0.58)
  building.add(glassMesh)

  // 3. Signature horizontal metallic sun-louvers across the glass curtain wall
  const louverCount = 15
  for (let i = 0; i < louverCount; i += 1) {
    const t = i / (louverCount - 1)
    const y = 2.66 + t * 1.98
    // Trim right end to follow the sloping roofline
    const maxRight = Math.min(1.24, 1.24 - Math.max(0, y - 3.55) * 1.55)
    const leftEdge = -1.04 + t * 0.12
    const span = maxRight - leftEdge
    if (span > 0.35) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(span, 0.036, 0.24), louverMat)
      blade.position.set(leftEdge + span / 2, y, -0.44)
      building.add(blade)
    }
  }

  // 4. Iconic central vertical brushed-chrome cylinder column splitting the glass atrium
  const atriumColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.15, 20), chromeMat)
  atriumColumn.position.set(0.14, 3.52, -0.26)
  building.add(atriumColumn)

  // Horizontal structural struts on left side of column (matching video frames 02.0-06.0)
  for (const sy of [3.32, 3.92]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.12), whiteStoneMat)
    strut.position.set(-0.46, sy, -0.28)
    building.add(strut)
  }

  // 5. Overhanging LÍDER marquee slab above the grand double-column entrance
  const marqueeMatFront = new THREE.MeshStandardMaterial({
    map: marqueeTex,
    roughness: 0.42,
    metalness: 0.12,
  })
  const marqueeBox = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.06, 0.56), [
    whiteSideMat,
    whiteSideMat,
    whiteSideMat,
    whiteSideMat,
    marqueeMatFront,
    whiteSideMat,
  ])
  marqueeBox.position.set(-0.08, 2.08, 0.2)
  building.add(marqueeBox)

  // Deep recessed entrance portico + twin chrome pillars + illuminated glass lobby
  const lobbyBack = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.62), lobbyGlowMat)
  lobbyBack.position.set(-0.1, 0.8, -0.88)
  building.add(lobbyBack)

  // Lobby glass doors
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.92, 0.06), glassMat)
  doorFrame.position.set(-0.1, 0.46, -0.82)
  building.add(doorFrame)

  for (const px of [-0.46, 0.34]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.62, 20), chromeMat)
    pillar.position.set(px, 0.81, -0.14)
    building.add(pillar)
  }

  // 6. Top-left 3D Pylon Emblem (vertical slate bar + 3 floating colorful diamonds)
  const pylonGroup = new THREE.Group()
  pylonGroup.position.set(-1.82, 4.78, 0.08)
  const pylonBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.72, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x3b6c88, roughness: 0.35, metalness: 0.42 }),
  )
  pylonBar.position.set(-0.04, -0.26, 0)
  pylonBar.rotation.z = -0.06
  pylonGroup.add(pylonBar)

  const pylonDiamonds = [
    { x: -0.04, y: 0.22, z: 0.04, rot: -0.34, color: 0x22c55e },
    { x: 0.12, y: 0.33, z: 0.08, rot: -0.28, color: 0xf59e0b },
    { x: 0.32, y: 0.31, z: 0.05, rot: -0.22, color: 0xf43f5e },
  ]
  for (const d of pylonDiamonds) {
    const dm = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.3, 0.1),
      new THREE.MeshStandardMaterial({
        color: d.color,
        emissive: d.color,
        emissiveIntensity: 0.22,
        roughness: 0.32,
        metalness: 0.18,
      }),
    )
    dm.position.set(d.x, d.y, d.z)
    dm.rotation.z = d.rot
    pylonGroup.add(dm)
  }
  building.add(pylonGroup)

  // 7. Right angled ribbed bronze-brick tower (exact step-down companion block)
  const brickShape = new THREE.Shape()
  brickShape.moveTo(0.0, 0.0)
  brickShape.lineTo(0.0, 3.62)
  brickShape.lineTo(1.78, 4.18)
  brickShape.lineTo(1.78, 0.0)
  brickShape.closePath()

  const brickTower = new THREE.Mesh(
    new THREE.ExtrudeGeometry(brickShape, {
      depth: 1.35,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 2,
    }),
    [brickMat, brickMat],
  )
  brickTower.position.set(1.22, 0.0, -1.68)
  brickTower.rotation.y = -0.14
  building.add(brickTower)

  // Subtle architectural white vertical trim strip on right edge of brick tower
  const brickEdgeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.16, 0.08), whiteStoneMat)
  brickEdgeTrim.position.set(2.96, 2.08, -0.58)
  building.add(brickEdgeTrim)

  // 8. Far-right architectural concrete wing + slim tensile awnings anchored to facade
  const rightWingMat = new THREE.MeshStandardMaterial({
    map: wingTex,
    color: 0xa69cc2,
    roughness: 0.72,
    metalness: 0.14,
  })
  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.75, 1.15), rightWingMat)
  rightWing.position.set(3.52, 1.38, -1.56)
  rightWing.rotation.y = -0.22
  building.add(rightWing)

  // Crisp top cornice cap on right wing
  const rightCornice = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.12, 1.22), whiteStoneMat)
  rightCornice.position.set(3.52, 2.78, -1.56)
  rightCornice.rotation.y = -0.22
  building.add(rightCornice)

  // Glowing vertical event banners on right concrete wing (mirroring photo billboards)
  const bannerMat = new THREE.MeshStandardMaterial({
    color: 0x3b176e,
    emissive: 0x7c2ae8,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  })
  for (let i = 0; i < 2; i += 1) {
    const banner = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.04), bannerMat)
    banner.position.set(3.22 + i * 0.62, 1.62, -0.94 - i * 0.13)
    banner.rotation.y = -0.22
    building.add(banner)
  }

  // Sleek architectural flat overhang canopy anchored cleanly to right wing base
  const awningMat = new THREE.MeshStandardMaterial({
    color: 0xe9e3f8,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.14,
    roughness: 0.45,
  })
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.48), awningMat)
  awning.position.set(3.48, 0.96, -0.84)
  awning.rotation.set(0.14, -0.22, 0)
  building.add(awning)

  // 9. Upper-left cantilevered HORIZONTAL curved roof canopy + metallic open-truss soffit
  const canopyGroup = new THREE.Group()
  canopyGroup.position.set(-3.12, 3.38, -0.96)
  canopyGroup.rotation.set(0.08, 0.16, 0.18)

  // Thin sweeping horizontal arched roof blade (curving upward like CC Líder's stadium wing)
  const roofCurveShape = new THREE.Shape()
  roofCurveShape.moveTo(-1.18, 0.04)
  roofCurveShape.quadraticCurveTo(-0.1, 0.48, 0.96, 0.24)
  roofCurveShape.lineTo(0.96, 0.11)
  roofCurveShape.quadraticCurveTo(-0.1, 0.34, -1.18, -0.08)
  roofCurveShape.closePath()
  const canopyRoof = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roofCurveShape, { depth: 1.45, bevelEnabled: false }),
    whiteStoneMat,
  )
  canopyRoof.position.set(0, 0, -0.72)
  canopyGroup.add(canopyRoof)

  // Crisp metallic lattice truss chords & diagonals tucked directly underneath the roof arch
  const lowerChord = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.05), chromeMat)
  lowerChord.position.set(-0.08, -0.26, 0.48)
  lowerChord.rotation.z = 0.14
  canopyGroup.add(lowerChord)

  for (let i = 0; i < 7; i += 1) {
    const x = -0.92 + i * 0.28
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.44, 0.035), chromeMat)
    strut.position.set(x, -0.02, 0.48)
    strut.rotation.z = i % 2 === 0 ? 0.52 : -0.52
    canopyGroup.add(strut)
  }

  // Lower-left secondary volume backing the canopy
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.95, 1.3), brickMat)
  leftWing.position.set(-3.24, 1.47, -1.42)
  leftWing.rotation.y = 0.18
  building.add(leftWing)
  building.add(canopyGroup)

  return { building, textures: [tileTex, brickTex, glassTex, marqueeTex, wingTex] }
}

/* ---------- Floating Atmospheric Violet Particles ---------- */

function buildAmbientParticles() {
  const count = 42
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 8.4
    positions[i * 3 + 1] = 1.4 + Math.random() * 6.4
    positions[i * 3 + 2] = -2.2 + Math.random() * 2.4
    seeds[i] = Math.random() * Math.PI * 2
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const mat = new THREE.PointsMaterial({
    color: 0xd8b4fe,
    size: 0.075,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  const points = new THREE.Points(geom, mat)
  return { points, geom, mat, seeds }
}

/* ---------- Main Scene Controller ---------- */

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
  renderer.toneMappingExposure = 1.12

  const scene = new THREE.Scene()

  const camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.1, 60)

  // Cinematic architectural + neon-violet eCOM lighting rig
  const ambient = new THREE.AmbientLight(0xd8c8ff, 0.72)
  scene.add(ambient)

  const hemi = new THREE.HemisphereLight(0xf3ebff, 0x260b52, 0.85)
  scene.add(hemi)

  // Crisp upper-left sun key (creates realistic shadow relief on the white tiled facade)
  const keyLight = new THREE.DirectionalLight(0xfff9ff, 1.85)
  keyLight.position.set(-7.5, 10.5, 8.5)
  scene.add(keyLight)

  // Electric violet architectural rim light from right
  const violetRim = new THREE.DirectionalLight(0xa855f7, 1.45)
  violetRim.position.set(7.2, 5.4, 3.2)
  scene.add(violetRim)

  // Animated specular glint light sweeping across the 3D eCOM 2027 bevels
  const logoGlint = new THREE.PointLight(0xe9d5ff, 3.8, 12, 1.6)
  logoGlint.position.set(-3.2, 6.2, 1.2)
  scene.add(logoGlint)

  // Warm violet atrium uplight kissing the roof & bottom of the 3D logo
  const roofUplight = new THREE.PointLight(0x9333ea, 2.8, 10, 1.7)
  roofUplight.position.set(0.2, 4.4, -0.4)
  scene.add(roofUplight)

  // Master stage group centered nicely
  const stageGroup = new THREE.Group()
  stageGroup.position.set(-0.22, -2.55, 0)
  stageGroup.rotation.y = 0.24
  scene.add(stageGroup)

  const { building, textures } = buildLiderBuilding3D()
  stageGroup.add(building)

  const logo3D = buildEcom2027Logo3D()
  // Positioned physically BEHIND the angled white roofline (-1.42 on Z) so it genuinely emerges from behind CC Líder!
  logo3D.root.position.set(0.55, 2.75, -1.42)
  logo3D.root.rotation.y = -0.22
  stageGroup.add(logo3D.root)

  const particles = buildAmbientParticles()
  stageGroup.add(particles.points)

  // Animation state
  const LOOP_DURATION = 12.6
  let elapsed = reducedMotion ? 6.4 : 0
  let lastNow = performance.now()
  let rafId = null
  let isPaused = false
  let isVisible = true
  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 }

  // Camera framing targets (start low on LÍDER entrance -> sweep up to CC Líder peak + eCOM 2027)
  const camStartPos = new THREE.Vector3(-0.32, 0.35, 9.4)
  const camEndPos = new THREE.Vector3(-0.48, 2.35, 10.35)
  const lookStart = new THREE.Vector3(0.05, 0.15, -0.5)
  const lookEnd = new THREE.Vector3(0.14, 2.68, -0.75)
  const tmpLook = new THREE.Vector3()

  function resize() {
    const parent = canvas.parentElement
    if (!parent) return
    const width = Math.max(1, parent.clientWidth)
    const height = Math.max(1, parent.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Pull back slightly on narrow portrait mobile screens so full building + eCOM 2027 breathe edge-to-edge
    camera.fov = width < 520 ? 44 : 36
    camera.updateProjectionMatrix()
  }

  function applyPose(tSec) {
    // 0.0 -> 3.0s: dramatic upward camera tilt from LÍDER entrance to rooftop peak
    const camProgress = easeInOutCubic(clamp01(tSec / 3.2))

    // 2.0 -> 5.1s: monumental 3D eCOM rises cleanly from behind CC Líder roofline
    const wordRise = easeOutBack(clamp01((tSec - 2.0) / 3.0))
    // 2.9 -> 5.4s: 2027 rises smoothly right beneath eCOM
    const yearRise = easeOutCubic(clamp01((tSec - 2.9) / 2.4))

    // 11.1 -> 12.6s: graceful descent back behind roof before looping
    const resetFade = tSec > 11.1 ? easeInOutCubic(clamp01((tSec - 11.1) / 1.45)) : 0

    const activeWord = wordRise * (1 - resetFade)
    const activeYear = yearRise * (1 - resetFade)
    const activeCam = camProgress * (1 - resetFade * 0.92)

    // Subtle alive hover & breathing during the hero showcase phase
    const hoverWave = Math.sin(tSec * 1.45) * 0.09 * clamp01((tSec - 4.4) / 1.4) * (1 - resetFade)

    // Position 3D logo: hidden behind building at y=2.65 -> towering above roofline at y=6.18
    logo3D.root.position.y = 2.65 + activeWord * 3.55 + hoverWave
    logo3D.root.position.z = -1.52 + activeWord * 0.56
    logo3D.wordGroup.scale.setScalar(0.94 + activeWord * 0.22)
    logo3D.wordGroup.rotation.y = Math.sin(tSec * 0.8) * 0.055 * (1 - resetFade)
    logo3D.wordGroup.rotation.x = 0.07 + (1 - activeWord) * 0.14

    logo3D.yearGroup.position.y = -1.28 + activeYear * 0.54
    logo3D.yearGroup.scale.setScalar(0.78 + activeYear * 0.24)
    logo3D.yearGroup.visible = activeYear > 0.03

    // Smooth pointer parallax
    pointer.x += (pointer.targetX - pointer.x) * 0.07
    pointer.y += (pointer.targetY - pointer.y) * 0.07

    stageGroup.rotation.y = 0.24 + pointer.x * 0.14 + Math.sin(tSec * 0.45) * 0.03
    stageGroup.rotation.x = pointer.y * 0.06

    camera.position.lerpVectors(camStartPos, camEndPos, activeCam)
    camera.position.x += pointer.x * 0.35
    camera.position.y += pointer.y * 0.22

    tmpLook.lerpVectors(lookStart, lookEnd, activeCam)
    camera.lookAt(tmpLook)

    // Sweep gleaming specular light across 3D eCOM bevels
    const sweep = Math.sin(tSec * 1.2)
    logoGlint.position.set(sweep * 3.4, 5.8 + hoverWave, 1.35)
    logoGlint.intensity = 2.6 + activeWord * 2.2

    // Gently float ambient violet motes upward
    const posAttr = particles.geom.getAttribute('position')
    for (let i = 0; i < posAttr.count; i += 1) {
      let py = posAttr.getY(i) + 0.0045
      if (py > 8.1) py = 1.6
      posAttr.setY(i, py)
      posAttr.setX(i, posAttr.getX(i) + Math.sin(tSec + particles.seeds[i]) * 0.0012)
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
    renderer.dispose()
  }

  resize()
  applyPose(elapsed)
  renderer.render(scene, camera)
  if (!reducedMotion) start()

  return { resize, setPointer, setVisible, replay, dispose }
}
