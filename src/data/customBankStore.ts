import type { Difficulty, Question } from '../types/game'

const STORAGE_KEY = 'temple_fair_darts_custom_questions_v1'

export interface CustomQuestionInput {
  prompt: string
  options: string[]
  correctAnswer: string
  explanation: string
  difficulty?: Difficulty
  speakText?: string
}

const DEFAULT_CUSTOM_QUESTIONS: Question[] = [
  {
    id: 'custom-sample-1',
    subject: 'custom',
    difficulty: 'easy',
    mode: 'single',
    prompt: 'เมืองหลวงของประเทศไทยคือจังหวัดใด?',
    hintEmoji: '🇹🇭',
    options: ['กรุงเทพฯ', 'เชียงใหม่', 'อยุธยา', 'โคราช'],
    correctAnswers: ['กรุงเทพฯ'],
    explanation: 'กรุงเทพมหานครเป็นเมืองหลวงของประเทศไทยตั้งแต่สมัยรัชกาลที่ 1',
  },
  {
    id: 'custom-sample-2',
    subject: 'custom',
    difficulty: 'easy',
    mode: 'single',
    prompt: 'สีผสมระหว่าง "น้ำเงิน + เหลือง" ได้สีใด?',
    hintEmoji: '🎨',
    options: ['สีเขียว', 'สีม่วง', 'สีส้ม', 'สีน้ำตาล'],
    correctAnswers: ['สีเขียว'],
    explanation: 'แม่สีน้ำเงินผสมกับสีเหลืองจะได้สีเขียว',
  },
  {
    id: 'custom-sample-3',
    subject: 'custom',
    difficulty: 'medium',
    mode: 'single',
    prompt: 'วันสงกรานต์ตรงกับเดือนใดของทุกปี?',
    hintEmoji: '💦',
    options: ['เมษายน', 'มีนาคม', 'พฤษภาคม', 'มกราคม'],
    correctAnswers: ['เมษายน'],
    explanation: 'เทศกาลสงกรานต์จัดขึ้นวันที่ 13–15 เมษายนของทุกปี',
  },
]

export function loadCustomQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_CUSTOM_QUESTIONS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_CUSTOM_QUESTIONS
    return parsed
  } catch {
    return DEFAULT_CUSTOM_QUESTIONS
  }
}

export function saveCustomQuestions(questions: Question[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(questions))
}

export function createCustomQuestion(input: CustomQuestionInput): Question {
  const cleanOptions = Array.from(
    new Set(input.options.map((o) => o.trim()).filter(Boolean)),
  )
  const answer = input.correctAnswer.trim()
  if (!cleanOptions.includes(answer)) {
    cleanOptions.unshift(answer)
  }
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    subject: 'custom',
    difficulty: input.difficulty ?? 'easy',
    mode: 'single',
    prompt: input.prompt.trim(),
    hintEmoji: '📝',
    speakText: input.speakText?.trim() || undefined,
    options: cleanOptions,
    correctAnswers: [answer],
    explanation: input.explanation.trim() || `คำตอบที่ถูกต้องคือ ${answer}`,
  }
}

export function parseQuestionsFromJSON(text: string): Question[] {
  const parsed = JSON.parse(text)
  const list = Array.isArray(parsed) ? parsed : parsed.questions
  if (!Array.isArray(list)) {
    throw new Error('รูปแบบ JSON ต้องเป็นอาร์เรย์ของโจทย์')
  }
  const results: Question[] = []
  for (const item of list) {
    if (!item || typeof item.prompt !== 'string') continue
    const options: string[] = Array.isArray(item.options)
      ? item.options.map(String)
      : []
    const correct =
      typeof item.correctAnswer === 'string'
        ? item.correctAnswer
        : Array.isArray(item.correctAnswers) && item.correctAnswers[0]
          ? String(item.correctAnswers[0])
          : options[0]
    if (!correct || options.length < 2) continue
    results.push(
      createCustomQuestion({
        prompt: item.prompt,
        options,
        correctAnswer: correct,
        explanation: typeof item.explanation === 'string' ? item.explanation : '',
        difficulty:
          item.difficulty === 'medium' || item.difficulty === 'hard'
            ? item.difficulty
            : 'easy',
        speakText: typeof item.speakText === 'string' ? item.speakText : undefined,
      }),
    )
  }
  if (results.length === 0) {
    throw new Error('ไม่พบโจทย์ที่สมบูรณ์ในไฟล์ JSON')
  }
  return results
}

function splitCsvLine(line: string): string[] {
  const cols: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  cols.push(current.trim())
  return cols
}

/**
 * CSV format:
 * prompt,correctAnswer,wrong1,wrong2,wrong3,explanation
 */
export function parseQuestionsFromCSV(text: string): Question[] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    throw new Error('ไฟล์ CSV ว่างเปล่า')
  }

  const results: Question[] = []
  const startIndex = lines[0].toLowerCase().includes('prompt') ? 1 : 0

  for (let i = startIndex; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i])
    if (cols.length < 3) continue
    const [prompt, correctAnswer, w1, w2, w3, explanation = ''] = cols
    const options = [correctAnswer, w1, w2, w3].filter(Boolean)
    if (!prompt || !correctAnswer || options.length < 2) continue
    results.push(
      createCustomQuestion({
        prompt,
        options,
        correctAnswer,
        explanation,
      }),
    )
  }

  if (results.length === 0) {
    throw new Error('ไม่พบโจทย์ที่สมบูรณ์ในไฟล์ CSV (ต้องมีคอลัมน์ prompt,correctAnswer,wrong1,...)')
  }
  return results
}

export const SAMPLE_CSV_CONTENT = `prompt,correctAnswer,wrong1,wrong2,wrong3,explanation
ดาวเคราะห์สีแดงคือดาวใด?,ดาวอังคาร,ดาวพุธ,ดาวเสาร์,ดาวเนปจูน,ดาวอังคารมีฝุ่นเหล็กออกไซด์จึงเห็นเป็นสีแดง
7 × 8 เท่ากับเท่าไร?,56,54,48,64,7 คูณ 8 เท่ากับ 56
คำว่า "Friend" แปลว่าอะไร?,เพื่อน,ครู,พ่อแม่,พี่น้อง,Friend แปลว่า เพื่อน
`

export const SAMPLE_JSON_CONTENT = JSON.stringify(
  [
    {
      prompt: 'สัตว์ประจำชาติไทยคือสัตว์ชนิดใด?',
      options: ['ช้างไทย', 'เสือโคร่ง', 'นกยูง', 'ควายป่า'],
      correctAnswer: 'ช้างไทย',
      explanation: 'ช้างไทยเป็นสัตว์ประจำชาติไทยอย่างเป็นทางการ',
      difficulty: 'easy',
    },
    {
      prompt: '12 × 12 เท่ากับเท่าไร?',
      options: ['144', '124', '132', '156'],
      correctAnswer: '144',
      explanation: '12 คูณ 12 เท่ากับ 144',
      difficulty: 'medium',
    },
  ],
  null,
  2,
)
