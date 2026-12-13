import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import screenPortraitUrl from '../assets/stand3d/screen-portrait.jpg'
import venueFloorplanUrl from '../assets/stand3d/venue-floorplan.jpg'
import wallLeftBackUrl from '../assets/stand3d/wall-left-back.jpg'
import wallRightUrl from '../assets/stand3d/wall-right.jpg'
import {
  AVAILABLE_STANDS,
  OCCUPIED_STANDS,
  STAND_VERSIONS,
  uvToWorld,
  VENUE_CONFIG,
} from '../data/venueStands'
import {
  buildDetailedStandMesh,
  createBoothDimensionsGroup,
} from './boothBuilder'

export const VENUE_CAMERA_PRESETS = {
  expo: {
    label: 'Zona Stands',
    position: [-5.5, 42, 23],
    target: [-5.5, 0, -10.5],
  },
  full: {
    label: 'Plano Completo',
    position: [0, 72, 48],
    target: [0, 0, 3],
  },
  top: {
    label: 'Desde Arriba',
    position: [-5.5, 56, -3],
    target: [-5.5, 0, -11.5],
  },
}

// Local-space camera offsets relative to any stand's center (front = +Z)
export const STAND_CAMERA_PRESETS = {
  frontal: { label: 'Frontal', pos: [0, 1.52, 4.75], target: [0, 1.2, -0.05] },
  left: { label: '3/4 Izquierda', pos: [-3.1, 1.56, 3.65], target: [0.1, 1.18, -0.08] },
  right: { label: '3/4 Derecha', pos: [3.1, 1.56, 3.65], target: [-0.1, 1.18, -0.08] },
  aerial: { label: 'Vista Aérea', pos: [0, 4.1, 3.5], target: [0, 0.9, -0.05] },
  interior: { label: 'Interior', pos: [-0.95, 1.5, 1.85], target: [0.3, 1.18, -0.3] },
  counter: { label: 'Counter', pos: [0.18, 1.65, -0.42], target: [0.82, 0.9, 0.52] },
}

function createBoothFloorTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512)
    grad.addColorStop(0, '#9a826c')
    grad.addColorStop(0.5, '#8c745f')
    grad.addColorStop(1, '#7c6552')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 220; i += 1) {
      const y = Math.random() * 512
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,235,0.03)' : 'rgba(35,22,12,0.032)'
      ctx.fillRect(0, y, 512, 1.5)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createPurplePanelTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const base = ctx.createLinearGradient(0, 0, 0, 1024)
    base.addColorStop(0, '#6a1f8c')
    base.addColorStop(0.5, '#591678')
    base.addColorStop(1, '#4c1168')
    ctx.fillStyle = base
    ctx.fillRect(0, 0, 512, 1024)

    ctx.fillStyle = 'rgba(155, 62, 205, 0.24)'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(512, 0)
    ctx.lineTo(0, 290)
    ctx.closePath()
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createLightWashTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 70, 6, 128, 170, 230)
    grad.addColorStop(0, 'rgba(255, 245, 224, 0.56)')
    grad.addColorStop(0.32, 'rgba(255, 238, 205, 0.24)')
    grad.addColorStop(0.7, 'rgba(255, 232, 195, 0.05)')
    grad.addColorStop(1, 'rgba(255, 232, 195, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 512)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createNumberPinTexture(number, accentColor) {
  const canvas = document.createElement('canvas')
  canvas.width = 160
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (ctx) {
    // Hexagonal yellow badge matching the official venue floor plan + colored glowing outer ring
    const cx = 80
    const cy = 80
    const drawHex = (r) => {
      ctx.beginPath()
      for (let i = 0; i < 6; i += 1) {
        const a = (Math.PI / 3) * i - Math.PI / 2
        const x = cx + Math.cos(a) * r
        const y = cy + Math.sin(a) * r
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
    }

    ctx.shadowColor = accentColor
    ctx.shadowBlur = 20
    drawHex(64)
    ctx.fillStyle = '#180536'
    ctx.fill()
    ctx.lineWidth = 7
    ctx.strokeStyle = accentColor
    ctx.stroke()

    ctx.shadowBlur = 0
    drawHex(52)
    ctx.fillStyle = '#f6e739'
    ctx.fill()

    ctx.fillStyle = '#130526'
    ctx.font = '700 50px "Space Grotesk", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(number), cx, cy + 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createLandmarkLabel(text, accent = '#d8b4fe') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 112
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = 'rgba(13, 4, 30, 0.84)'
    ctx.strokeStyle = accent
    ctx.lineWidth = 4
    const r = 28
    ctx.beginPath()
    ctx.moveTo(r + 8, 12)
    ctx.arcTo(504, 12, 504, 100, r)
    ctx.arcTo(504, 100, 8, 100, r)
    ctx.arcTo(8, 100, 8, 12, r)
    ctx.arcTo(8, 12, 504, 12, r)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = '700 38px "Space Grotesk", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 256, 58)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }),
  )
  sprite.scale.set(6.8, 1.5, 1)
  return sprite
}

function disposeObjectTree(root) {
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach((mat) => {
        if (mat.userData?.shared) return
        if (mat.map && !mat.map.userData?.shared) mat.map.dispose()
        if (mat.emissiveMap && !mat.emissiveMap.userData?.shared) {
          mat.emissiveMap.dispose()
        }
        mat.dispose()
      })
    }
  })
}

