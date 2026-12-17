import type { FloatingText, Particle } from '../types/game'

export function createPopParticles(
  x: number,
  y: number,
  color: string,
  count = 18,
): Particle[] {
  const particles: Particle[] = []
  const extras = ['#fef08a', '#ffffff', color]
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4
    const speed = 90 + Math.random() * 210
    const maxLife = 0.42 + Math.random() * 0.3
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      size: 4 + Math.random() * 6,
      color: extras[i % extras.length],
      alpha: 1,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 14,
      life: 0,
      maxLife,
    })
  }
  return particles
}

export function updateParticles(particles: Particle[], dt: number): Particle[] {
  const next: Particle[] = []
  for (const p of particles) {
    p.life += dt
    if (p.life >= p.maxLife) continue
    p.vy += 420 * dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.rotation += p.vRot * dt
    p.alpha = Math.max(0, 1 - p.life / p.maxLife)
    next.push(p)
  }
  return next
}

export function createFloatingText(
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1,
): FloatingText {
  return {
    x,
    y,
    vy: -68,
    text,
    color,
    alpha: 1,
    life: 0,
    maxLife: 0.95,
    scale,
  }
}

export function updateFloatingTexts(texts: FloatingText[], dt: number): FloatingText[] {
  const next: FloatingText[] = []
  for (const t of texts) {
    t.life += dt
    if (t.life >= t.maxLife) continue
    t.y += t.vy * dt
    t.vy *= 0.95
    t.alpha = Math.max(0, 1 - Math.pow(t.life / t.maxLife, 1.8))
    next.push(t)
  }
  return next
}
