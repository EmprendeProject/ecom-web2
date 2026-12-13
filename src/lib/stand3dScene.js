import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import screenPortraitUrl from '../assets/stand3d/screen-portrait.jpg'
import wallLeftBackUrl from '../assets/stand3d/wall-left-back.jpg'
import wallRightUrl from '../assets/stand3d/wall-right.jpg'

// Real-world booth dimensions in meters
export const BOOTH_SPECS = {
  width: 3.2,
  depth: 2.5,
  height: 2.62,
  floorHeight: 0.048,
  wallThickness: 0.095,
}

export const CAMERA_PRESETS = {
  frontal: {
    label: 'Frontal',
    position: [0, 1.48, 4.95],
    target: [0, 1.24, -0.05],
  },
  left: {
    label: '3/4 Izquierda',
    position: [-3.15, 1.54, 3.85],
    target: [0.12, 1.22, -0.08],
  },
  right: {
    label: '3/4 Derecha',
    position: [3.15, 1.54, 3.85],
    target: [-0.12, 1.22, -0.08],
  },
  aerial: {
    label: 'Vista Aérea',
    position: [0, 4.15, 3.75],
    target: [0, 0.95, -0.05],
  },
  interior: {
    label: 'Interior',
    position: [-1.05, 1.52, 2.02],
    target: [0.35, 1.22, -0.32],
  },
  counter: {
    label: 'Counter',
    position: [0.22, 1.66, -0.45],
    target: [0.9, 0.92, 0.56],
  },
}

function createSubtleFloorTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createLinearGradient(0, 0, 1024, 1024)
  grad.addColorStop(0, '#9a826c')
  grad.addColorStop(0.5, '#8c745f')
  grad.addColorStop(1, '#7c6552')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1024, 1024)

  // Very subtle satin laminate micro-grain
  for (let i = 0; i < 420; i += 1) {
    const y = Math.random() * 1024
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,235,0.028)' : 'rgba(35,22,12,0.032)'
    ctx.fillRect(0, y, 1024, 1 + Math.random() * 2.5)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function createHallFloorTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#c5b59f'
  ctx.fillRect(0, 0, 1024, 1024)

  // Subtle polished exhibition concrete/marble variation
  for (let i = 0; i < 160; i += 1) {
    const x = Math.random() * 1024
    const y = Math.random() * 1024
    const r = 40 + Math.random() * 140
    const g = ctx.createRadialGradient(x, y, 4, x, y, r)
    g.addColorStop(0, i % 2 === 0 ? 'rgba(255,248,236,0.06)' : 'rgba(110,92,74,0.05)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // Subtle tile grout grid
  ctx.strokeStyle = 'rgba(92, 76, 62, 0.14)'
  ctx.lineWidth = 2
  const step = 256
  for (let p = 0; p <= 1024; p += step) {
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, 1024)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(0, p)
    ctx.lineTo(1024, p)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(9, 9)
  tex.anisotropy = 8
  return tex
}

function createPurplePanelTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const base = ctx.createLinearGradient(0, 0, 0, 1024)
  base.addColorStop(0, '#6a1f8c')
  base.addColorStop(0.5, '#591678')
  base.addColorStop(1, '#4c1168')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 512, 1024)

  // Signature subtle diagonal geometric tonal facet at top-left matching reference
  ctx.fillStyle = 'rgba(155, 62, 205, 0.24)'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(512, 0)
  ctx.lineTo(0, 290)
  ctx.closePath()
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function createLightWashTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  // Soft elliptical spotlight wash pool running down wall
  const grad = ctx.createRadialGradient(128, 70, 6, 128, 170, 230)
  grad.addColorStop(0, 'rgba(255, 245, 224, 0.56)')
  grad.addColorStop(0.32, 'rgba(255, 238, 205, 0.25)')
  grad.addColorStop(0.7, 'rgba(255, 232, 195, 0.06)')
  grad.addColorStop(1, 'rgba(255, 232, 195, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 512)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createStylizedELogoMesh(material) {
  // Subtle raised 3D acrylic relief of the stylized 'e' matching the reference counter
  const group = new THREE.Group()
  const depth = 0.009
  const t = 0.068 // bar thickness in meters
  const w = 0.48
  const h = 0.37

  // Clean vector outer-rounded 'e' drawn cleanly as a high-res transparent extruded/canvas relief
  // Build clean 2D shape with rounded outer profile and diagonal crossbar
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 768
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 768)
    ctx.strokeStyle = '#f2ede3'
    ctx.fillStyle = '#f2ede3'
    ctx.lineWidth = 86
    ctx.lineCap = 'butt'
    ctx.lineJoin = 'round'

    // Clean geometric matching of the reference 'e' mark:
    // Left vertical stem with generously rounded top-left & bottom-left corners,
    // flat top bar curving into right diagonal bar down to bottom-left,
    // and open straight bottom horizontal bar extending right.
    const left = 195
    const right = 825
    const top = 165
    const bottom = 605
    const rad = 148

    ctx.beginPath()
    // Top-right curve into top bar, around left side, along bottom bar to bottom-right
    ctx.moveTo(right - 42, top + 64)
    ctx.quadraticCurveTo(right + 16, top, right - 125, top)
    ctx.lineTo(left + rad, top)
    ctx.quadraticCurveTo(left, top, left, top + rad)
    ctx.lineTo(left, bottom - rad)
    ctx.quadraticCurveTo(left, bottom, left + rad, bottom)
    ctx.lineTo(right - 18, bottom)
    ctx.stroke()

    // Diagonal interior bar rising from bottom-left inner corner to top-right shoulder
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(left + 42, bottom - 48)
    ctx.lineTo(right - 36, top + 62)
    ctx.stroke()
  }

  const alphaTex = new THREE.CanvasTexture(canvas)
  alphaTex.colorSpace = THREE.SRGBColorSpace
  alphaTex.anisotropy = 8

  // Create stacked micro-relief planes (front + slight drop-shadow backing) for crisp 3D depth without jagged triangulation
  const shadowMat = new THREE.MeshBasicMaterial({
    map: alphaTex,
    color: 0x240736,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  })
  const frontMat = material.clone()
  frontMat.map = alphaTex
  frontMat.transparent = true
  frontMat.alphaTest = 0.25

  const planeGeo = new THREE.PlaneGeometry(w + t, h + t)
  const backShadow = new THREE.Mesh(planeGeo, shadowMat)
  backShadow.position.set(0.005, -0.006, 0.001)
  group.add(backShadow)

  const layers = 7
  for (let i = 0; i < layers; i += 1) {
    const layer = new THREE.Mesh(planeGeo, frontMat)
    layer.position.z = 0.002 + (i / layers) * depth
    group.add(layer)
  }

  return group
}

