import * as THREE from 'three'
import { STAND_VERSIONS } from '../data/venueStands'

function createStylizedELogoMesh(material) {
  const group = new THREE.Group()
  const depth = 0.009
  const w = 0.48
  const h = 0.37

  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 768
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 768)
    ctx.strokeStyle = '#f2ede3'
    ctx.lineWidth = 86
    ctx.lineCap = 'butt'
    ctx.lineJoin = 'round'

    const left = 195
    const right = 825
    const top = 165
    const bottom = 605
    const rad = 148

    ctx.beginPath()
    ctx.moveTo(right - 42, top + 64)
    ctx.quadraticCurveTo(right + 16, top, right - 125, top)
    ctx.lineTo(left + rad, top)
    ctx.quadraticCurveTo(left, top, left, top + rad)
    ctx.lineTo(left, bottom - rad)
    ctx.quadraticCurveTo(left, bottom, left + rad, bottom)
    ctx.lineTo(right - 18, bottom)
    ctx.stroke()

    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(left + 42, bottom - 48)
    ctx.lineTo(right - 36, top + 62)
    ctx.stroke()
  }

  const alphaTex = new THREE.CanvasTexture(canvas)
  alphaTex.colorSpace = THREE.SRGBColorSpace
  alphaTex.anisotropy = 8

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

  const planeGeo = new THREE.PlaneGeometry(w + 0.068, h + 0.068)
  const backShadow = new THREE.Mesh(planeGeo, shadowMat)
  backShadow.position.set(0.005, -0.006, 0.001)
  group.add(backShadow)

  const layers = 6
  for (let i = 0; i < layers; i += 1) {
    const layer = new THREE.Mesh(planeGeo, frontMat)
    layer.position.z = 0.002 + (i / layers) * depth
    group.add(layer)
  }

  return group
}

function createFasciaBrandTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 0)
    grad.addColorStop(0, '#3a0b6c')
    grad.addColorStop(0.5, '#6d1ee8')
    grad.addColorStop(1, '#3a0b6c')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 1024, 160)

    ctx.fillStyle = '#ffffff'
    ctx.font = '700 66px "Space Grotesk", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('eCOM 2027  ·  PREMIUM', 512, 82)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function createCocktailTable(whiteMat, chromeMat) {
  const table = new THREE.Group()

  const basePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.24, 0.008),
    new THREE.Vector2(0.215, 0.015),
    new THREE.Vector2(0.065, 0.026),
    new THREE.Vector2(0.03, 0.034),
    new THREE.Vector2(0.0, 0.034),
  ]
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePoints, 40), chromeMat)
  baseMesh.castShadow = true
  baseMesh.receiveShadow = true
  table.add(baseMesh)

  const poleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.028, 0.96, 24),
    chromeMat,
  )
  poleMesh.position.y = 0.51
  poleMesh.castShadow = true
  table.add(poleMesh)

  const collarMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.038, 0.032, 24),
    chromeMat,
  )
  collarMesh.position.y = 0.985
  table.add(collarMesh)

  const topPoints = [
    new THREE.Vector2(0.0, 0.995),
    new THREE.Vector2(0.315, 0.995),
    new THREE.Vector2(0.33, 1.002),
    new THREE.Vector2(0.33, 1.022),
    new THREE.Vector2(0.318, 1.03),
    new THREE.Vector2(0.0, 1.03),
  ]
  const topMesh = new THREE.Mesh(new THREE.LatheGeometry(topPoints, 44), whiteMat)
  topMesh.castShadow = true
  topMesh.receiveShadow = true
  table.add(topMesh)

  return table
}

