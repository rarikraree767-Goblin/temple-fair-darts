export type SubjectId = 'math' | 'english' | 'science_social' | 'custom'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type QuestionMode = 'single' | 'category'

export type SpecialBalloonType = 'none' | 'gold' | 'bomb' | 'trap'

export interface Question {
  id: string
  subject: SubjectId
  difficulty: Difficulty
  mode: QuestionMode
  prompt: string
  hintEmoji?: string
  speakText?: string
  options: string[]
  correctAnswers: string[]
  explanation: string
}

export interface Balloon {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  baseY: number
  phase: number
  swayAmp: number
  swayFreq: number
  radius: number
  label: string
  isCorrect: boolean
  specialType: SpecialBalloonType
  color: string
  highlightColor: string
  popped: boolean
  opacity: number
  scale: number
  isWaveDrift?: boolean
}

export interface Dart {
  id: string
  x: number
  y: number
  startX: number
  startY: number
  targetX: number
  targetY: number
  vx: number
  vy: number
  angle: number
  progress: number
  duration: number
  isPhysicsThrow: boolean
  hitProcessed: boolean
  active: boolean
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  alpha: number
  rotation: number
  vRot: number
  life: number
  maxLife: number
}

export interface FloatingText {
  x: number
  y: number
  vy: number
  text: string
  color: string
  alpha: number
  life: number
  maxLife: number
  scale: number
}

export interface WrongAnswerRecord {
  questionPrompt: string
  chosenAnswer: string
  correctAnswer: string
  explanation: string
}

export interface GameResult {
  playerName: string
  subject: SubjectId
  difficulty: Difficulty
  score: number
  correctCount: number
  wrongCount: number
  maxCombo: number
  feverTriggered: number
  wrongAnswers: WrongAnswerRecord[]
}

export interface LeaderboardEntry {
  id: string
  playerName: string
  subject: SubjectId
  difficulty: Difficulty
  score: number
  accuracy: number
  maxCombo: number
  createdAt: string
}

export interface SubjectMeta {
  id: SubjectId
  name: string
  subtitle: string
  icon: string
  badgeColor: string
}

export const SUBJECT_LIST: SubjectMeta[] = [
  {
    id: 'math',
    name: 'คณิตศาสตร์',
    subtitle: 'สุ่มโจทย์คำนวณอัตโนมัติไม่ซ้ำ',
    icon: '🧮',
    badgeColor: 'from-amber-400 to-orange-500',
  },
  {
    id: 'english',
    name: 'ภาษาอังกฤษ',
    subtitle: 'ทายคำศัพท์พร้อมออกเสียงอัตโนมัติ',
    icon: '🔤',
    badgeColor: 'from-sky-400 to-blue-600',
  },
  {
    id: 'science_social',
    name: 'วิทยาศาสตร์ / สังคม',
    subtitle: 'ตอบคำถามและด่านคัดแยกหมวดหมู่',
    icon: '🌍',
    badgeColor: 'from-emerald-400 to-teal-600',
  },
  {
    id: 'custom',
    name: 'คลังข้อสอบครู',
    subtitle: 'โจทย์ที่สร้างเองหรือนำเข้า CSV/JSON',
    icon: '📝',
    badgeColor: 'from-fuchsia-400 to-purple-600',
  },
]

export const DIFFICULTY_META: Record<
  Difficulty,
  {
    label: string
    desc: string
    speedMultiplier: number
    optionCount: number
    dragAim: boolean
    basePoints: number
  }
> = {
  easy: {
    label: 'ง่าย',
    desc: 'ลูกโป่งลอยช้า • แตะหรือคลิกปาทันที',
    speedMultiplier: 0.85,
    optionCount: 4,
    dragAim: false,
    basePoints: 100,
  },
  medium: {
    label: 'ปานกลาง',
    desc: 'ลูกโป่งลอยเร็วขึ้น • 5 ตัวเลือก',
    speedMultiplier: 1.2,
    optionCount: 5,
    dragAim: false,
    basePoints: 130,
  },
  hard: {
    label: 'ยาก',
    desc: 'ลากเล็งองศาหรือแตะไว • ลอยเร็ว 6 ตัวเลือก',
    speedMultiplier: 1.55,
    optionCount: 6,
    dragAim: true,
    basePoints: 160,
  },
}