function createDimensionSprite(text) {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 96
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = 'rgba(14, 4, 34, 0.86)'
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.78)'
    ctx.lineWidth = 4

    const r = 24
    ctx.beginPath()
    ctx.moveTo(r + 8, 12)
    ctx.arcTo(312, 12, 312, 84, r)
    ctx.arcTo(312, 84, 8, 84, r)
    ctx.arcTo(8, 84, 8, 12, r)
    ctx.arcTo(8, 12, 312, 12, r)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = '700 36px "Space Grotesk", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 160, 49)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.56, 0.168, 1)
  return sprite
}

function createDimensionGuide(start, end, label, offsetVec) {
  const group = new THREE.Group()
  const p1 = new THREE.Vector3(...start).add(offsetVec)
  const p2 = new THREE.Vector3(...end).add(offsetVec)

  const lineMat = new THREE.LineBasicMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0.9,
  })

  // Main span line
  const mainGeo = new THREE.BufferGeometry().setFromPoints([p1, p2])
  group.add(new THREE.Line(mainGeo, lineMat))

  // End witness ticks
  const tickDir = offsetVec.clone().normalize().multiplyScalar(0.08)
  const t1Geo = new THREE.BufferGeometry().setFromPoints([
    p1.clone().sub(tickDir),
    p1.clone().add(tickDir),
  ])
  const t2Geo = new THREE.BufferGeometry().setFromPoints([
    p2.clone().sub(tickDir),
    p2.clone().add(tickDir),
  ])
  group.add(new THREE.Line(t1Geo, lineMat))
  group.add(new THREE.Line(t2Geo, lineMat))

  const mid = p1.clone().add(p2).multiplyScalar(0.5)
  const sprite = createDimensionSprite(label)
  sprite.position.copy(mid).add(offsetVec.clone().normalize().multiplyScalar(0.14))
  group.add(sprite)

  return group
}

function createCocktailTable(whiteMat, chromeMat) {
  const table = new THREE.Group()

  // Tapered brushed-steel circular base (LatheGeometry)
  const basePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.255, 0.0),
    new THREE.Vector2(0.255, 0.008),
    new THREE.Vector2(0.23, 0.016),
    new THREE.Vector2(0.07, 0.028),
    new THREE.Vector2(0.032, 0.036),
    new THREE.Vector2(0.0, 0.036),
  ]
  const baseGeo = new THREE.LatheGeometry(basePoints, 48)
  const baseMesh = new THREE.Mesh(baseGeo, chromeMat)
  baseMesh.castShadow = true
  baseMesh.receiveShadow = true
  table.add(baseMesh)

  // Pedestal column
  const poleGeo = new THREE.CylinderGeometry(0.028, 0.03, 0.97, 32)
  const poleMesh = new THREE.Mesh(poleGeo, chromeMat)
  poleMesh.position.y = 0.515
  poleMesh.castShadow = true
  table.add(poleMesh)

  // Under-table support spider collar
  const collarGeo = new THREE.CylinderGeometry(0.11, 0.04, 0.035, 32)
  const collarMesh = new THREE.Mesh(collarGeo, chromeMat)
  collarMesh.position.y = 0.995
  table.add(collarMesh)

  // Beveled circular white tabletop (LatheGeometry)
  const topPoints = [
    new THREE.Vector2(0.0, 1.005),
    new THREE.Vector2(0.325, 1.005),
    new THREE.Vector2(0.34, 1.012),
    new THREE.Vector2(0.34, 1.032),
    new THREE.Vector2(0.328, 1.04),
    new THREE.Vector2(0.0, 1.04),
  ]
  const topGeo = new THREE.LatheGeometry(topPoints, 56)
  const topMesh = new THREE.Mesh(topGeo, whiteMat)
  topMesh.castShadow = true
  topMesh.receiveShadow = true
  table.add(topMesh)

  return table
}