function createBarStool(whiteMat, chromeMat) {
  const stool = new THREE.Group()

  const basePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.205, 0.0),
    new THREE.Vector2(0.205, 0.008),
    new THREE.Vector2(0.18, 0.015),
    new THREE.Vector2(0.056, 0.025),
    new THREE.Vector2(0.028, 0.03),
    new THREE.Vector2(0.0, 0.03),
  ]
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePoints, 36), chromeMat)
  baseMesh.castShadow = true
  baseMesh.receiveShadow = true
  stool.add(baseMesh)

  const lowerCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.41, 20),
    chromeMat,
  )
  lowerCol.position.y = 0.235
  lowerCol.castShadow = true
  stool.add(lowerCol)

  const upperCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.019, 0.34, 18),
    chromeMat,
  )
  upperCol.position.y = 0.555
  upperCol.castShadow = true
  stool.add(upperCol)

  const footCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.31, 0.13),
    new THREE.Vector3(-0.15, 0.31, 0.17),
    new THREE.Vector3(0.0, 0.31, 0.19),
    new THREE.Vector3(0.15, 0.31, 0.17),
    new THREE.Vector3(0.14, 0.31, 0.13),
  ])
  stool.add(
    new THREE.Mesh(new THREE.TubeGeometry(footCurve, 22, 0.0085, 10, false), chromeMat),
  )

  const strutGeo = new THREE.CylinderGeometry(0.0075, 0.0075, 0.18, 10)
  strutGeo.rotateX(Math.PI / 2)
  const strut = new THREE.Mesh(strutGeo, chromeMat)
  strut.position.set(0, 0.31, 0.09)
  stool.add(strut)

  const mount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.056, 0.028, 18),
    chromeMat,
  )
  mount.position.y = 0.7
  stool.add(mount)

  const seatShape = new THREE.Shape()
  const sw = 0.185
  const sd = 0.165
  const sr = 0.052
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
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.011,
    bevelSegments: 4,
    curveSegments: 16,
  })
  seatGeo.rotateX(-Math.PI / 2)
  const seatMesh = new THREE.Mesh(seatGeo, whiteMat)
  seatMesh.position.y = 0.715
  seatMesh.castShadow = true
  seatMesh.receiveShadow = true
  stool.add(seatMesh)

  const backRadius = 0.188
  const backHeight = 0.185
  const backArc = Math.PI * 0.76
  const backOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(
      backRadius,
      backRadius * 0.96,
      backHeight,
      28,
      1,
      true,
      Math.PI - backArc / 2,
      backArc,
    ),
    whiteMat,
  )
  const backInnerMat = whiteMat.clone()
  backInnerMat.side = THREE.BackSide
  const backInner = new THREE.Mesh(
    new THREE.CylinderGeometry(
      backRadius - 0.02,
      backRadius * 0.96 - 0.02,
      backHeight,
      28,
      1,
      true,
      Math.PI - backArc / 2,
      backArc,
    ),
    backInnerMat,
  )

  const backGroup = new THREE.Group()
  backOuter.castShadow = true
  backGroup.add(backOuter, backInner)
  backGroup.position.set(0, 0.82, 0.015)
  backGroup.rotation.x = -0.06
  stool.add(backGroup)

  return stool
}

function createLoungeSofa(chromeMat) {
  const sofa = new THREE.Group()
  const fabricMat = new THREE.MeshStandardMaterial({
    color: 0x2d5e66,
    roughness: 0.82,
    metalness: 0.02,
  })

  // Low modern 2-seater sofa base & cushion
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.58), fabricMat)
  seat.position.y = 0.29
  seat.castShadow = true
  seat.receiveShadow = true
  sofa.add(seat)

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.14), fabricMat)
  back.position.set(0, 0.56, -0.22)
  back.castShadow = true
  sofa.add(back)

  const armGeo = new THREE.BoxGeometry(0.12, 0.34, 0.58)
  const leftArm = new THREE.Mesh(armGeo, fabricMat)
  leftArm.position.set(-0.54, 0.44, 0)
  leftArm.castShadow = true
  const rightArm = new THREE.Mesh(armGeo, fabricMat)
  rightArm.position.set(0.54, 0.44, 0)
  rightArm.castShadow = true
  sofa.add(leftArm, rightArm)

  // Slim metallic legs
  const legGeo = new THREE.CylinderGeometry(0.014, 0.01, 0.17, 12)
  const legCoords = [
    [-0.5, 0.085, 0.22],
    [0.5, 0.085, 0.22],
    [-0.5, 0.085, -0.22],
    [0.5, 0.085, -0.22],
  ]
  legCoords.forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, chromeMat)
    leg.position.set(lx, ly, lz)
    sofa.add(leg)
  })

  return sofa
}

