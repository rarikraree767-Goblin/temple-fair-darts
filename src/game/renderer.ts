import type { Balloon, Dart, FloatingText, Particle } from '../types/game'

export interface AimPreview {
  originX: number
  originY: number
  currentX: number
  currentY: number
  active: boolean
}

export function renderGameCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  balloons: Balloon[],
  darts: Dart[],
  particles: Particle[],
  floatingTexts: FloatingText[],
  feverMode: boolean,
  elapsed: number,
  aimPreview: AimPreview | null,
  showDragHint: boolean,
) {
  ctx.clearRect(0, 0, width, height)

  // 1. Temple Fair wooden pegboard backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height)
  if (feverMode) {
    bgGrad.addColorStop(0, '#451a03')
    bgGrad.addColorStop(0.55, '#581c87')
    bgGrad.addColorStop(1, '#2e1065')
  } else {
    bgGrad.addColorStop(0, '#2e1a47')
    bgGrad.addColorStop(0.6, '#1e1b4b')
    bgGrad.addColorStop(1, '#172554')
  }
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  // Subtle wooden plank stripes
  ctx.save()
  ctx.strokeStyle = feverMode ? 'rgba(251, 191, 36, 0.14)' : 'rgba(255, 255, 255, 0.05)'
  ctx.lineWidth = 1
  const plankGap = 44
  for (let x = 0; x < width; x += plankGap) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  // Soft carnival spotlight glow
  const spot = ctx.createRadialGradient(
    width * 0.5,
    height * 0.38,
    20,
    width * 0.5,
    height * 0.45,
    Math.max(width, height) * 0.65,
  )
  spot.addColorStop(0, feverMode ? 'rgba(251, 191, 36, 0.24)' : 'rgba(244, 114, 182, 0.12)')
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = spot
  ctx.fillRect(0, 0, width, height)

  // Bunting flags along top edge
  drawBuntingFlags(ctx, width, feverMode, elapsed)
  ctx.restore()

  // 2. Balloons
  for (const b of balloons) {
    if (!b.popped) {
      drawBalloon(ctx, b, elapsed)
    }
  }

  // 3. Hard-mode drag aim guide & launcher
  if (showDragHint) {
    const launcherX = width * 0.5
    const launcherY = height - 22
    ctx.save()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)'
    ctx.beginPath()
    ctx.arc(launcherX, launcherY, 24, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#fef3c7'
    ctx.font = '600 11px Prompt, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('ลากเล็ง', launcherX, launcherY + 4)
    ctx.restore()
  }

  if (aimPreview && aimPreview.active) {
    drawAimLine(ctx, aimPreview)
  }

  // 4. Darts
  for (const d of darts) {
    if (d.active) {
      drawDart(ctx, d)
    }
  }

  // 5. Particles
  for (const p of particles) {
    ctx.save()
    ctx.globalAlpha = p.alpha
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rotation)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.moveTo(-p.size, -p.size * 0.5)
    ctx.lineTo(p.size, 0)
    ctx.lineTo(-p.size * 0.3, p.size * 0.8)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  // 6. Floating score / feedback texts
  for (const t of floatingTexts) {
    ctx.save()
    ctx.globalAlpha = t.alpha
    ctx.font = `800 ${Math.round(22 * t.scale)}px Kanit, Prompt, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 5
    ctx.strokeStyle = '#1e1b4b'
    ctx.strokeText(t.text, t.x, t.y)
    ctx.fillStyle = t.color
    ctx.fillText(t.text, t.x, t.y)
    ctx.restore()
  }
}

function drawBuntingFlags(
  ctx: CanvasRenderingContext2D,
  width: number,
  feverMode: boolean,
  elapsed: number,
) {
  const flagColors = ['#ef4444', '#fbbf24', '#10b981', '#38bdf8', '#f472b6']
  const flagW = 30
  const count = Math.ceil(width / flagW) + 1
  const offset = feverMode ? Math.floor(elapsed * 8) : 0

  ctx.beginPath()
  ctx.moveTo(0, 2)
  ctx.lineTo(width, 2)
  ctx.strokeStyle = '#fde68a'
  ctx.lineWidth = 2
  ctx.stroke()

  for (let i = 0; i < count; i++) {
    const x = i * flagW
    ctx.fillStyle = flagColors[(i + offset) % flagColors.length]
    ctx.beginPath()
    ctx.moveTo(x, 2)
    ctx.lineTo(x + flagW, 2)
    ctx.lineTo(x + flagW / 2, 20)
    ctx.closePath()
    ctx.fill()
  }
}

function drawBalloon(ctx: CanvasRenderingContext2D, b: Balloon, elapsed: number) {
  ctx.save()
  ctx.translate(b.x, b.y)
  ctx.scale(b.scale, b.scale)

  const rx = b.radius
  const ry = b.radius * 1.12

  // Waving string below balloon
  ctx.beginPath()
  ctx.moveTo(0, ry + 5)
  const wave = Math.sin(elapsed * 4 + b.phase) * 5
  ctx.quadraticCurveTo(wave, ry + 20, -wave * 0.6, ry + 34)
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.65)'
  ctx.lineWidth = 2
  ctx.stroke()

  // Special golden glow
  if (b.specialType === 'gold') {
    ctx.shadowColor = '#fde047'
    ctx.shadowBlur = 18
  } else if (b.specialType === 'bomb') {
    ctx.shadowColor = '#f97316'
    ctx.shadowBlur = 14
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.35)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 6
  }

  // Balloon body gradient
  const grad = ctx.createRadialGradient(-rx * 0.3, -ry * 0.35, rx * 0.1, 0, 0, ry * 1.15)
  grad.addColorStop(0, b.highlightColor)
  grad.addColorStop(0.55, b.color)
  grad.addColorStop(1, '#111827')

  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()

  // Reset shadow for crisp border & label
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0

  // Rim highlight
  ctx.strokeStyle =
    b.specialType === 'gold'
      ? '#fef08a'
      : b.specialType === 'trap'
        ? '#ef4444'
        : 'rgba(255,255,255,0.45)'
  ctx.lineWidth = b.specialType !== 'none' ? 3 : 2
  ctx.stroke()

  // Glossy specular shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)'
  ctx.beginPath()
  ctx.ellipse(-rx * 0.34, -ry * 0.34, rx * 0.22, ry * 0.12, -0.55, 0, Math.PI * 2)
  ctx.fill()

  // Balloon knot
  ctx.fillStyle = b.color
  ctx.beginPath()
  ctx.moveTo(-5, ry - 1)
  ctx.lineTo(5, ry - 1)
  ctx.lineTo(0, ry + 7)
  ctx.closePath()
  ctx.fill()

  // Special item icon badge on top of label
  let textOffsetY = 2
  if (b.specialType !== 'none') {
    const icon =
      b.specialType === 'gold' ? '⏱️' : b.specialType === 'bomb' ? '💣' : '☠️'
    ctx.font = `${Math.round(rx * 0.48)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(icon, 0, -ry * 0.32)
    textOffsetY = ry * 0.24
  }

  // High-contrast readable label with white/dark stroke + shadow
  const maxTextWidth = rx * 1.72
  let fontSize = Math.round(rx * 0.42)
  if (b.label.length >= 9) fontSize = Math.round(rx * 0.31)
  else if (b.label.length >= 6) fontSize = Math.round(rx * 0.36)
  fontSize = Math.max(13, Math.min(22, fontSize))

  ctx.font = `700 ${fontSize}px Kanit, Prompt, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Crisp dark outer glow + white stroke + dark fill OR white fill with dark stroke for max legibility
  ctx.lineJoin = 'round'
  ctx.lineWidth = 5
  ctx.strokeStyle = '#ffffff'
  ctx.strokeText(b.label, 0, textOffsetY, maxTextWidth)

  ctx.fillStyle = b.specialType === 'trap' ? '#dc2626' : '#111827'
  ctx.fillText(b.label, 0, textOffsetY, maxTextWidth)

  ctx.restore()
}

function drawDart(ctx: CanvasRenderingContext2D, d: Dart) {
  ctx.save()
  ctx.translate(d.x, d.y)
  ctx.rotate(d.angle)

  // Steel needle tip
  ctx.strokeStyle = '#e2e8f0'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(10, 0)
  ctx.lineTo(24, 0)
  ctx.stroke()

  // Brass barrel
  ctx.fillStyle = '#fbbf24'
  ctx.beginPath()
  ctx.roundRect(-8, -4, 19, 8, 3)
  ctx.fill()

  // Red/yellow tail flights
  ctx.fillStyle = '#ef4444'
  ctx.beginPath()
  ctx.moveTo(-8, 0)
  ctx.lineTo(-22, -10)
  ctx.lineTo(-16, 0)
  ctx.lineTo(-22, 10)
  ctx.closePath()
  ctx.fill()

  ctx.restore()
}

function drawAimLine(ctx: CanvasRenderingContext2D, aim: AimPreview) {
  const dx = aim.originX - aim.currentX
  const dy = aim.originY - aim.currentY
  const len = Math.hypot(dx, dy)
  if (len < 12) return

  const clamped = Math.min(len, 180)
  const dirX = dx / len
  const dirY = dy / len

  ctx.save()
  ctx.strokeStyle = '#fde047'
  ctx.lineWidth = 3
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(aim.originX, aim.originY)
  ctx.lineTo(aim.originX + dirX * clamped * 2.4, aim.originY + dirY * clamped * 2.4)
  ctx.stroke()
  ctx.setLineDash([])

  // Crosshair dot
  ctx.fillStyle = '#f43f5e'
  ctx.beginPath()
  ctx.arc(aim.originX + dirX * clamped * 2.4, aim.originY + dirY * clamped * 2.4, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