function createBarStool(whiteMat, chromeMat) {
  const stool = new THREE.Group()

  // Tapered circular brushed-steel disc base
  const basePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.215, 0.0),
    new THREE.Vector2(0.215, 0.008),
    new THREE.Vector2(0.19, 0.015),
    new THREE.Vector2(0.06, 0.026),
    new THREE.Vector2(0.03, 0.032),
    new THREE.Vector2(0.0, 0.032),
  ]
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePoints, 48), chromeMat)
  baseMesh.castShadow = true
  baseMesh.receiveShadow = true
  stool.add(baseMesh)

  // Lower outer hydraulic cylinder
  const lowerCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.42, 28),
    chromeMat,
  )
  lowerCol.position.y = 0.24
  lowerCol.castShadow = true
  stool.add(lowerCol)

  // Upper telescopic chrome piston
  const upperCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.34, 24),
    chromeMat,
  )
  upperCol.position.y = 0.56
  upperCol.castShadow = true
  stool.add(upperCol)

  // Curved chrome T-bar footrest loop
  const footCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.145, 0.32, 0.135),
    new THREE.Vector3(-0.155, 0.32, 0.175),
    new THREE.Vector3(0.0, 0.32, 0.195),
    new THREE.Vector3(0.155, 0.32, 0.175),
    new THREE.Vector3(0.145, 0.32, 0.135),
  ])
  const footTube = new THREE.Mesh(
    new THREE.TubeGeometry(footCurve, 28, 0.009, 12, false),
    chromeMat,
  )
  footTube.castShadow = true
  stool.add(footTube)

  // Horizontal support bar linking footrest to central column
  const strutGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.185, 12)
  strutGeo.rotateX(Math.PI / 2)
  const strut = new THREE.Mesh(strutGeo, chromeMat)
  strut.position.set(0, 0.32, 0.095)
  stool.add(strut)

  // Small chrome height lever under seat
  const lever = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.11, 10),
    chromeMat,
  )
  lever.rotation.z = Math.PI / 2
  lever.position.set(0.07, 0.675, 0.02)
  stool.add(lever)

  // Under-seat mounting plate
  const mount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.06, 0.03, 24),
    chromeMat,
  )
  mount.position.y = 0.71
  stool.add(mount)

  // Sculpted white molded seat cushion (rounded squircle with beveled top)
  const seatShape = new THREE.Shape()
  const sw = 0.195
  const sd = 0.175
  const sr = 0.055
  seatShape.moveTo(-sw + sr, -sd)
  seatShape.lineTo(sw - sr, -sd)
  seatShape.quadraticCurveTo(sw, -sd, sw, -sd + sr)
  seatShape.lineTo(sw, sd - sr)
  seatShape.quadraticCurveTo(sw, sd, sw - sr, sd)
  seatShape.lineTo(-sw + sr, sd)
  seatShape.quadraticCurveTo(-sw, sd, -sw, sd - sr)
  seatShape.lineTo(-sw, -sd + sr)
  seatShape.quadraticCurveTo(-sw, -sd, -sw + sr, -sd)

  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 5,
    curveSegments: 20,
  })
  seatGeo.rotateX(-Math.PI / 2)
  const seatMesh = new THREE.Mesh(seatGeo, whiteMat)
  seatMesh.position.y = 0.725
  seatMesh.castShadow = true
  seatMesh.receiveShadow = true
  stool.add(seatMesh)

  // Curved low wrap-around ergonomic white backrest (built as curved arc shell)
  const backRadius = 0.198
  const backHeight = 0.195
  const backArc = Math.PI * 0.76
  const backGeo = new THREE.CylinderGeometry(
    backRadius,
    backRadius * 0.96,
    backHeight,
    36,
    1,
    true,
    Math.PI - backArc / 2,
    backArc,
  )
  const backInnerGeo = new THREE.CylinderGeometry(
    backRadius - 0.022,
    backRadius * 0.96 - 0.022,
    backHeight,
    36,
    1,
    true,
    Math.PI - backArc / 2,
    backArc,
  )

  const backGroup = new THREE.Group()
  const backOuter = new THREE.Mesh(backGeo, whiteMat)
  backOuter.castShadow = true
  backOuter.receiveShadow = true
  backGroup.add(backOuter)

  const backInnerMat = whiteMat.clone()
  backInnerMat.side = THREE.BackSide
  const backInner = new THREE.Mesh(backInnerGeo, backInnerMat)
  backGroup.add(backInner)

  // Smooth curved top lip of backrest
  const lipCurvePts = []
  const segs = 24
  for (let i = 0; i <= segs; i += 1) {
    const a = Math.PI - backArc / 2 + (backArc * i) / segs
    lipCurvePts.push(
      new THREE.Vector3(
        Math.sin(a) * (backRadius - 0.011),
        backHeight / 2,
        Math.cos(a) * (backRadius - 0.011),
      ),
    )
  }
  const lipTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lipCurvePts), 28, 0.0115, 12, false),
    whiteMat,
  )
  backGroup.add(lipTube)

  backGroup.position.set(0, 0.835, 0.015)
  backGroup.rotation.x = -0.06
  stool.add(backGroup)

  return stool
}