function createPurpleReceptionCounter(
  purpleMat,
  darkPlinthMat,
  logoMat,
  { width = 0.98, depth = 0.5, height = 0.9, hasLedStrip = false } = {},
) {
  const counter = new THREE.Group()
  const plinthH = 0.055
  const panelT = 0.044

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, plinthH, depth - 0.06),
    darkPlinthMat,
  )
  plinth.position.y = plinthH / 2
  plinth.castShadow = true
  plinth.receiveShadow = true
  counter.add(plinth)

  if (hasLedStrip) {
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.03, 0.016, depth - 0.03),
      new THREE.MeshStandardMaterial({
        color: 0xe9d5ff,
        emissive: 0xb06cff,
        emissiveIntensity: 2.2,
      }),
    )
    ledStrip.position.y = plinthH + 0.008
    counter.add(ledStrip)
  }

  const bodyY = plinthH
  const frontPanel = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, panelT),
    purpleMat,
  )
  frontPanel.position.set(0, bodyY + height / 2, depth / 2 - panelT / 2)
  frontPanel.castShadow = true
  frontPanel.receiveShadow = true
  counter.add(frontPanel)

  const logoRelief = createStylizedELogoMesh(logoMat)
  const logoScale = Math.min(1, width / 0.98)
  logoRelief.scale.setScalar(logoScale)
  logoRelief.position.set(0, bodyY + height * 0.48, depth / 2 + 0.001)
  counter.add(logoRelief)

  const sideGeo = new THREE.BoxGeometry(panelT, height, depth - panelT)
  const leftSide = new THREE.Mesh(sideGeo, purpleMat)
  leftSide.position.set(-width / 2 + panelT / 2, bodyY + height / 2, -panelT / 2)
  leftSide.castShadow = true
  leftSide.receiveShadow = true
  counter.add(leftSide)

  const rightSide = new THREE.Mesh(sideGeo, purpleMat)
  rightSide.position.set(width / 2 - panelT / 2, bodyY + height / 2, -panelT / 2)
  rightSide.castShadow = true
  rightSide.receiveShadow = true
  counter.add(rightSide)

  const topSlab = new THREE.Mesh(
    new THREE.BoxGeometry(width, panelT, depth),
    purpleMat,
  )
  topSlab.position.set(0, bodyY + height - panelT / 2, 0)
  topSlab.castShadow = true
  topSlab.receiveShadow = true
  counter.add(topSlab)

  const innerShelf = new THREE.Mesh(
    new THREE.BoxGeometry(width - panelT * 2, 0.026, depth - panelT - 0.04),
    darkPlinthMat,
  )
  innerShelf.position.set(0, bodyY + height * 0.48, -0.02)
  counter.add(innerShelf)

  return counter
}

function createTvDisplay(darkMetalMat, screenTex, { width = 0.6, height = 0.98 } = {}) {
  const tvGroup = new THREE.Group()
  const tvD = 0.036

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(width, height, tvD), darkMetalMat)
  chassis.castShadow = true
  tvGroup.add(chassis)

  const mount = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.44, height * 0.44, 0.028),
    darkMetalMat,
  )
  mount.position.z = -tvD / 2 - 0.012
  tvGroup.add(mount)

  const screenMat = new THREE.MeshPhysicalMaterial({
    map: screenTex,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.48,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
  })
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.04, height - 0.04),
    screenMat,
  )
  screen.position.z = tvD / 2 + 0.002
  tvGroup.add(screen)

  return tvGroup
}

function createDimensionSprite(text) {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 96
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = 'rgba(14, 4, 34, 0.88)'
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.85)'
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
  sprite.scale.set(0.54, 0.162, 1)
  return sprite
}

