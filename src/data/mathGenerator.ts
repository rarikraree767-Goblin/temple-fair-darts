import type { Difficulty, Question } from '../types/game'

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildNumberDistractors(answer: number, count: number, spread: number): string[] {
  const set = new Set<number>([answer])
  const offsets = [-10, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10]
  let guard = 0
  while (set.size < count && guard < 80) {
    guard++
    const useOffset = Math.random() < 0.7
    let candidate: number
    if (useOffset) {
      const off = offsets[randInt(0, offsets.length - 1)]
      candidate = answer + off
    } else {
      candidate = answer + randInt(-spread, spread)
    }
    if (candidate >= 0 && candidate !== answer) {
      set.add(candidate)
    }
  }
  while (set.size < count) {
    set.add(answer + set.size + 1)
  }
  return shuffle(Array.from(set).map(String))
}

export function generateMathQuestion(
  difficulty: Difficulty,
  usedPrompts: Set<string>,
): Question {
  const optionCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6
  let prompt = ''
  let answer = 0
  let explanation = ''

  for (let attempt = 0; attempt < 25; attempt++) {
    if (difficulty === 'easy') {
      const isAdd = Math.random() < 0.6
      if (isAdd) {
        const a = randInt(3, 19)
        const b = randInt(2, 18)
        answer = a + b
        prompt = `${a} + ${b} = ?`
        explanation = `${a} บวก ${b} เท่ากับ ${answer}`
      } else {
        const a = randInt(10, 29)
        const b = randInt(2, a - 1)
        answer = a - b
        prompt = `${a} - ${b} = ?`
        explanation = `${a} ลบ ${b} เหลือ ${answer}`
      }
    } else if (difficulty === 'medium') {
      const kind = randInt(0, 2)
      if (kind === 0) {
        const a = randInt(3, 12)
        const b = randInt(3, 12)
        answer = a * b
        prompt = `${a} × ${b} = ?`
        explanation = `สูตรคูณ ${a} × ${b} = ${answer}`
      } else if (kind === 1) {
        const b = randInt(2, 11)
        const q = randInt(3, 12)
        const a = b * q
        answer = q
        prompt = `${a} ÷ ${b} = ?`
        explanation = `${a} หารด้วย ${b} ได้ ${answer} (เพราะ ${b}×${answer}=${a})`
      } else {
        const a = randInt(18, 55)
        const b = randInt(12, 39)
        answer = a + b
        prompt = `${a} + ${b} = ?`
        explanation = `${a} + ${b} = ${answer}`
      }
    } else {
      const kind = randInt(0, 2)
      if (kind === 0) {
        const a = randInt(4, 12)
        const b = randInt(2, 9)
        const c = randInt(3, 15)
        answer = a * b + c
        prompt = `(${a} × ${b}) + ${c} = ?`
        explanation = `คิดในวงเล็บ ${a}×${b}=${a * b} แล้วบวก ${c} ได้ ${answer}`
      } else if (kind === 1) {
        const a = randInt(5, 13)
        answer = a * a
        prompt = `${a}² เท่ากับเท่าไร?`
        explanation = `${a} ยกกำลังสอง คือ ${a} × ${a} = ${answer}`
      } else {
        const b = randInt(3, 9)
        const q = randInt(5, 14)
        const a = b * q
        const c = randInt(2, 9)
        answer = q + c
        prompt = `(${a} ÷ ${b}) + ${c} = ?`
        explanation = `${a}÷${b}=${q} แล้วบวก ${c} เท่ากับ ${answer}`
      }
    }

    if (!usedPrompts.has(prompt)) {
      usedPrompts.add(prompt)
      break
    }
  }

  return {
    id: `math-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    subject: 'math',
    difficulty,
    mode: 'single',
    prompt,
    hintEmoji: '🧮',
    options: buildNumberDistractors(answer, optionCount, difficulty === 'hard' ? 18 : 12),
    correctAnswers: [String(answer)],
    explanation,
  }
}