export function initVenueScene(
  container,
  { onHoverStand, onSelectStand, onSelectOccupied, onInteract } = {},
) {
  const { planeWidth: PW, planeDepth: PD } = VENUE_CONFIG

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0d031c)
  scene.fog = new THREE.FogExp2(0x0d031c, 0.0055)

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.15,
    260,
  )
  camera.position.set(...VENUE_CAMERA_PRESETS.expo.position)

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

  const pmrem = new THREE.PMREMGenerator(renderer)
  const roomEnv = new RoomEnvironment()
  const envRT = pmrem.fromScene(roomEnv, 0.04)
  scene.environment = envRT.texture
  scene.environmentIntensity = 0.45
  roomEnv.dispose()

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(...VENUE_CAMERA_PRESETS.expo.target)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.minDistance = 10
  controls.maxDistance = 125
  controls.maxPolarAngle = Math.PI / 2 - 0.04
  controls.minPolarAngle = 0.08
  controls.autoRotate = false
  controls.autoRotateSpeed = 0.5
  controls.update()

  // Smooth camera transition
  const camAnim = {
    active: false,
    progress: 0,
    duration: 1.05,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
  }

  function animateCamera(posVec, targetVec, duration = 0.95) {
    camAnim.active = true
    camAnim.progress = 0
    camAnim.duration = duration
    camAnim.startPos.copy(camera.position)
    camAnim.endPos.copy(posVec)
    camAnim.startTarget.copy(controls.target)
    camAnim.endTarget.copy(targetVec)
  }

  controls.addEventListener('start', () => {
    camAnim.active = false
    if (onInteract) onInteract()
  })

  // =========================================================
  // SHARED TEXTURES & MATERIALS (MARKED shared FOR SAFE DISPOSAL)
  // =========================================================
  const loader = new THREE.TextureLoader()
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  function loadSharedTex(url) {
    const tex = loader.load(url)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = maxAniso
    tex.userData.shared = true
    return tex
  }

  const floorplanTex = loadSharedTex(venueFloorplanUrl)
  const muralLeftTex = loadSharedTex(wallLeftBackUrl)
  muralLeftTex.repeat.set(0.46, 1)
  muralLeftTex.offset.set(0, 0)

  const muralBackTex = loadSharedTex(wallLeftBackUrl)
  muralBackTex.repeat.set(0.54, 1)
  muralBackTex.offset.set(0.46, 0)

  const muralRightTex = loadSharedTex(wallRightUrl)
  const screenTex = loadSharedTex(screenPortraitUrl)
  const boothFloorTex = createBoothFloorTexture()
  boothFloorTex.userData.shared = true
  const purplePanelTex = createPurplePanelTexture()
  purplePanelTex.userData.shared = true
  const lightWashTex = createLightWashTexture()
  lightWashTex.userData.shared = true

  function markShared(mat) {
    mat.userData.shared = true
    return mat
  }

  const sharedAssets = {
    matteWhiteMat: markShared(
      new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.62, metalness: 0.02 }),
    ),
    glossWhiteFurnitureMat: markShared(
      new THREE.MeshPhysicalMaterial({
        color: 0xf9f8f5,
        roughness: 0.22,
        metalness: 0.02,
        clearcoat: 0.55,
        clearcoatRoughness: 0.16,
      }),
    ),
    chromeMat: markShared(
      new THREE.MeshStandardMaterial({ color: 0xe6e8ec, metalness: 0.94, roughness: 0.15 }),
    ),
    darkMetalMat: markShared(
      new THREE.MeshStandardMaterial({ color: 0x262328, metalness: 0.42, roughness: 0.48 }),
    ),
    boothFloorMat: markShared(
      new THREE.MeshStandardMaterial({ map: boothFloorTex, roughness: 0.34, metalness: 0.06 }),
    ),
    purpleCounterMat: markShared(
      new THREE.MeshStandardMaterial({ color: 0x5c187d, roughness: 0.44, metalness: 0.06 }),
    ),
    purpleWallMat: markShared(
      new THREE.MeshStandardMaterial({ map: purplePanelTex, roughness: 0.56, metalness: 0.04 }),
    ),
    logoWhiteMat: markShared(
      new THREE.MeshStandardMaterial({ color: 0xf2ede3, roughness: 0.3, metalness: 0.05 }),
    ),
    ledEmissiveMat: markShared(
      new THREE.MeshStandardMaterial({
        color: 0xfff6e8,
        emissive: 0xffeccf,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
    ),
    muralLeftTex,
    muralBackTex,
    muralRightTex,
    screenTex,
    lightWashTex,
  }

  // =========================================================
  // VENUE FLOOR PLAN & 3D ARCHITECTURAL LANDMARKS
  // =========================================================
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    new THREE.MeshStandardMaterial({ color: 0x0b0218, roughness: 0.92 }),
  )
  outerGround.rotation.x = -Math.PI / 2
  outerGround.position.y = -0.08
  scene.add(outerGround)

  const planPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(PW, PD),
    new THREE.MeshStandardMaterial({
      map: floorplanTex,
      roughness: 0.72,
      metalness: 0.04,
    }),
  )
  planPlane.rotation.x = -Math.PI / 2
  planPlane.receiveShadow = true
  scene.add(planPlane)

  // Architectural 3D landmarks giving clear spatial orientation inside the establishment
  const landmarksGroup = new THREE.Group()
  scene.add(landmarksGroup)

  // 1. Main Auditorium Stage ("Tarima 10x4") + twin 3x2 LED screens
  const stagePos = uvToWorld(0.537, 0.835)
  const mainStage = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.85, 4.3),
    new THREE.MeshStandardMaterial({ color: 0x4b3b8c, roughness: 0.5, metalness: 0.15 }),
  )
  mainStage.position.set(stagePos.x, 0.425, stagePos.z)
  mainStage.castShadow = true
  mainStage.receiveShadow = true
  landmarksGroup.add(mainStage)

  const stageBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 3.6, 0.25),
    new THREE.MeshStandardMaterial({
      color: 0x2a0b5e,
      emissive: 0x5b18b8,
      emissiveIntensity: 0.42,
      roughness: 0.4,
    }),
  )
  stageBackdrop.position.set(stagePos.x, 2.2, stagePos.z + 2.05)
  landmarksGroup.add(stageBackdrop)

  const sideScreenMat = new THREE.MeshStandardMaterial({
    color: 0xe9d5ff,
    emissive: 0x9333ea,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  })
  const screenL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.1, 0.18), sideScreenMat)
  screenL.position.set(stagePos.x - 7.8, 2.2, stagePos.z + 1.2)
  const screenR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.1, 0.18), sideScreenMat)
  screenR.position.set(stagePos.x + 7.8, 2.2, stagePos.z + 1.2)
  landmarksGroup.add(screenL, screenR)

  const stageLabel = createLandmarkLabel('TARIMA PRINCIPAL · 10×4 m', '#c084fc')
  stageLabel.position.set(stagePos.x, 5.1, stagePos.z + 1.2)
  landmarksGroup.add(stageLabel)

  // 2. Circular DJ Stage ("TARIMA 1X1 DJ") + 8 round lounge tables around it
  const djPos = uvToWorld(0.434, 0.278)
  const djBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.95, 0.55, 40),
    new THREE.MeshStandardMaterial({ color: 0x2c2044, roughness: 0.45, metalness: 0.3 }),
  )
  djBase.position.set(djPos.x, 0.275, djPos.z)
  djBase.castShadow = true
  djBase.receiveShadow = true
  landmarksGroup.add(djBase)

  const djRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.82, 0.08, 12, 48),
    new THREE.MeshStandardMaterial({
      color: 0xe9d5ff,
      emissive: 0xa855f7,
      emissiveIntensity: 1.6,
    }),
  )
  djRing.rotation.x = Math.PI / 2
  djRing.position.set(djPos.x, 0.56, djPos.z)
  landmarksGroup.add(djRing)

  const djDesk = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.05, 0.72),
    sharedAssets.purpleCounterMat,
  )
  djDesk.position.set(djPos.x, 1.07, djPos.z)
  djDesk.castShadow = true
  landmarksGroup.add(djDesk)

  const djLabel = createLandmarkLabel('TARIMA DJ', '#e9d5ff')
  djLabel.position.set(djPos.x, 3.2, djPos.z)
  djLabel.scale.set(4.1, 0.95, 1)
  landmarksGroup.add(djLabel)

  // 8 miniature lounge bistro tables in the top plaza matching the floor plan
  const loungeTableUVs = [
    [0.391, 0.207],
    [0.405, 0.201],
    [0.419, 0.193],
    [0.432, 0.204],
    [0.391, 0.227],
    [0.406, 0.221],
    [0.419, 0.215],
    [0.433, 0.224],
  ]
  const miniTopGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.06, 20)
  const miniLegGeo = new THREE.CylinderGeometry(0.05, 0.14, 0.85, 12)
  const miniTopMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.35 })
  loungeTableUVs.forEach(([tu, tv]) => {
    const p = uvToWorld(tu, tv)
    const leg = new THREE.Mesh(miniLegGeo, sharedAssets.chromeMat)
    leg.position.set(p.x, 0.425, p.z)
    const top = new THREE.Mesh(miniTopGeo, miniTopMat)
    top.position.set(p.x, 0.88, p.z)
    top.castShadow = true
    landmarksGroup.add(leg, top)
  })

  // 3. Entrance & Exit glowing markers
  const entrancePos = uvToWorld(0.733, 0.605)
  const entranceArch = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.12, 12, 32, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x9333ea,
      emissiveIntensity: 1.8,
    }),
  )
  entranceArch.position.set(entrancePos.x, 0.1, entrancePos.z)
  entranceArch.rotation.y = -0.35
  landmarksGroup.add(entranceArch)

  const entranceLabel = createLandmarkLabel('ENTRADA ↑', '#67d8ea')
  entranceLabel.position.set(entrancePos.x, 3.6, entrancePos.z)
  entranceLabel.scale.set(4.6, 1.05, 1)
  landmarksGroup.add(entranceLabel)

  const exitPos = uvToWorld(0.296, 0.648)
  const exitLabel = createLandmarkLabel('SALIDA', '#f9a8d4')
  exitLabel.position.set(exitPos.x, 2.8, exitPos.z)
  exitLabel.scale.set(3.6, 0.85, 1)
  landmarksGroup.add(exitLabel)

  // =========================================================
  // ALL 29 OCCUPIED (RED) & 27 AVAILABLE (NUMBERED) 3D STANDS
  // =========================================================
  const standsMapGroup = new THREE.Group()
  scene.add(standsMapGroup)

  const pickables = [] // Meshes registered for Raycaster click & hover
  const availableEntries = new Map() // standId -> { stand, group, baseMat, rimMat, pin, pos }

  // Occupied red booths
  const occupiedBodyMat = new THREE.MeshStandardMaterial({
    color: 0xbd1b27,
    roughness: 0.46,
    metalness: 0.12,
    transparent: true,
    opacity: 0.88,
  })
  const occupiedRimMat = new THREE.MeshStandardMaterial({
    color: 0xff6b72,
    emissive: 0xef233c,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  })

  OCCUPIED_STANDS.forEach((occ) => {
    const pos = uvToWorld(occ.u, occ.v)
    const g = new THREE.Group()
    g.position.set(pos.x, 0.02, pos.z)
    g.rotation.y = occ.yaw

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(occ.w, 2.25, occ.d),
      occupiedBodyMat,
    )
    body.position.y = 1.125
    body.castShadow = true
    body.receiveShadow = true
    body.userData = { kind: 'occupied', standId: occ.id }
    g.add(body)
    pickables.push(body)

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(occ.w + 0.05, 0.09, occ.d + 0.05),
      occupiedRimMat,
    )
    cap.position.y = 2.28
    g.add(cap)

    standsMapGroup.add(g)
  })

  // Available numbered stands (miniature 3D architectural booths + glowing footprint + floating hex pin)
  AVAILABLE_STANDS.forEach((stand) => {
    const version = STAND_VERSIONS[stand.defaultVersion]
    const pos = uvToWorld(stand.u, stand.v)
    const { width: W, depth: D, height: H } = version

    const g = new THREE.Group()
    g.position.set(pos.x, 0.02, pos.z)
    g.rotation.y = stand.yaw

    const baseMat = new THREE.MeshStandardMaterial({
      color: version.colorInt,
      emissive: version.colorInt,
      emissiveIntensity: 0.22,
      roughness: 0.38,
      metalness: 0.1,
      transparent: true,
      opacity: 0.96,
    })

    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: version.colorInt,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      transparent: true,
      opacity: 1,
    })

    // Base glowing footprint pad
    const floorPad = new THREE.Mesh(new THREE.BoxGeometry(W, 0.14, D), baseMat)
    floorPad.position.y = 0.07
    floorPad.receiveShadow = true
    g.add(floorPad)

    // Miniature 3D architectural U-frame or L-frame walls matching its version
    const wallT = 0.12
    const wallH = H - 0.14
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, wallT), rimMat)
    backWall.position.set(0, 0.14 + wallH / 2, -D / 2 + wallT / 2)
    backWall.castShadow = true
    g.add(backWall)

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, D), rimMat)
    rightWall.position.set(W / 2 - wallT / 2, 0.14 + wallH / 2, 0)
    rightWall.castShadow = true
    g.add(rightWall)

    if (stand.defaultVersion !== 'esquina') {
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, D), rimMat)
      leftWall.position.set(-W / 2 + wallT / 2, 0.14 + wallH / 2, 0)
      leftWall.castShadow = true
      g.add(leftWall)
    }

    // Mini purple counter accent inside preview booth
    const miniCounter = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.32, 0.92, D * 0.22),
      sharedAssets.purpleCounterMat,
    )
    miniCounter.position.set(W * 0.24, 0.6, D * 0.24)
    g.add(miniCounter)

    // Invisible clean hit-box covering the full booth volume for effortless clicking/touching
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.2, H + 0.5, D + 0.2),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    hitMesh.position.y = H / 2
    hitMesh.userData = { kind: 'available', standId: stand.id }
    g.add(hitMesh)
    pickables.push(hitMesh)

    // Crisp floating hexagonal yellow number pin directly above the stand
    const pinTex = createNumberPinTexture(stand.number, version.colorHex)
    const pinMat = new THREE.SpriteMaterial({
      map: pinTex,
      transparent: true,
      depthTest: false,
    })
    const pin = new THREE.Sprite(pinMat)
    pin.position.set(0, H + 1.25, 0)
    pin.scale.set(2.35, 2.35, 1)
    pin.userData = { kind: 'available', standId: stand.id }
    g.add(pin)
    pickables.push(pin)

    standsMapGroup.add(g)
    availableEntries.set(stand.id, {
      stand,
      group: g,
      baseMat,
      rimMat,
      pin,
      pos,
    })
  })

  // =========================================================
  // ACTIVE DETAILED 3D STAND CONTAINER (SPAWNED ON CLICK!)
  // =========================================================
  const activeStandAnchor = new THREE.Group()
  scene.add(activeStandAnchor)

  let activeStandId = null
  let activeVersionId = 'clasico'
  let activeWashMats = []
  let activeDimsGroup = null
  let showDimensionsState = false
  let lightingModeState = 'showroom'
  let filterTypeState = 'all'
  let hoveredStandId = null

  // =========================================================
  // LIGHTING RIG
  // =========================================================
  const hemiLight = new THREE.HemisphereLight(0xf6ecff, 0x2c1b44, 0.85)
  scene.add(hemiLight)

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.35)
  keyLight.position.set(22, 48, 30)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(2048, 2048)
  keyLight.shadow.camera.near = 2
  keyLight.shadow.camera.far = 140
  keyLight.shadow.camera.left = -48
  keyLight.shadow.camera.right = 48
  keyLight.shadow.camera.top = 48
  keyLight.shadow.camera.bottom = -48
  keyLight.shadow.bias = -0.0005
  scene.add(keyLight)

  const fillLight = new THREE.DirectionalLight(0xd8b4fe, 0.55)
  fillLight.position.set(-28, 32, -18)
  scene.add(fillLight)

  // Dedicated warm interior booth light that teleports right above whichever stand is selected!
  const focusedBoothLight = new THREE.PointLight(0xffeed6, 0, 9.5, 1.6)
  focusedBoothLight.castShadow = true
  focusedBoothLight.shadow.mapSize.set(1024, 1024)
  focusedBoothLight.shadow.bias = -0.001
  scene.add(focusedBoothLight)

  const focusedPurpleRim = new THREE.PointLight(0x9333ea, 0, 14, 1.4)
  scene.add(focusedPurpleRim)

  function clearActiveStand() {
    if (activeStandId) {
      const prevEntry = availableEntries.get(activeStandId)
      if (prevEntry) prevEntry.group.visible = true
    }
    while (activeStandAnchor.children.length > 0) {
      const child = activeStandAnchor.children[0]
      activeStandAnchor.remove(child)
      disposeObjectTree(child)
    }
    activeWashMats = []
    activeDimsGroup = null
  }

  function mountDetailedStandAt(stand, versionId) {
    clearActiveStand()
    const entry = availableEntries.get(stand.id)
    if (entry) entry.group.visible = false

    const { group, washMaterials } = buildDetailedStandMesh(versionId, sharedAssets)
    activeWashMats = washMaterials
    activeWashMats.forEach((m) => {
      m.opacity = lightingModeState === 'studio' ? 0.42 : 0.7
    })

    activeStandAnchor.position.set(entry.pos.x, 0.02, entry.pos.z)
    activeStandAnchor.rotation.y = stand.yaw
    activeStandAnchor.add(group)

    activeDimsGroup = createBoothDimensionsGroup(versionId)
    activeDimsGroup.visible = showDimensionsState
    activeStandAnchor.add(activeDimsGroup)

    // Teleport dedicated studio lights right onto this stand inside the venue!
    focusedBoothLight.position.set(entry.pos.x, 2.45, entry.pos.z)
    focusedBoothLight.intensity = lightingModeState === 'studio' ? 4.8 : 3.9

    const rimOffset = new THREE.Vector3(-2.4, 3.0, -2.5).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      stand.yaw,
    )
    focusedPurpleRim.position.set(
      entry.pos.x + rimOffset.x,
      rimOffset.y,
      entry.pos.z + rimOffset.z,
    )
    focusedPurpleRim.intensity = lightingModeState === 'studio' ? 1.8 : 4.2
  }

  function flyToStandPreset(presetKey, duration = 1.05) {
    if (!activeStandId) return
    const entry = availableEntries.get(activeStandId)
    const preset = STAND_CAMERA_PRESETS[presetKey] || STAND_CAMERA_PRESETS.frontal
    if (!entry) return

    const up = new THREE.Vector3(0, 1, 0)
    const worldPos = new THREE.Vector3(...preset.pos)
      .applyAxisAngle(up, entry.stand.yaw)
      .add(new THREE.Vector3(entry.pos.x, 0.02, entry.pos.z))
    const worldTarget = new THREE.Vector3(...preset.target)
      .applyAxisAngle(up, entry.stand.yaw)
      .add(new THREE.Vector3(entry.pos.x, 0.02, entry.pos.z))

    animateCamera(worldPos, worldTarget, duration)
  }

  function applyFilterStyles() {
    availableEntries.forEach((entry) => {
      const matches =
        filterTypeState === 'all' || entry.stand.defaultVersion === filterTypeState
      const isHovered = hoveredStandId === entry.stand.id
      entry.baseMat.opacity = matches ? 0.96 : 0.2
      entry.baseMat.emissiveIntensity = isHovered ? 0.85 : matches ? 0.28 : 0.04
      entry.rimMat.opacity = matches ? 1 : 0.25
      entry.rimMat.emissiveIntensity = isHovered ? 0.95 : matches ? 0.42 : 0.05
      entry.pin.material.opacity = matches ? 1 : 0.22
      const s = isHovered ? 2.85 : matches ? 2.35 : 1.7
      entry.pin.scale.set(s, s, 1)
    })
  }

  function selectStand(standId, requestedVersion) {
    const entry = availableEntries.get(standId)
    if (!entry) return

    activeStandId = standId
    activeVersionId = requestedVersion || entry.stand.defaultVersion
    hoveredStandId = null
    applyFilterStyles()

    // Hide all floating pins slightly when zoomed into a stand so view stays ultra-clean
    availableEntries.forEach((item) => {
      item.pin.visible = false
    })
    landmarksGroup.children.forEach((child) => {
      if (child.isSprite) child.visible = false
    })

    mountDetailedStandAt(entry.stand, activeVersionId)

    controls.minDistance = 1.15
    controls.maxDistance = 15.5
    controls.maxPolarAngle = Math.PI / 2 - 0.03

    flyToStandPreset('frontal', 1.15)
  }

  function exitStand(venuePresetKey = 'expo') {
    clearActiveStand()
    activeStandId = null
    focusedBoothLight.intensity = 0
    focusedPurpleRim.intensity = 0

    availableEntries.forEach((item) => {
      item.pin.visible = true
    })
    landmarksGroup.children.forEach((child) => {
      if (child.isSprite) child.visible = true
    })

    controls.minDistance = 10
    controls.maxDistance = 125
    controls.maxPolarAngle = Math.PI / 2 - 0.05

    applyFilterStyles()
    const vp = VENUE_CAMERA_PRESETS[venuePresetKey] || VENUE_CAMERA_PRESETS.expo
    animateCamera(
      new THREE.Vector3(...vp.position),
      new THREE.Vector3(...vp.target),
      1.05,
    )
  }

  function setStandVersion(versionId) {
    if (!activeStandId || !STAND_VERSIONS[versionId]) return
    const entry = availableEntries.get(activeStandId)
    if (!entry) return
    activeVersionId = versionId
    mountDetailedStandAt(entry.stand, versionId)
  }

  function goToVenuePreset(presetKey) {
    const vp = VENUE_CAMERA_PRESETS[presetKey]
    if (!vp) return
    animateCamera(
      new THREE.Vector3(...vp.position),
      new THREE.Vector3(...vp.target),
      0.95,
    )
  }

  function setLightingMode(mode) {
    lightingModeState = mode
    if (mode === 'studio') {
      scene.background.setHex(0x1f1430)
      scene.fog.color.setHex(0x1f1430)
      scene.fog.density = 0.0028
      renderer.toneMappingExposure = 1.24
      hemiLight.intensity = 1.22
      keyLight.intensity = 1.75
      if (activeStandId) {
        focusedBoothLight.intensity = 4.8
        focusedPurpleRim.intensity = 1.8
      }
      activeWashMats.forEach((m) => {
        m.opacity = 0.42
      })
    } else {
      scene.background.setHex(0x0d031c)
      scene.fog.color.setHex(0x0d031c)
      scene.fog.density = 0.0055
      renderer.toneMappingExposure = 1.08
      hemiLight.intensity = 0.85
      keyLight.intensity = 1.35
      if (activeStandId) {
        focusedBoothLight.intensity = 3.9
        focusedPurpleRim.intensity = 4.2
      }
      activeWashMats.forEach((m) => {
        m.opacity = 0.7
      })
    }
  }

  function setShowDimensions(visible) {
    showDimensionsState = Boolean(visible)
    if (activeDimsGroup) activeDimsGroup.visible = showDimensionsState
  }

  function setFilter(filterType) {
    filterTypeState = filterType
    applyFilterStyles()
  }

  function setAutoRotate(enabled) {
    controls.autoRotate = Boolean(enabled)
  }

  // =========================================================
  // RAYCASTING (HOVER + CLICK WITHOUT CONFLICTING WITH DRAG)
  // =========================================================
  const raycaster = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  let pointerDownPos = null

  function getHitAtClientPos(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect()
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(ndc, camera)
    const hits = raycaster.intersectObjects(pickables, false)
    for (let i = 0; i < hits.length; i += 1) {
      const obj = hits[i].object
      if (obj.parent && obj.parent.visible) {
        return obj.userData
      }
    }
    return null
  }

  function handlePointerDown(event) {
    pointerDownPos = { x: event.clientX, y: event.clientY }
  }

  function handlePointerMove(event) {
    if (activeStandId) {
      renderer.domElement.style.cursor = 'grab'
      if (onHoverStand) onHoverStand(null)
      return
    }

    const hit = getHitAtClientPos(event.clientX, event.clientY)
    if (!hit) {
      if (hoveredStandId !== null) {
        hoveredStandId = null
        applyFilterStyles()
      }
      renderer.domElement.style.cursor = 'grab'
      if (onHoverStand) onHoverStand(null)
      return
    }

    if (hit.kind === 'available') {
      if (hoveredStandId !== hit.standId) {
        hoveredStandId = hit.standId
        applyFilterStyles()
      }
      renderer.domElement.style.cursor = 'pointer'
      const entry = availableEntries.get(hit.standId)
      if (entry && onHoverStand) {
        onHoverStand({
          kind: 'available',
          stand: entry.stand,
          x: event.clientX,
          y: event.clientY,
        })
      }
    } else if (hit.kind === 'occupied') {
      if (hoveredStandId !== null) {
        hoveredStandId = null
        applyFilterStyles()
      }
      renderer.domElement.style.cursor = 'not-allowed'
      if (onHoverStand) {
        onHoverStand({
          kind: 'occupied',
          x: event.clientX,
          y: event.clientY,
        })
      }
    }
  }

  function handlePointerUp(event) {
    if (!pointerDownPos) return
    const dist = Math.hypot(
      event.clientX - pointerDownPos.x,
      event.clientY - pointerDownPos.y,
    )
    pointerDownPos = null
    if (dist > 6 || activeStandId) return

    const hit = getHitAtClientPos(event.clientX, event.clientY)
    if (!hit) return

    if (hit.kind === 'available') {
      const entry = availableEntries.get(hit.standId)
      if (entry && onSelectStand) {
        onSelectStand(entry.stand)
      }
    } else if (hit.kind === 'occupied' && onSelectOccupied) {
      onSelectOccupied()
    }
  }

  function handlePointerLeave() {
    if (hoveredStandId !== null) {
      hoveredStandId = null
      applyFilterStyles()
    }
    if (onHoverStand) onHoverStand(null)
  }

  const domEl = renderer.domElement
  domEl.addEventListener('pointerdown', handlePointerDown)
  domEl.addEventListener('pointermove', handlePointerMove)
  domEl.addEventListener('pointerup', handlePointerUp)
  domEl.addEventListener('pointerleave', handlePointerLeave)

  // Resize observer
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
      // Smooth ease-in-out cubic for cinematic flight
      const p = camAnim.progress
      const t = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2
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
    domEl.removeEventListener('pointerdown', handlePointerDown)
    domEl.removeEventListener('pointermove', handlePointerMove)
    domEl.removeEventListener('pointerup', handlePointerUp)
    domEl.removeEventListener('pointerleave', handlePointerLeave)
    controls.dispose()

    clearActiveStand()
    disposeObjectTree(scene)

    Object.values(sharedAssets).forEach((item) => {
      if (item && typeof item.dispose === 'function') item.dispose()
    })
    floorplanTex.dispose()
    envRT.dispose()
    pmrem.dispose()
    renderer.dispose()
    if (domEl.parentNode === container) {
      container.removeChild(domEl)
    }
  }

  return {
    selectStand,
    exitStand,
    setStandVersion,
    goToStandPreset: (key) => flyToStandPreset(key, 0.85),
    goToVenuePreset,
    setFilter,
    setAutoRotate,
    setShowDimensions,
    setLightingMode,
    dispose,
  }
}