function createDimensionGuide(start, end, label, offsetVec) {
  const group = new THREE.Group()
  const p1 = new THREE.Vector3(...start).add(offsetVec)
  const p2 = new THREE.Vector3(...end).add(offsetVec)

  const lineMat = new THREE.LineBasicMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0.92,
  })
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1, p2]), lineMat))

  const tickDir = offsetVec.clone().normalize().multiplyScalar(0.08)
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([p1.clone().sub(tickDir), p1.clone().add(tickDir)]),
      lineMat,
    ),
  )
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([p2.clone().sub(tickDir), p2.clone().add(tickDir)]),
      lineMat,
    ),
  )

  const mid = p1.clone().add(p2).multiplyScalar(0.5)
  const sprite = createDimensionSprite(label)
  sprite.position.copy(mid).add(offsetVec.clone().normalize().multiplyScalar(0.15))
  group.add(sprite)

  return group
}

export function createBoothDimensionsGroup(versionId) {
  const spec = STAND_VERSIONS[versionId] || STAND_VERSIONS.clasico
  const { width: W, depth: D, height: H } = spec
  const group = new THREE.Group()
  group.add(
    createDimensionGuide(
      [-W / 2, 0.04, D / 2],
      [W / 2, 0.04, D / 2],
      `${W.toFixed(2)} m`,
      new THREE.Vector3(0, 0, 0.34),
    ),
  )
  group.add(
    createDimensionGuide(
      [W / 2, 0.04, -D / 2],
      [W / 2, 0.04, D / 2],
      `${D.toFixed(2)} m`,
      new THREE.Vector3(0.36, 0, 0),
    ),
  )
  group.add(
    createDimensionGuide(
      [-W / 2, 0, D / 2],
      [-W / 2, H, D / 2],
      `${H.toFixed(2)} m`,
      new THREE.Vector3(-0.34, 0, 0.14),
    ),
  )
  return group
}

