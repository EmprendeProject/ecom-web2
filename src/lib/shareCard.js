const STORY_W = 1080
const STORY_H = 1920

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function fitText(ctx, text, maxWidth, baseSize, minSize, fontWeight, fontFamily) {
  let size = baseSize
  while (size > minSize) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`
    if (ctx.measureText(text).width <= maxWidth) break
    size -= 2
  }
  ctx.font = `${fontWeight} ${size}px ${fontFamily}`
  return size
}

function drawEcomWordmark(ctx, centerX, topY, scale) {
  ctx.save()
  ctx.translate(centerX - (292 * scale) / 2, topY)
  ctx.scale(scale, scale)

  // Soft purple glow
  ctx.shadowColor = 'rgba(168, 85, 247, 0.65)'
  ctx.shadowBlur = 16 * scale

  // Letter 'e' (metallic purple)
  const eGrad = ctx.createLinearGradient(3, 7, 64, 50)
  eGrad.addColorStop(0, '#f5e9ff')
  eGrad.addColorStop(0.22, '#c084fc')
  eGrad.addColorStop(0.52, '#7c2ae8')
  eGrad.addColorStop(0.78, '#4c11a8')
  eGrad.addColorStop(1, '#b06cff')

  const ePath = new Path2D(
    'M18 7H49C57.284 7 64 13.716 64 22V32.5H15V36C15 38.485 17.015 40.5 19.5 40.5H62V50H18C9.716 50 3 43.284 3 35V22C3 13.716 9.716 7 18 7ZM19.5 16C17.015 16 15 18.015 15 20.5V24H52.5V20.5C52.5 18.015 50.485 16 48 16H19.5Z',
  )
  ctx.fillStyle = eGrad
  ctx.fill(ePath, 'evenodd')

  // Chrome white gradient for 'COM'
  const chromeGrad = ctx.createLinearGradient(0, 7, 0, 50)
  chromeGrad.addColorStop(0, '#ffffff')
  chromeGrad.addColorStop(0.35, '#f5f3ff')
  chromeGrad.addColorStop(0.58, '#cbc3df')
  chromeGrad.addColorStop(0.84, '#ede9fe')
  chromeGrad.addColorStop(1, '#ffffff')

  const cPath = new Path2D(
    'M87 7H128V16.5H88.5C85.739 16.5 83.5 18.739 83.5 21.5V35.5C83.5 38.261 85.739 40.5 88.5 40.5H128V50H87C78.716 50 72 43.284 72 35V22C72 13.716 78.716 7 87 7Z',
  )
  const oPath = new Path2D(
    'M151 7H183C191.284 7 198 13.716 198 22V35C198 43.284 191.284 50 183 50H151C142.716 50 136 43.284 136 35V22C136 13.716 142.716 7 151 7ZM152.5 16.5C149.739 16.5 147.5 18.739 147.5 21.5V35.5C147.5 38.261 149.739 40.5 152.5 40.5H181.5C184.261 40.5 186.5 38.261 186.5 35.5V21.5C186.5 18.739 184.261 16.5 181.5 16.5H152.5Z',
  )
  const mPath = new Path2D(
    'M219.5 7H259.5C267.508 7 274 13.492 274 21.5V50H262.8V21.5C262.8 18.739 260.561 16.5 257.8 16.5H245.5V50H234.5V16.5H222.2C219.439 16.5 217.2 18.739 217.2 21.5V50H206V21.5C206 13.492 212.492 7 219.5 7Z',
  )

  ctx.fillStyle = chromeGrad
  ctx.fill(cPath)
  ctx.fill(oPath, 'evenodd')
  ctx.fill(mPath)

  // Registered mark ®
  ctx.strokeStyle = 'rgba(233, 213, 255, 0.85)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(283, 11.5, 4.2, 0, Math.PI * 2)
  ctx.stroke()

  ctx.shadowBlur = 0
  ctx.fillStyle = '#f5f3ff'
  ctx.font = '700 6px "Space Grotesk", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('R', 283, 12)

  ctx.restore()
}

function drawPlasmaWaves(ctx) {
  // Base dark obsidian-violet canvas
  const bg = ctx.createRadialGradient(
    STORY_W * 0.5,
    STORY_H * 0.5,
    80,
    STORY_W * 0.5,
    STORY_H * 0.5,
    STORY_H * 0.62,
  )
  bg.addColorStop(0, '#2a0b5e')
  bg.addColorStop(0.55, '#110426')
  bg.addColorStop(1, '#070210')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, STORY_W, STORY_H)

  // Top purple wash
  ctx.save()
  const topWash = ctx.createLinearGradient(0, 0, STORY_W, 290)
  topWash.addColorStop(0, 'rgba(139, 44, 245, 0.92)')
  topWash.addColorStop(0.5, 'rgba(108, 28, 224, 0.85)')
  topWash.addColorStop(1, 'rgba(157, 78, 221, 0.82)')
  ctx.fillStyle = topWash
  ctx.beginPath()
  ctx.moveTo(-40, -20)
  ctx.lineTo(STORY_W + 40, -20)
  ctx.lineTo(STORY_W + 40, 220)
  ctx.bezierCurveTo(840, 310, 420, 175, -40, 235)
  ctx.closePath()
  ctx.filter = 'blur(26px)'
  ctx.fill()
  ctx.restore()

  // Top neon plasma ridge
  const drawTopCurve = () => {
    ctx.beginPath()
    ctx.moveTo(-30, 218)
    ctx.bezierCurveTo(320, 155, 680, 295, STORY_W + 30, 205)
  }

  ctx.save()
  ctx.strokeStyle = 'rgba(147, 51, 234, 0.75)'
  ctx.lineWidth = 78
  ctx.filter = 'blur(42px)'
  drawTopCurve()
  ctx.stroke()

  ctx.strokeStyle = 'rgba(233, 213, 255, 0.85)'
  ctx.lineWidth = 18
  ctx.filter = 'blur(12px)'
  drawTopCurve()
  ctx.stroke()

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 3.5
  ctx.filter = 'blur(1.5px)'
  drawTopCurve()
  ctx.stroke()
  ctx.restore()

  // Bottom purple wash
  ctx.save()
  const bottomWash = ctx.createLinearGradient(0, STORY_H - 320, STORY_W, STORY_H)
  bottomWash.addColorStop(0, 'rgba(147, 51, 234, 0.88)')
  bottomWash.addColorStop(0.55, 'rgba(109, 32, 230, 0.9)')
  bottomWash.addColorStop(1, 'rgba(139, 44, 245, 0.94)')
  ctx.fillStyle = bottomWash
  ctx.beginPath()
  ctx.moveTo(-40, STORY_H - 185)
  ctx.bezierCurveTo(340, STORY_H - 295, 760, STORY_H - 135, STORY_W + 40, STORY_H - 220)
  ctx.lineTo(STORY_W + 40, STORY_H + 40)
  ctx.lineTo(-40, STORY_H + 40)
  ctx.closePath()
  ctx.filter = 'blur(28px)'
  ctx.fill()
  ctx.restore()

  // Bottom neon plasma ridge
  const drawBottomCurve = () => {
    ctx.beginPath()
    ctx.moveTo(-30, STORY_H - 195)
    ctx.bezierCurveTo(360, STORY_H - 290, 740, STORY_H - 140, STORY_W + 30, STORY_H - 215)
  }

  ctx.save()
  ctx.strokeStyle = 'rgba(139, 44, 245, 0.78)'
  ctx.lineWidth = 84
  ctx.filter = 'blur(44px)'
  drawBottomCurve()
  ctx.stroke()

  ctx.strokeStyle = 'rgba(233, 213, 255, 0.85)'
  ctx.lineWidth = 18
  ctx.filter = 'blur(12px)'
  drawBottomCurve()
  ctx.stroke()

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 3.5
  ctx.filter = 'blur(1.5px)'
  drawBottomCurve()
  ctx.stroke()
  ctx.restore()

  // Fine stippled film grain on a small tileable pattern for fast crisp rendering
  const tile = document.createElement('canvas')
  tile.width = 160
  tile.height = 160
  const tctx = tile.getContext('2d')
  if (tctx) {
    const imgData = tctx.createImageData(160, 160)
    const buf = imgData.data
    for (let i = 0; i < buf.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0
      buf[i] = v
      buf[i + 1] = v
      buf[i + 2] = v
      buf[i + 3] = 22
    }
    tctx.putImageData(imgData, 0, 0)
    const pattern = ctx.createPattern(tile, 'repeat')
    if (pattern) {
      ctx.save()
      ctx.globalCompositeOperation = 'overlay'
      ctx.fillStyle = pattern
      ctx.fillRect(0, 0, STORY_W, STORY_H)
      ctx.restore()
    }
  }
}

function drawFoilSticker(ctx, centerX, centerY, label) {
  ctx.save()
  ctx.translate(centerX, centerY)
  ctx.rotate((-2.2 * Math.PI) / 180)

  ctx.font = '600 54px "Barlow Condensed", "Space Grotesk", sans-serif'
  const textW = ctx.measureText(label).width
  const w = Math.max(176, textW + 64)
  const h = 84
  const x = -w / 2
  const y = -h / 2

  ctx.shadowColor = 'rgba(147, 51, 234, 0.72)'
  ctx.shadowBlur = 32
  ctx.shadowOffsetY = 8

  const grad = ctx.createLinearGradient(x, y, x + w, y + h)
  grad.addColorStop(0, '#9d4edd')
  grad.addColorStop(0.35, '#6d1ee8')
  grad.addColorStop(0.7, '#3c098c')
  grad.addColorStop(1, '#8b2cf5')

  drawRoundedRect(ctx, x, y, w, h, 26)
  ctx.fillStyle = grad
  ctx.fill()

  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.strokeStyle = 'rgba(243, 232, 255, 0.8)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  // Peeled top-right corner accent
  ctx.save()
  drawRoundedRect(ctx, x, y, w, h, 26)
  ctx.clip()
  const peelX = x + w - 34
  const peelY = y
  const peelGrad = ctx.createLinearGradient(peelX + 34, peelY, peelX, peelY + 30)
  peelGrad.addColorStop(0, '#120428')
  peelGrad.addColorStop(0.45, '#120428')
  peelGrad.addColorStop(0.5, '#ffffff')
  peelGrad.addColorStop(0.75, '#e9d5ff')
  peelGrad.addColorStop(1, '#8b2cf5')
  ctx.fillStyle = peelGrad
  ctx.fillRect(peelX, peelY, 36, 32)
  ctx.restore()

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, 0, 2)

  ctx.restore()
}

function drawVipPassCard(ctx, { isCompany, passCode, queueNumber, holderTitle, holderMeta }) {
  const cardW = 580
  const cardH = 770
  const cardX = (STORY_W - cardW) / 2
  const cardY = 760

  // Lanyard strap
  ctx.save()
  const strapGrad = ctx.createLinearGradient(0, cardY - 120, 0, cardY)
  strapGrad.addColorStop(0, '#4c11a8')
  strapGrad.addColorStop(0.55, '#6d1ee8')
  strapGrad.addColorStop(1, '#3b0764')
  drawRoundedRect(ctx, STORY_W / 2 - 36, cardY - 110, 72, 118, 12)
  ctx.fillStyle = strapGrad
  ctx.fill()
  ctx.strokeStyle = 'rgba(233, 213, 255, 0.32)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)'
  ctx.font = '700 15px "Space Grotesk", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('eCOM®', STORY_W / 2, cardY - 62)

  // Silver clasp
  const claspGrad = ctx.createLinearGradient(
    STORY_W / 2 - 22,
    cardY - 34,
    STORY_W / 2 + 22,
    cardY + 12,
  )
  claspGrad.addColorStop(0, '#ffffff')
  claspGrad.addColorStop(0.55, '#9ca3af')
  claspGrad.addColorStop(1, '#f5f3ff')
  drawRoundedRect(ctx, STORY_W / 2 - 22, cardY - 30, 44, 44, 12)
  ctx.fillStyle = claspGrad
  ctx.fill()
  ctx.restore()

  // Card outer shadow & body
  ctx.save()
  ctx.shadowColor = 'rgba(139, 44, 245, 0.55)'
  ctx.shadowBlur = 70
  ctx.shadowOffsetY = 24
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 42)
  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH)
  cardGrad.addColorStop(0, '#1c0742')
  cardGrad.addColorStop(0.52, '#090214')
  cardGrad.addColorStop(1, '#260859')
  ctx.fillStyle = cardGrad
  ctx.fill()
  ctx.restore()

  // Clip interior glossy ribbons & lighting
  ctx.save()
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 42)
  ctx.clip()

  const topAura = ctx.createRadialGradient(
    cardX + cardW * 0.82,
    cardY + cardH * 0.14,
    20,
    cardX + cardW * 0.82,
    cardY + cardH * 0.14,
    360,
  )
  topAura.addColorStop(0, 'rgba(168, 85, 247, 0.58)')
  topAura.addColorStop(1, 'rgba(168, 85, 247, 0)')
  ctx.fillStyle = topAura
  ctx.fillRect(cardX, cardY, cardW, cardH)

  const bottomAura = ctx.createRadialGradient(
    cardX + cardW * 0.18,
    cardY + cardH * 0.88,
    20,
    cardX + cardW * 0.18,
    cardY + cardH * 0.88,
    340,
  )
  bottomAura.addColorStop(0, 'rgba(139, 44, 245, 0.52)')
  bottomAura.addColorStop(1, 'rgba(139, 44, 245, 0)')
  ctx.fillStyle = bottomAura
  ctx.fillRect(cardX, cardY, cardW, cardH)

  // Sweeping metallic diagonal top ribbon
  ctx.save()
  ctx.translate(cardX + cardW / 2, cardY + 55)
  ctx.rotate((-10 * Math.PI) / 180)
  const rGrad = ctx.createLinearGradient(-cardW / 2, 0, cardW / 2, 0)
  rGrad.addColorStop(0, 'rgba(192, 132, 252, 0)')
  rGrad.addColorStop(0.32, 'rgba(192, 132, 252, 0.65)')
  rGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.72)')
  rGrad.addColorStop(0.7, 'rgba(124, 42, 232, 0.72)')
  rGrad.addColorStop(1, 'rgba(124, 42, 232, 0)')
  ctx.fillStyle = rGrad
  ctx.filter = 'blur(10px)'
  ctx.fillRect(-cardW * 0.65, -42, cardW * 1.3, 94)
  ctx.restore()

  ctx.restore()

  // Crisp metallic card border
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 42)
  ctx.strokeStyle = isCompany ? 'rgba(245, 232, 255, 0.7)' : 'rgba(233, 213, 255, 0.5)'
  ctx.lineWidth = 3
  ctx.stroke()

  // Lanyard slot cutout
  drawRoundedRect(ctx, STORY_W / 2 - 52, cardY + 28, 104, 18, 9)
  ctx.fillStyle = '#060110'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.lineWidth = 2
  ctx.stroke()

  // Card header: logo + code badge
  drawEcomWordmark(ctx, cardX + 126, cardY + 86, 0.58)

  const codeLabel = isCompany ? passCode : `#${passCode}`
  ctx.font = '600 20px "Space Grotesk", sans-serif'
  const codeW = ctx.measureText(codeLabel).width + 38
  drawRoundedRect(ctx, cardX + cardW - 44 - codeW, cardY + 80, codeW, 42, 21)
  ctx.fillStyle = 'rgba(11, 3, 25, 0.72)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(233, 213, 255, 0.38)'
  ctx.lineWidth = 1.8
  ctx.stroke()
  ctx.fillStyle = '#f3e8ff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(codeLabel, cardX + cardW - 44 - codeW / 2, cardY + 101)

  // Center stacked 20 / 27
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(233, 213, 255, 0.88)'
  ctx.font = '600 21px "Space Grotesk", sans-serif'
  ctx.fillText(
    isCompany ? 'PRESELECCIÓN  ·  EMPRESAS' : 'PRE-ACCESO  ·  EDICIÓN',
    STORY_W / 2,
    cardY + 188,
  )

  ctx.save()
  ctx.shadowColor = 'rgba(168, 85, 247, 0.72)'
  ctx.shadowBlur = 34
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 182px "Space Grotesk", sans-serif'
  ctx.fillText('20', STORY_W / 2, cardY + 305)
  ctx.fillText('27', STORY_W / 2, cardY + 455)
  ctx.restore()

  // Holder box
  const boxX = cardX + 42
  const boxY = cardY + 558
  const boxW = cardW - 84
  const boxH = 132
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24)
  ctx.fillStyle = 'rgba(10, 3, 24, 0.76)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(233, 213, 255, 0.28)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = '#c084fc'
  ctx.font = '600 17px "Space Grotesk", sans-serif'
  ctx.fillText(
    isCompany ? `LISTA DE ESPERA  ·  EMPRESA #${queueNumber}` : 'LISTA PRIORITARIA',
    STORY_W / 2,
    boxY + 34,
  )

  ctx.fillStyle = '#ffffff'
  fitText(
    ctx,
    holderTitle.toUpperCase(),
    boxW - 44,
    34,
    22,
    '700',
    '"Space Grotesk", sans-serif',
  )
  ctx.fillText(holderTitle.toUpperCase(), STORY_W / 2, boxY + 74)

  if (holderMeta) {
    ctx.fillStyle = 'rgba(233, 213, 255, 0.8)'
    fitText(ctx, holderMeta, boxW - 44, 21, 15, '400', '"Space Grotesk", sans-serif')
    ctx.fillText(holderMeta, STORY_W / 2, boxY + 107)
  }

  // Footer strip inside card
  ctx.fillStyle = 'rgba(243, 232, 255, 0.7)'
  ctx.font = '600 16px "Space Grotesk", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('ECOM2027', cardX + 46, cardY + cardH - 36)
  ctx.textAlign = 'center'
  ctx.fillText(isCompany ? 'B2B VIP' : 'ECOM2027', STORY_W / 2, cardY + cardH - 36)
  ctx.textAlign = 'right'
  ctx.fillText('ECOM2027', cardX + cardW - 46, cardY + cardH - 36)
}