function createPurpleReceptionCounter(purpleMat, darkPlinthMat, logoMat) {
  const counter = new THREE.Group()
  const cw = 1.02
  const cd = 0.52
  const ch = 0.92
  const plinthH = 0.055
  const panelT = 0.045

  // Recessed dark plinth kickplate at floor
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(cw - 0.07, plinthH, cd - 0.07),
    darkPlinthMat,
  )
  plinth.position.y = plinthH / 2
  plinth.castShadow = true
  plinth.receiveShadow = true
  counter.add(plinth)

  // Hollow U-shaped executive reception counter (front + sides + top + inner shelf so back view is realistic!)
  const bodyY = plinthH

  // Front face panel (slightly matte purple with clean logo relief)
  const frontPanel = new THREE.Mesh(
    new THREE.BoxGeometry(cw, ch, panelT),
    purpleMat,
  )
  frontPanel.position.set(0, bodyY + ch / 2, cd / 2 - panelT / 2)
  frontPanel.castShadow = true
  frontPanel.receiveShadow = true
  counter.add(frontPanel)

  // Subtle 3D raised stylized 'e' logo centered on front face
  const logoRelief = createStylizedELogoMesh(logoMat)
  logoRelief.position.set(0, bodyY + ch * 0.48, cd / 2 + 0.001)
  counter.add(logoRelief)

  // Left & Right side walls of counter
  const sideGeo = new THREE.BoxGeometry(panelT, ch, cd - panelT)
  const leftSide = new THREE.Mesh(sideGeo, purpleMat)
  leftSide.position.set(-cw / 2 + panelT / 2, bodyY + ch / 2, -panelT / 2)
  leftSide.castShadow = true
  leftSide.receiveShadow = true
  counter.add(leftSide)

  const rightSide = new THREE.Mesh(sideGeo, purpleMat)
  rightSide.position.set(cw / 2 - panelT / 2, bodyY + ch / 2, -panelT / 2)
  rightSide.castShadow = true
  rightSide.receiveShadow = true
  counter.add(rightSide)

  // Top desktop counter surface
  const topSlab = new THREE.Mesh(
    new THREE.BoxGeometry(cw, panelT, cd),
    purpleMat,
  )
  topSlab.position.set(0, bodyY + ch - panelT / 2, 0)
  topSlab.castShadow = true
  topSlab.receiveShadow = true
  counter.add(topSlab)

  // Interior staff shelf & bottom floor inside counter (visible when orbiting behind!)
  const innerShelf = new THREE.Mesh(
    new THREE.BoxGeometry(cw - panelT * 2, 0.028, cd - panelT - 0.04),
    darkPlinthMat,
  )
  innerShelf.position.set(0, bodyY + ch * 0.48, -0.02)
  innerShelf.receiveShadow = true
  counter.add(innerShelf)

  const innerBottom = new THREE.Mesh(
    new THREE.BoxGeometry(cw - panelT * 2, 0.028, cd - panelT - 0.02),
    darkPlinthMat,
  )
  innerBottom.position.set(0, bodyY + 0.02, -0.01)
  counter.add(innerBottom)

  return counter
}

