import {
  DIFFICULTY_META,
  type Balloon,
  type Difficulty,
  type Question,
  type SpecialBalloonType,
} from '../types/game'

const BALLOON_PALETTE = [
  { color: '#ef4444', highlight: '#fca5a5' }, // แดงงานวัด
  { color: '#0ea5e9', highlight: '#7dd3fc' }, // ฟ้าสดใส
  { color: '#10b981', highlight: '#6ee7b7' }, // เขียวมรกต
  { color: '#f97316', highlight: '#fdba74' }, // ส้มสด
  { color: '#ec4899', highlight: '#f9a8d4' }, // ชมพูบานเย็น
  { color: '#8b5cf6', highlight: '#c4b5fd' }, // ม่วงสด
]

export function getResponsiveBalloonRadius(width: number, height: number, count: number): number {
  const minDim = Math.min(width, height)
  // Keep balloons large enough for touch targets on mobile
  const base = width < 520 ? Math.max(36, minDim * 0.115) : Math.min(54, Math.max(42, minDim * 0.11))
  const scaleAdjust = count >= 6 ? 0.92 : 1
  return Math.round(base * scaleAdjust)
}

export function spawnBalloonsForQuestion(
  question: Question,
  width: number,
  height: number,
  difficulty: Difficulty,
  roundIndex: number,
): Balloon[] {
  const speedMul = DIFFICULTY_META[difficulty].speedMultiplier
  const options = question.options
  const balloons: Balloon[] = []

  // Decide if a special item balloon appears this round
  let specialType: SpecialBalloonType = 'none'
  if (roundIndex >= 1 && Math.random() < 0.62) {
    const roll = Math.random()
    if (roll < 0.38) specialType = 'gold'
    else if (roll < 0.72 && question.mode === 'single' && options.length >= 3) specialType = 'bomb'
    else specialType = 'trap'
  }

  const totalCount = options.length + (specialType !== 'none' ? 1 : 0)
  const radius = getResponsiveBalloonRadius(width, height, totalCount)

  const padX = radius + 16
  const topBound = radius + 34
  const bottomBound = Math.max(topBound + 80, height - radius - (difficulty === 'hard' ? 78 : 42))

  // Distribute starting slots on a jittered grid so balloons start well-separated
  const cols = width < 520 ? Math.min(3, totalCount) : Math.min(4, totalCount)
  const rows = Math.ceil(totalCount / cols)
  const cellW = Math.max(10, (width - padX * 2) / cols)
  const cellH = Math.max(10, (bottomBound - topBound) / rows)

  const slots: Array<{ x: number; y: number }> = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitterX = (Math.random() - 0.5) * cellW * 0.32
      const jitterY = (Math.random() - 0.5) * cellH * 0.28
      slots.push({
        x: Math.min(width - padX, Math.max(padX, padX + cellW * (c + 0.5) + jitterX)),
        y: Math.min(bottomBound, Math.max(topBound, topBound + cellH * (r + 0.5) + jitterY)),
      })
    }
  }
  // Shuffle slots
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[slots[i], slots[j]] = [slots[j], slots[i]]
  }

  const isCategoryWave = question.mode === 'category'

  options.forEach((label, idx) => {
    const slot = slots[idx] ?? { x: width * 0.5, y: height * 0.45 }
    const palette = BALLOON_PALETTE[idx % BALLOON_PALETTE.length]
    const dir = Math.random() < 0.5 ? -1 : 1
    const baseVx = (24 + Math.random() * 28) * speedMul * (isCategoryWave ? 1.15 : 1)

    balloons.push({
      id: `b-${roundIndex}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      x: slot.x,
      y: slot.y,
      vx: isCategoryWave ? baseVx : baseVx * dir,
      vy: (Math.random() - 0.5) * 18 * speedMul,
      baseY: slot.y,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 12 + Math.random() * 14,
      swayFreq: (1.2 + Math.random() * 0.9) * speedMul,
      radius,
      label,
      isCorrect: question.correctAnswers.includes(label),
      specialType: 'none',
      color: palette.color,
      highlightColor: palette.highlight,
      popped: false,
      opacity: 1,
      scale: 0.2,
      isWaveDrift: isCategoryWave,
    })
  })

  if (specialType !== 'none') {
    const slot = slots[options.length] ?? { x: width * 0.8, y: height * 0.35 }
    const specialConfig: Record<
      Exclude<SpecialBalloonType, 'none'>,
      { label: string; color: string; highlight: string }
    > = {
      gold: { label: '+10 วิ', color: '#eab308', highlight: '#fef08a' },
      bomb: { label: 'ตัดช้อยส์', color: '#dc2626', highlight: '#fbbf24' },
      trap: { label: '-5 วิ', color: '#1f2937', highlight: '#6b7280' },
    }
    const cfg = specialConfig[specialType]
    const specialRadius = Math.max(32, Math.round(radius * 0.86))

    balloons.push({
      id: `b-special-${roundIndex}-${specialType}`,
      x: slot.x,
      y: slot.y,
      vx: (Math.random() < 0.5 ? -1 : 1) * (36 + Math.random() * 20) * speedMul,
      vy: (Math.random() - 0.5) * 20 * speedMul,
      baseY: slot.y,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 18,
      swayFreq: 2.0 * speedMul,
      radius: specialRadius,
      label: cfg.label,
      isCorrect: false,
      specialType,
      color: cfg.color,
      highlightColor: cfg.highlight,
      popped: false,
      opacity: 1,
      scale: 0.2,
    })
  }

  return balloons
}

export function updateBalloons(
  balloons: Balloon[],
  dt: number,
  width: number,
  height: number,
  elapsed: number,
  difficulty: Difficulty,
): void {
  const bottomLimit = height - (difficulty === 'hard' ? 76 : 38)
  const topLimit = 32

  for (const b of balloons) {
    if (b.popped) continue
    if (b.scale < 1) {
      b.scale = Math.min(1, b.scale + dt * 5.2)
    }

    b.x += b.vx * dt
    b.baseY += b.vy * dt
    b.y = b.baseY + Math.sin(elapsed * b.swayFreq + b.phase) * b.swayAmp

    const padX = b.radius + 10

    if (b.isWaveDrift) {
      if (b.x - b.radius > width + 18) {
        b.x = -b.radius - 10
      } else if (b.x + b.radius < -18) {
        b.x = width + b.radius + 10
      }
    } else {
      if (b.x < padX) {
        b.x = padX
        b.vx = Math.abs(b.vx)
      } else if (b.x > width - padX) {
        b.x = width - padX
        b.vx = -Math.abs(b.vx)
      }
    }

    if (b.baseY < topLimit + b.radius) {
      b.baseY = topLimit + b.radius
      b.vy = Math.abs(b.vy)
    } else if (b.baseY > bottomLimit - b.radius) {
      b.baseY = bottomLimit - b.radius
      b.vy = -Math.abs(b.vy)
    }
  }

  // Gentle separation between active balloons so text stays readable
  for (let i = 0; i < balloons.length; i++) {
    const a = balloons[i]
    if (a.popped) continue
    for (let j = i + 1; j < balloons.length; j++) {
      const b = balloons[j]
      if (b.popped) continue
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy) || 0.01
      const minDist = a.radius + b.radius + 10
      if (dist < minDist) {
        const overlap = (minDist - dist) * 0.5
        const nx = dx / dist
        const ny = dy / dist
        a.x -= nx * overlap * 0.5
        b.x += nx * overlap * 0.5
        a.baseY -= ny * overlap * 0.5
        b.baseY += ny * overlap * 0.5
      }
    }
  }
}

export function findHitBalloon(
  x: number,
  y: number,
  balloons: Balloon[],
  isTouch: boolean,
): Balloon | null {
  // Generous hitbox multiplier for fingers on mobile/tablet
  const hitScale = isTouch ? 1.32 : 1.16

  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i]
    if (b.popped) continue
    // Balloon visual is slightly taller vertically (ellipse rx=r, ry=r*1.12)
    const rx = b.radius * hitScale
    const ry = b.radius * 1.12 * hitScale
    const norm = ((x - b.x) / rx) ** 2 + ((y - b.y) / ry) ** 2
    if (norm <= 1) {
      return b
    }
  }
  return null
}