export function buildDetailedStandMesh(versionId, assets) {
  const spec = STAND_VERSIONS[versionId] || STAND_VERSIONS.clasico
  const { width: W, depth: D, height: H } = spec
  const FH = 0.048
  const WT = 0.09
  const soffitH = 0.11

  const {
    matteWhiteMat,
    glossWhiteFurnitureMat,
    chromeMat,
    darkMetalMat,
    boothFloorMat,
    purpleCounterMat,
    purpleWallMat,
    logoWhiteMat,
    ledEmissiveMat,
    muralLeftTex,
    muralBackTex,
    muralRightTex,
    screenTex,
    lightWashTex,
  } = assets

  const booth = new THREE.Group()
  const washMaterials = []

  // 1. Raised dark-edged laminate floor platform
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

  const wallH = H - FH
  const wallCenterY = FH + wallH / 2
  const innerW = W - WT * 2
  const innerD = D - WT
  const innerH = H - FH - soffitH
  const innerMidY = FH + innerH / 2
  const innerBackZ = -D / 2 + WT + 0.004
  const innerLeftX = -W / 2 + WT + 0.004
  const innerRightX = W / 2 - WT - 0.004
  const soffitY = H - soffitH / 2

  const bezelGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.01, 20)
  const bulbGeo = new THREE.CircleGeometry(0.038, 20)
  bulbGeo.rotateX(Math.PI / 2)

  function addDownlight(x, y, z, wall) {
    const bezel = new THREE.Mesh(bezelGeo, darkMetalMat)
    bezel.position.set(x, y, z)
    booth.add(bezel)

    const bulb = new THREE.Mesh(bulbGeo, ledEmissiveMat)
    bulb.position.set(x, y - 0.006, z)
    booth.add(bulb)

    if (lightWashTex) {
      const washMat = new THREE.MeshBasicMaterial({
        map: lightWashTex,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const wash = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.75), washMat)
      if (wall === 'left') {
        wash.rotation.y = Math.PI / 2
        wash.position.set(innerLeftX + 0.004, H - soffitH - 0.88, z)
      } else if (wall === 'right') {
        wash.rotation.y = -Math.PI / 2
        wash.position.set(innerRightX - 0.004, H - soffitH - 0.88, z)
      } else {
        wash.position.set(x, H - soffitH - 0.88, innerBackZ + 0.004)
      }
      booth.add(wash)
      washMaterials.push(washMat)
    }
  }

  // =========================================================
  // VERSION 2: MODELO ESQUINA (2-SIDED OPEN L-SHAPE)
  // =========================================================
  if (versionId === 'esquina') {
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, WT), matteWhiteMat)
    backWall.position.set(0, wallCenterY, -D / 2 + WT / 2)
    backWall.castShadow = true
    backWall.receiveShadow = true
    booth.add(backWall)

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(WT, wallH, D - WT), matteWhiteMat)
    rightWall.position.set(W / 2 - WT / 2, wallCenterY, WT / 2)
    rightWall.castShadow = true
    rightWall.receiveShadow = true
    booth.add(rightWall)

    // Overhead L-shaped lighting soffit
    const soffitDepth = 0.24
    const backSoffit = new THREE.Mesh(
      new THREE.BoxGeometry(W - WT, soffitH, soffitDepth),
      matteWhiteMat,
    )
    backSoffit.position.set(-WT / 2, soffitY, -D / 2 + WT + soffitDepth / 2)
    backSoffit.castShadow = true
    booth.add(backSoffit)

    const rightSoffit = new THREE.Mesh(
      new THREE.BoxGeometry(soffitDepth, soffitH, D - WT - soffitDepth),
      matteWhiteMat,
    )
    rightSoffit.position.set(
      W / 2 - WT - soffitDepth / 2,
      soffitY,
      WT / 2 + soffitDepth / 2,
    )
    rightSoffit.castShadow = true
    booth.add(rightSoffit)

    // Back wall lifestyle mural + Right wall royal purple accent with portrait screen
    const backMural = new THREE.Mesh(
      new THREE.PlaneGeometry(W - WT - 0.01, innerH),
      new THREE.MeshStandardMaterial({ map: muralLeftTex, roughness: 0.64 }),
    )
    backMural.position.set(-WT / 2, innerMidY, innerBackZ)
    booth.add(backMural)

    const rightPurple = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, innerH + 0.005, innerD),
      purpleWallMat,
    )
    rightPurple.position.set(innerRightX - 0.009, innerMidY, WT / 2)
    booth.add(rightPurple)

    const tv = createTvDisplay(darkMetalMat, screenTex, { width: 0.56, height: 0.92 })
    tv.rotation.y = -Math.PI / 2
    tv.position.set(innerRightX - 0.05, 1.56, 0.05)
    booth.add(tv)

    // 5 recessed LED downlights along L-soffit
    addDownlight(-0.62, H - soffitH - 0.002, -D / 2 + WT + soffitDepth * 0.55, 'back')
    addDownlight(0.0, H - soffitH - 0.002, -D / 2 + WT + soffitDepth * 0.55, 'back')
    addDownlight(0.58, H - soffitH - 0.002, -D / 2 + WT + soffitDepth * 0.55, 'back')
    addDownlight(W / 2 - WT - soffitDepth * 0.55, H - soffitH - 0.002, 0.0, 'right')
    addDownlight(W / 2 - WT - soffitDepth * 0.55, H - soffitH - 0.002, 0.62, 'right')

    // Compact corner purple counter + cocktail table + 2 stools
    const counter = createPurpleReceptionCounter(
      purpleCounterMat,
      darkMetalMat,
      logoWhiteMat,
      { width: 0.84, depth: 0.46, height: 0.9 },
    )
    counter.position.set(0.38, FH + 0.005, 0.58)
    counter.rotation.y = -0.35
    booth.add(counter)

    const table = createCocktailTable(glossWhiteFurnitureMat, chromeMat)
    table.position.set(-0.48, FH + 0.005, -0.08)
    booth.add(table)

    const stoolA = createBarStool(glossWhiteFurnitureMat, chromeMat)
    stoolA.position.set(-0.56, FH + 0.005, 0.36)
    stoolA.rotation.y = Math.PI - 0.2
    booth.add(stoolA)

    const stoolB = createBarStool(glossWhiteFurnitureMat, chromeMat)
    stoolB.position.set(-0.34, FH + 0.005, -0.48)
    stoolB.rotation.y = 0.28
    booth.add(stoolB)

    return { group: booth, washMaterials }
  }

  // =========================================================
  // VERSION 1 (CLÁSICO) & VERSION 3 (PREMIUM LOUNGE) — 3-SIDED U-SHAPE
  // =========================================================
  const isPremium = versionId === 'premium'

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(WT, wallH, D), matteWhiteMat)
  leftWall.position.set(-W / 2 + WT / 2, wallCenterY, 0)
  leftWall.castShadow = true
  leftWall.receiveShadow = true
  booth.add(leftWall)

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(WT, wallH, D), matteWhiteMat)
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

  // Open-center U-shaped soffit rim
  const sideSoffitW = isPremium ? 0.3 : 0.27
  const backSoffitD = 0.22

  const leftSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(sideSoffitW, soffitH, D - WT),
    matteWhiteMat,
  )
  leftSoffit.position.set(-W / 2 + WT + sideSoffitW / 2, soffitY, WT / 2)
  leftSoffit.castShadow = true
  booth.add(leftSoffit)

  const rightSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(sideSoffitW, soffitH, D - WT),
    matteWhiteMat,
  )
  rightSoffit.position.set(W / 2 - WT - sideSoffitW / 2, soffitY, WT / 2)
  rightSoffit.castShadow = true
  booth.add(rightSoffit)

  const backSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(W - WT * 2 - sideSoffitW * 2, soffitH, backSoffitD),
    matteWhiteMat,
  )
  backSoffit.position.set(0, soffitY, -D / 2 + WT + backSoffitD / 2)
  backSoffit.castShadow = true
  booth.add(backSoffit)

  // Premium illuminated front header fascia beam
  if (isPremium) {
    const headerH = 0.26
    const headerBeam = new THREE.Mesh(
      new THREE.BoxGeometry(W, headerH, 0.14),
      matteWhiteMat,
    )
    headerBeam.position.set(0, H - headerH / 2, D / 2 - 0.07)
    headerBeam.castShadow = true
    booth.add(headerBeam)

    const fasciaTex = createFasciaBrandTexture()
    const fasciaSign = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.22, headerH - 0.05),
      new THREE.MeshStandardMaterial({
        map: fasciaTex,
        emissive: 0xffffff,
        emissiveMap: fasciaTex,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      }),
    )
    fasciaSign.position.set(0, H - headerH / 2, D / 2 + 0.002)
    booth.add(fasciaSign)
  }

  // Interior wrap-around murals + purple accent panel
  const leftMural = new THREE.Mesh(
    new THREE.PlaneGeometry(innerD, innerH),
    new THREE.MeshStandardMaterial({ map: muralLeftTex, roughness: 0.65 }),
  )
  leftMural.rotation.y = Math.PI / 2
  leftMural.position.set(innerLeftX, innerMidY, WT / 2)
  leftMural.receiveShadow = true
  booth.add(leftMural)

  const purpleW = isPremium ? 1.32 : 1.12
  const backMuralW = innerW - purpleW

  const backMural = new THREE.Mesh(
    new THREE.PlaneGeometry(backMuralW, innerH),
    new THREE.MeshStandardMaterial({ map: muralBackTex, roughness: 0.65 }),
  )
  backMural.position.set(-innerW / 2 + backMuralW / 2, innerMidY, innerBackZ)
  backMural.receiveShadow = true
  booth.add(backMural)

  const purplePanel = new THREE.Mesh(
    new THREE.BoxGeometry(purpleW, innerH + 0.005, 0.018),
    purpleWallMat,
  )
  purplePanel.position.set(innerW / 2 - purpleW / 2, innerMidY, innerBackZ + 0.009)
  purplePanel.receiveShadow = true
  booth.add(purplePanel)

  const rightMural = new THREE.Mesh(
    new THREE.PlaneGeometry(innerD, innerH),
    new THREE.MeshStandardMaterial({ map: muralRightTex, roughness: 0.62 }),
  )
  rightMural.rotation.y = -Math.PI / 2
  rightMural.position.set(innerRightX, innerMidY, WT / 2)
  rightMural.receiveShadow = true
  booth.add(rightMural)

  // LED Display (Single portrait on Clásico, Dual showcase screens on Premium)
  if (isPremium) {
    const tvLeft = createTvDisplay(darkMetalMat, screenTex, { width: 0.5, height: 0.86 })
    tvLeft.position.set(innerW / 2 - purpleW / 2 - 0.3, 1.64, innerBackZ + 0.05)
    booth.add(tvLeft)

    const tvRight = createTvDisplay(darkMetalMat, screenTex, { width: 0.5, height: 0.86 })
    tvRight.position.set(innerW / 2 - purpleW / 2 + 0.3, 1.64, innerBackZ + 0.05)
    booth.add(tvRight)
  } else {
    const tv = createTvDisplay(darkMetalMat, screenTex, { width: 0.6, height: 0.98 })
    tv.position.set(innerW / 2 - purpleW / 2, 1.62, innerBackZ + 0.05)
    booth.add(tv)
  }

  // Recessed LED spotlights
  const sideZSpots = isPremium ? [0.76, 0.25, -0.25, -0.76] : [0.68, 0.0, -0.68]
  sideZSpots.forEach((sz) => {
    addDownlight(-W / 2 + WT + sideSoffitW * 0.55, H - soffitH - 0.002, sz, 'left')
    addDownlight(W / 2 - WT - sideSoffitW * 0.55, H - soffitH - 0.002, sz, 'right')
  })
  addDownlight(-0.78, H - soffitH - 0.002, -D / 2 + WT + backSoffitD * 0.55, 'back')
  addDownlight(-0.04, H - soffitH - 0.002, -D / 2 + WT + backSoffitD * 0.55, 'back')

  // Furniture layout
  const counter = createPurpleReceptionCounter(
    purpleCounterMat,
    darkMetalMat,
    logoWhiteMat,
    {
      width: isPremium ? 1.18 : 0.98,
      depth: 0.5,
      height: 0.92,
      hasLedStrip: isPremium,
    },
  )
  counter.position.set(innerW / 2 - purpleW / 2 - 0.02, FH + 0.005, D / 2 - 0.64)
  booth.add(counter)

  if (isPremium) {
    // Lounge sofa + coffee table on left-back + high cocktail set front-left
    const sofa = createLoungeSofa(chromeMat)
    sofa.position.set(-W / 2 + 0.86, FH + 0.005, -D / 2 + 0.55)
    booth.add(sofa)

    const coffeeTable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.24, 0.36, 32),
      glossWhiteFurnitureMat,
    )
    coffeeTable.position.set(-W / 2 + 0.86, FH + 0.185, -D / 2 + 1.12)
    coffeeTable.castShadow = true
    booth.add(coffeeTable)

    const table = createCocktailTable(glossWhiteFurnitureMat, chromeMat)
    table.position.set(-0.22, FH + 0.005, 0.36)
    booth.add(table)

    const stoolA = createBarStool(glossWhiteFurnitureMat, chromeMat)
    stoolA.position.set(-0.56, FH + 0.005, 0.62)
    stoolA.rotation.y = Math.PI - 0.65
    booth.add(stoolA)

    const stoolB = createBarStool(glossWhiteFurnitureMat, chromeMat)
    stoolB.position.set(0.06, FH + 0.005, 0.72)
    stoolB.rotation.y = Math.PI + 0.45
    booth.add(stoolB)
  } else {
    const table = createCocktailTable(glossWhiteFurnitureMat, chromeMat)
    table.position.set(-0.54, FH + 0.005, -0.05)
    booth.add(table)

    const stoolFront = createBarStool(glossWhiteFurnitureMat, chromeMat)
    stoolFront.position.set(-0.6, FH + 0.005, 0.4)
    stoolFront.rotation.y = Math.PI - 0.24
    booth.add(stoolFront)

    const stoolBack = createBarStool(glossWhiteFurnitureMat, chromeMat)
    stoolBack.position.set(-0.44, FH + 0.005, -0.48)
    stoolBack.rotation.y = 0.28
    booth.add(stoolBack)
  }

  return { group: booth, washMaterials }
}