export function initStand3DScene(container, { onInteract } = {}) {
  const { width: W, depth: D, height: H, floorHeight: FH, wallThickness: WT } = BOOTH_SPECS

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x130624)
  scene.fog = new THREE.FogExp2(0x130624, 0.055)

  const camera = new THREE.PerspectiveCamera(
    38,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.08,
    60,
  )
  camera.position.set(...CAMERA_PRESETS.frontal.position)

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.appendChild(renderer.domElement)

  // Studio environment IBL for realistic metallic chrome & glass reflections
  const pmrem = new THREE.PMREMGenerator(renderer)
  const roomEnv = new RoomEnvironment()
  const envRT = pmrem.fromScene(roomEnv, 0.04)
  scene.environment = envRT.texture
  scene.environmentIntensity = 0.48
  roomEnv.dispose()

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(...CAMERA_PRESETS.frontal.target)
  controls.enableDamping = true
  controls.dampingFactor = 0.065
  controls.minDistance = 1.15
  controls.maxDistance = 10.5
  controls.maxPolarAngle = Math.PI / 2 - 0.03
  controls.minPolarAngle = 0.14
  controls.autoRotate = false
  controls.autoRotateSpeed = 0.75
  controls.update()

  // Smooth camera transition state
  const camAnim = {
    active: false,
    progress: 0,
    duration: 0.85,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
  }

  function cancelCamAnim() {
    camAnim.active = false
    if (onInteract) onInteract()
  }
  controls.addEventListener('start', cancelCamAnim)

  // Texture loader
  const loader = new THREE.TextureLoader()
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  function loadColorTexture(url) {
    const tex = loader.load(url)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = maxAniso
    return tex
  }

  // Seamless wrap-around mural split cleanly across Left Wall (U: 0..0.46) and Back-Left Wall (U: 0.46..1.0)
  const muralLeftTex = loadColorTexture(wallLeftBackUrl)
  muralLeftTex.repeat.set(0.46, 1)
  muralLeftTex.offset.set(0, 0)

  const muralBackTex = loadColorTexture(wallLeftBackUrl)
  muralBackTex.repeat.set(0.54, 1)
  muralBackTex.offset.set(0.46, 0)

  const muralRightTex = loadColorTexture(wallRightUrl)
  const screenTex = loadColorTexture(screenPortraitUrl)
  const boothFloorTex = createSubtleFloorTexture()
  const hallFloorTex = createHallFloorTexture()
  const purplePanelTex = createPurplePanelTexture()
  const lightWashTex = createLightWashTexture()

  // =========================================================
  // MATERIALS
  // =========================================================
  const matteWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ee,
    roughness: 0.62,
    metalness: 0.02,
  })

  const glossWhiteFurnitureMat = new THREE.MeshPhysicalMaterial({
    color: 0xf9f8f5,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
  })

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6e8ec,
    metalness: 0.94,
    roughness: 0.15,
  })

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x262328,
    metalness: 0.42,
    roughness: 0.48,
  })

  const boothFloorMat = new THREE.MeshStandardMaterial({
    map: boothFloorTex,
    roughness: 0.34,
    metalness: 0.06,
  })

  const purpleCounterMat = new THREE.MeshStandardMaterial({
    color: 0x5c187d,
    roughness: 0.44,
    metalness: 0.06,
  })

  const purpleWallMat = new THREE.MeshStandardMaterial({
    map: purplePanelTex,
    roughness: 0.56,
    metalness: 0.04,
  })

  const logoWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf2ede3,
    roughness: 0.3,
    metalness: 0.05,
  })

  const ledEmissiveMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e8,
    emissive: 0xffeccf,
    emissiveIntensity: 2.3,
    roughness: 0.2,
  })

  // =========================================================
  // EXHIBITION HALL FLOOR & STUDIO BACKDROP
  // =========================================================
  const hallFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.MeshStandardMaterial({
      map: hallFloorTex,
      roughness: 0.28,
      metalness: 0.08,
    }),
  )
  hallFloor.rotation.x = -Math.PI / 2
  hallFloor.receiveShadow = true
  scene.add(hallFloor)

  // Subtle purple ambient aura disc on backdrop behind booth
  const auraGeo = new THREE.PlaneGeometry(14, 7.5)
  const auraCanvas = document.createElement('canvas')
  auraCanvas.width = 512
  auraCanvas.height = 256
  const actx = auraCanvas.getContext('2d')
  if (actx) {
    const g = actx.createRadialGradient(256, 150, 20, 256, 150, 250)
    g.addColorStop(0, 'rgba(139, 44, 245, 0.45)')
    g.addColorStop(0.55, 'rgba(88, 22, 164, 0.2)')
    g.addColorStop(1, 'rgba(19, 6, 36, 0)')
    actx.fillStyle = g
    actx.fillRect(0, 0, 512, 256)
  }
  const auraBackdrop = new THREE.Mesh(
    auraGeo,
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(auraCanvas),
      transparent: true,
      depthWrite: false,
    }),
  )
  auraBackdrop.position.set(0, 2.8, -5.2)
  scene.add(auraBackdrop)

  // =========================================================
  // BOOTH GROUP (EXACT ARCHITECTURE FROM REFERENCE)
  // =========================================================
  const booth = new THREE.Group()
  scene.add(booth)

  // 1. Raised dark-trimmed laminate platform floor
  const platformTrim = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.02, FH, D + 0.02),
    darkMetalMat,
  )
  platformTrim.position.y = FH / 2
  platformTrim.castShadow = true
  platformTrim.receiveShadow = true
  booth.add(platformTrim)

  const platformTop = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.01, 0.008, D - 0.01),
    boothFloorMat,
  )
  platformTop.position.y = FH + 0.001
  platformTop.receiveShadow = true
  booth.add(platformTop)

  // 2. White matte perimeter outer structure (Left, Back, Right walls)
  const wallH = H - FH
  const wallCenterY = FH + wallH / 2

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(WT, wallH, D),
    matteWhiteMat,
  )
  leftWall.position.set(-W / 2 + WT / 2, wallCenterY, 0)
  leftWall.castShadow = true
  leftWall.receiveShadow = true
  booth.add(leftWall)

  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(WT, wallH, D),
    matteWhiteMat,
  )
  rightWall.position.set(W / 2 - WT / 2, wallCenterY, 0)
  rightWall.castShadow = true
  rightWall.receiveShadow = true
  booth.add(rightWall)

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(W - WT * 2, wallH, WT),
    matteWhiteMat,
  )
  backWall.position.set(0, wallCenterY, -D / 2 + WT / 2)
  backWall.castShadow = true
  backWall.receiveShadow = true
  booth.add(backWall)

  // 3. Open-center U-shaped overhead lighting soffit rim
  const soffitH = 0.115
  const soffitY = H - soffitH / 2
  const sideSoffitW = 0.28
  const backSoffitD = 0.22

  const leftSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(sideSoffitW, soffitH, D - WT),
    matteWhiteMat,
  )
  leftSoffit.position.set(-W / 2 + WT + sideSoffitW / 2, soffitY, WT / 2)
  leftSoffit.castShadow = true
  leftSoffit.receiveShadow = true
  booth.add(leftSoffit)

  const rightSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(sideSoffitW, soffitH, D - WT),
    matteWhiteMat,
  )
  rightSoffit.position.set(W / 2 - WT - sideSoffitW / 2, soffitY, WT / 2)
  rightSoffit.castShadow = true
  rightSoffit.receiveShadow = true
  booth.add(rightSoffit)

  const backSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(W - WT * 2 - sideSoffitW * 2, soffitH, backSoffitD),
    matteWhiteMat,
  )
  backSoffit.position.set(0, soffitY, -D / 2 + WT + backSoffitD / 2)
  backSoffit.castShadow = true
  backSoffit.receiveShadow = true
  booth.add(backSoffit)

  // 4. Interior graphic murals & royal purple accent panel
  const innerW = W - WT * 2 // 3.01 m
  const innerD = D - WT // 2.405 m
  const innerH = H - FH - soffitH // 2.457 m
  const innerMidY = FH + innerH / 2
  const innerBackZ = -D / 2 + WT + 0.004
  const innerLeftX = -W / 2 + WT + 0.004
  const innerRightX = W / 2 - WT - 0.004

  const leftMural = new THREE.Mesh(
    new THREE.PlaneGeometry(innerD, innerH),
    new THREE.MeshStandardMaterial({
      map: muralLeftTex,
      roughness: 0.65,
      metalness: 0.02,
    }),
  )
  leftMural.rotation.y = Math.PI / 2
  leftMural.position.set(innerLeftX, innerMidY, WT / 2)
  leftMural.receiveShadow = true
  booth.add(leftMural)

  // Back wall split: Left 62% lifestyle mural continuation + Right 38% purple accent panel
  const purpleW = 1.14
  const backMuralW = innerW - purpleW // 1.87 m

  const backMural = new THREE.Mesh(
    new THREE.PlaneGeometry(backMuralW, innerH),
    new THREE.MeshStandardMaterial({
      map: muralBackTex,
      roughness: 0.65,
      metalness: 0.02,
    }),
  )
  backMural.position.set(-innerW / 2 + backMuralW / 2, innerMidY, innerBackZ)
  backMural.receiveShadow = true
  booth.add(backMural)

  // Royal purple back-right architectural panel (slightly proud 1.2cm)
  const purplePanel = new THREE.Mesh(
    new THREE.BoxGeometry(purpleW, innerH + 0.005, 0.018),
    purpleWallMat,
  )
  purplePanel.position.set(innerW / 2 - purpleW / 2, innerMidY, innerBackZ + 0.009)
  purplePanel.receiveShadow = true
  booth.add(purplePanel)

  // Right interior smartphone UI mural
  const rightMural = new THREE.Mesh(
    new THREE.PlaneGeometry(innerD, innerH),
    new THREE.MeshStandardMaterial({
      map: muralRightTex,
      roughness: 0.62,
      metalness: 0.02,
    }),
  )
  rightMural.rotation.y = -Math.PI / 2
  rightMural.position.set(innerRightX, innerMidY, WT / 2)
  rightMural.receiveShadow = true
  booth.add(rightMural)

  // 5. Vertical portrait slim black-framed LED display on purple panel
  const tvGroup = new THREE.Group()
  const tvW = 0.62
  const tvH = 1.02
  const tvD = 0.036

  const tvChassis = new THREE.Mesh(
    new THREE.BoxGeometry(tvW, tvH, tvD),
    darkMetalMat,
  )
  tvChassis.castShadow = true
  tvGroup.add(tvChassis)

  // Wall mount standoff bracket
  const tvMount = new THREE.Mesh(
    new THREE.BoxGeometry(tvW * 0.45, tvH * 0.45, 0.028),
    darkMetalMat,
  )
  tvMount.position.z = -tvD / 2 - 0.012
  tvGroup.add(tvMount)

  // Glowing glossy display surface
  const tvScreenMat = new THREE.MeshPhysicalMaterial({
    map: screenTex,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.46,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.75,
    clearcoatRoughness: 0.12,
  })
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(tvW - 0.04, tvH - 0.04),
    tvScreenMat,
  )
  tvScreen.position.z = tvD / 2 + 0.002
  tvGroup.add(tvScreen)

  tvGroup.position.set(innerW / 2 - purpleW / 2, 1.63, innerBackZ + 0.052)
  booth.add(tvGroup)

  // 6. Recessed LED downlights + subtle realistic wall-wash glow pools
  const downlightPositions = [
    // Left soffit (3)
    { pos: [-W / 2 + WT + sideSoffitW * 0.55, H - soffitH - 0.002, 0.72], wall: 'left' },
    { pos: [-W / 2 + WT + sideSoffitW * 0.55, H - soffitH - 0.002, 0.0], wall: 'left' },
    { pos: [-W / 2 + WT + sideSoffitW * 0.55, H - soffitH - 0.002, -0.72], wall: 'left' },
    // Back-left soffit (2)
    { pos: [-0.82, H - soffitH - 0.002, -D / 2 + WT + backSoffitD * 0.55], wall: 'back' },
    { pos: [-0.04, H - soffitH - 0.002, -D / 2 + WT + backSoffitD * 0.55], wall: 'back' },
    // Right soffit (3)
    { pos: [W / 2 - WT - sideSoffitW * 0.55, H - soffitH - 0.002, 0.72], wall: 'right' },
    { pos: [W / 2 - WT - sideSoffitW * 0.55, H - soffitH - 0.002, 0.0], wall: 'right' },
    { pos: [W / 2 - WT - sideSoffitW * 0.55, H - soffitH - 0.002, -0.72], wall: 'right' },
  ]

  const washPlanes = []
  const bezelGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.01, 24)
  const bulbGeo = new THREE.CircleGeometry(0.041, 24)
  bulbGeo.rotateX(Math.PI / 2)

  downlightPositions.forEach(({ pos, wall }) => {
    const bezel = new THREE.Mesh(bezelGeo, darkMetalMat)
    bezel.position.set(pos[0], pos[1], pos[2])
    booth.add(bezel)

    const bulb = new THREE.Mesh(bulbGeo, ledEmissiveMat)
    bulb.position.set(pos[0], pos[1] - 0.006, pos[2])
    booth.add(bulb)

    // Soft additive warm light pool washing down the adjacent mural
    if (lightWashTex) {
      const washMat = new THREE.MeshBasicMaterial({
        map: lightWashTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const wash = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.85), washMat)
      if (wall === 'left') {
        wash.rotation.y = Math.PI / 2
        wash.position.set(innerLeftX + 0.004, H - soffitH - 0.92, pos[2])
      } else if (wall === 'right') {
        wash.rotation.y = -Math.PI / 2
        wash.position.set(innerRightX - 0.004, H - soffitH - 0.92, pos[2])
      } else {
        wash.position.set(pos[0], H - soffitH - 0.92, innerBackZ + 0.004)
      }
      booth.add(wash)
      washPlanes.push(washMat)
    }
  })

  // 7. Furniture: Cocktail Table, 2 Molded Bar Stools & Purple Reception Counter
  const cocktailTable = createCocktailTable(glossWhiteFurnitureMat, chromeMat)
  cocktailTable.position.set(-0.56, FH + 0.005, -0.06)
  booth.add(cocktailTable)

  const stoolFront = createBarStool(glossWhiteFurnitureMat, chromeMat)
  stoolFront.position.set(-0.62, FH + 0.005, 0.42)
  stoolFront.rotation.y = Math.PI - 0.25
  booth.add(stoolFront)

  const stoolBack = createBarStool(glossWhiteFurnitureMat, chromeMat)
  stoolBack.position.set(-0.46, FH + 0.005, -0.52)
  stoolBack.rotation.y = 0.28
  booth.add(stoolBack)

  const receptionCounter = createPurpleReceptionCounter(
    purpleCounterMat,
    darkMetalMat,
    logoWhiteMat,
  )
  receptionCounter.position.set(0.9, FH + 0.005, 0.62)
  booth.add(receptionCounter)

  // =========================================================
  // ARCHITECTURAL DIMENSION GUIDES (TOGGLEABLE)
  // =========================================================
  const dimensionsGroup = new THREE.Group()
  dimensionsGroup.visible = false
  dimensionsGroup.add(
    createDimensionGuide(
      [-W / 2, 0.03, D / 2],
      [W / 2, 0.03, D / 2],
      '3.20 m',
      new THREE.Vector3(0, 0, 0.36),
    ),
  )
  dimensionsGroup.add(
    createDimensionGuide(
      [W / 2, 0.03, -D / 2],
      [W / 2, 0.03, D / 2],
      '2.50 m',
      new THREE.Vector3(0.38, 0, 0),
    ),
  )
  dimensionsGroup.add(
    createDimensionGuide(
      [-W / 2, 0, D / 2],
      [-W / 2, H, D / 2],
      '2.62 m',
      new THREE.Vector3(-0.34, 0, 0.14),
    ),
  )
  scene.add(dimensionsGroup)

  // =========================================================
  // LIGHTING RIG (SHOWROOM MODE vs BRIGHT STUDIO MODE)
  // =========================================================
  const hemiLight = new THREE.HemisphereLight(0xf6ecff, 0x3b2a46, 0.65)
  scene.add(hemiLight)

  // Main warm key light casting soft contact shadows
  const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.45)
  keyLight.position.set(2.4, 5.2, 4.4)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(2048, 2048)
  keyLight.shadow.camera.near = 1
  keyLight.shadow.camera.far = 16
  keyLight.shadow.camera.left = -3.4
  keyLight.shadow.camera.right = 3.4
  keyLight.shadow.camera.top = 3.6
  keyLight.shadow.camera.bottom = -1.2
  keyLight.shadow.bias = -0.0005
  keyLight.shadow.radius = 3.2
  scene.add(keyLight)

  // Warm overhead interior booth fill light
  const boothWarmLight = new THREE.PointLight(0xffeed6, 3.8, 7.5, 1.7)
  boothWarmLight.position.set(0.0, 2.38, 0.08)
  boothWarmLight.castShadow = true
  boothWarmLight.shadow.mapSize.set(1024, 1024)
  boothWarmLight.shadow.bias = -0.001
  scene.add(boothWarmLight)

  // Soft electric purple architectural rim light matching eCOM atmosphere
  const purpleRimLight = new THREE.PointLight(0x9333ea, 4.5, 12, 1.4)
  purpleRimLight.position.set(-2.6, 2.9, -2.8)
  scene.add(purpleRimLight)

  const rightFillLight = new THREE.DirectionalLight(0xebd9ff, 0.55)
  rightFillLight.position.set(-3.2, 2.8, 3.0)
  scene.add(rightFillLight)

  function setLightingMode(mode) {
    if (mode === 'studio') {
      scene.background.setHex(0x231833)
      scene.fog.color.setHex(0x231833)
      scene.fog.density = 0.032
      renderer.toneMappingExposure = 1.24
      hemiLight.intensity = 1.18
      keyLight.intensity = 1.8
      boothWarmLight.intensity = 4.6
      purpleRimLight.intensity = 1.8
      rightFillLight.intensity = 0.95
      auraBackdrop.visible = false
      washPlanes.forEach((m) => {
        m.opacity = 0.42
      })
    } else {
      scene.background.setHex(0x130624)
      scene.fog.color.setHex(0x130624)
      scene.fog.density = 0.055
      renderer.toneMappingExposure = 1.08
      hemiLight.intensity = 0.65
      keyLight.intensity = 1.45
      boothWarmLight.intensity = 3.8
      purpleRimLight.intensity = 4.5
      rightFillLight.intensity = 0.55
      auraBackdrop.visible = true
      washPlanes.forEach((m) => {
        m.opacity = 0.72
      })
    }
  }

  function goToPreset(presetKey) {
    const preset = CAMERA_PRESETS[presetKey]
    if (!preset) return
    camAnim.active = true
    camAnim.progress = 0
    camAnim.startPos.copy(camera.position)
    camAnim.endPos.set(...preset.position)
    camAnim.startTarget.copy(controls.target)
    camAnim.endTarget.set(...preset.target)
  }

  function setAutoRotate(enabled) {
    controls.autoRotate = Boolean(enabled)
  }

  function setShowDimensions(visible) {
    dimensionsGroup.visible = Boolean(visible)
  }

  // Resize observer for crisp responsive canvas
  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth
    const h = Math.max(1, container.clientHeight)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  })
  resizeObserver.observe(container)

  // Animation loop
  let rafId = 0
  let lastTime = performance.now()

  function animate(now) {
    rafId = window.requestAnimationFrame(animate)
    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now

    if (camAnim.active) {
      camAnim.progress = Math.min(1, camAnim.progress + dt / camAnim.duration)
      // Smooth cubic ease-out
      const t = 1 - (1 - camAnim.progress) ** 3
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t)
      controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t)
      if (camAnim.progress >= 1) {
        camAnim.active = false
      }
    }

    controls.update()
    renderer.render(scene, camera)
  }

  rafId = window.requestAnimationFrame(animate)

  function dispose() {
    window.cancelAnimationFrame(rafId)
    resizeObserver.disconnect()
    controls.removeEventListener('start', cancelCamAnim)
    controls.dispose()

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((mat) => {
          if (mat.map) mat.map.dispose()
          if (mat.emissiveMap) mat.emissiveMap.dispose()
          mat.dispose()
        })
      }
    })

    envRT.dispose()
    pmrem.dispose()
    renderer.dispose()
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement)
    }
  }

  return {
    goToPreset,
    setAutoRotate,
    setShowDimensions,
    setLightingMode,
    dispose,
  }
}