export async function buildShareStoryFile({
  isCompany,
  submission,
  passCode,
  queueNumber,
}) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready
    } catch {
      // continue with available system fonts
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = STORY_W
  canvas.height = STORY_H
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Canvas 2D no disponible')
  }

  drawPlasmaWaves(ctx)

  // Top micro-header
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
  ctx.font = '500 22px "Space Grotesk", sans-serif'
  ctx.fillText('EL EVENTO MÁS GRANDE DE ECOMMERCE EN VZLA', STORY_W / 2, 134)

  // Hero logo
  drawEcomWordmark(ctx, STORY_W / 2, 224, 1.32)

  // Editorial Headline
  const firstName = (submission?.name || '').trim().split(/\s+/)[0] || ''
  const kickerText = isCompany
    ? submission?.companyName
      ? `¡${submission.companyName} fue preseleccionada!`
      : '¡Tu empresa fue preseleccionada!'
    : firstName
      ? `¡Felicidades, ${firstName}!`
      : '¡Felicidades!'

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)'
  fitText(ctx, kickerText, 920, 62, 36, '300', '"Barlow Condensed", "Space Grotesk", sans-serif')
  ctx.fillText(kickerText, STORY_W / 2, 382)

  ctx.save()
  ctx.shadowColor = 'rgba(168, 85, 247, 0.65)'
  ctx.shadowBlur = 42
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 104px "Space Grotesk", sans-serif'
  ctx.fillText(isCompany ? 'EN LISTA' : 'DEFINITIVAMENTE', STORY_W / 2, 474)
  ctx.restore()

  // Subrow with inline purple foil sticker
  const subLabel = isCompany ? 'de espera empresarial' : 'eCOM es para ti'
  const stickerLabel = isCompany ? `(#${queueNumber})` : '(2027)'
  ctx.font = '400 58px "Barlow Condensed", "Space Grotesk", sans-serif'
  const subW = ctx.measureText(subLabel).width
  const stickerApproxW = 190
  const gap = 28
  const rowTotalW = subW + gap + stickerApproxW
  const startX = (STORY_W - rowTotalW) / 2

  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
  ctx.textAlign = 'left'
  ctx.fillText(subLabel, startX, 574)
  drawFoilSticker(ctx, startX + subW + gap + stickerApproxW / 2, 572, stickerLabel)

  // Center 3D-style VIP Pass Card
  const holderTitle = isCompany
    ? submission?.companyName || 'Empresa Preseleccionada'
    : submission?.name || 'Invitado VIP'
  const holderMeta = isCompany
    ? [submission?.name, submission?.jobTitle].filter(Boolean).join(' · ')
    : [submission?.city || 'Venezuela', submission?.role].filter(Boolean).join(' · ')

  drawVipPassCard(ctx, {
    isCompany,
    passCode,
    queueNumber,
    holderTitle,
    holderMeta,
  })

  // Bottom callout pill
  const bottomPillText = isCompany
    ? `✦  EMPRESA #${queueNumber} EN LISTA DE ESPERA  ·  ECOM 2027`
    : '✦  ACCESO PRIORITARIO A ENTRADAS  ·  ECOM 2027'
  ctx.font = '600 24px "Space Grotesk", sans-serif'
  const pillW = Math.min(940, ctx.measureText(bottomPillText).width + 76)
  drawRoundedRect(ctx, (STORY_W - pillW) / 2, 1608, pillW, 68, 34)
  ctx.fillStyle = 'rgba(124, 42, 232, 0.34)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(233, 213, 255, 0.5)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(bottomPillText, STORY_W / 2, 1642)

  // Bottom ticker text
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
  ctx.font = '500 22px "Space Grotesk", sans-serif'
  ctx.fillText('ECOM VENEZUELA   ·   EDICIÓN 2027   ·   NOS VEMOS PRONTO', STORY_W / 2, 1824)

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result)
      else reject(new Error('No se pudo generar la imagen'))
    }, 'image/png')
  })

  const filename = isCompany
    ? `ecom-2027-empresa-${queueNumber}.png`
    : 'ecom-2027-acceso-prioritario.png'

  return new File([blob], filename, { type: 'image/png' })
}

export function triggerFileDownload(file) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}
