import type { Difficulty, Question } from '../types/game'

interface VocabEntry {
  word: string
  meaning: string
  emoji: string
  difficulty: Difficulty
  explanation: string
}

const VOCAB_ENTRIES: VocabEntry[] = [
  // Easy
  { word: 'Apple', meaning: 'แอปเปิล', emoji: '🍎', difficulty: 'easy', explanation: 'Apple แปลว่า แอปเปิล' },
  { word: 'Tiger', meaning: 'เสือ', emoji: '🐯', difficulty: 'easy', explanation: 'Tiger แปลว่า เสือ' },
  { word: 'Sun', meaning: 'ดวงอาทิตย์', emoji: '☀️', difficulty: 'easy', explanation: 'Sun แปลว่า ดวงอาทิตย์' },
  { word: 'Book', meaning: 'หนังสือ', emoji: '📚', difficulty: 'easy', explanation: 'Book แปลว่า หนังสือ' },
  { word: 'Water', meaning: 'น้ำ', emoji: '💧', difficulty: 'easy', explanation: 'Water แปลว่า น้ำ' },
  { word: 'House', meaning: 'บ้าน', emoji: '🏠', difficulty: 'easy', explanation: 'House แปลว่า บ้าน' },
  { word: 'Train', meaning: 'รถไฟ', emoji: '🚆', difficulty: 'easy', explanation: 'Train แปลว่า รถไฟ' },
  { word: 'Smile', meaning: 'ยิ้ม', emoji: '😊', difficulty: 'easy', explanation: 'Smile แปลว่า ยิ้ม' },
  { word: 'Star', meaning: 'ดวงดาว', emoji: '⭐', difficulty: 'easy', explanation: 'Star แปลว่า ดวงดาว' },
  { word: 'Fish', meaning: 'ปลา', emoji: '🐟', difficulty: 'easy', explanation: 'Fish แปลว่า ปลา' },
  { word: 'Bird', meaning: 'นก', emoji: '🐦', difficulty: 'easy', explanation: 'Bird แปลว่า นก' },
  { word: 'Milk', meaning: 'นม', emoji: '🥛', difficulty: 'easy', explanation: 'Milk แปลว่า นม' },

  // Medium
  { word: 'Library', meaning: 'ห้องสมุด', emoji: '🏛️', difficulty: 'medium', explanation: 'Library แปลว่า ห้องสมุด' },
  { word: 'Mountain', meaning: 'ภูเขา', emoji: '⛰️', difficulty: 'medium', explanation: 'Mountain แปลว่า ภูเขา' },
  { word: 'Kitchen', meaning: 'ห้องครัว', emoji: '🍳', difficulty: 'medium', explanation: 'Kitchen แปลว่า ห้องครัว' },
  { word: 'Weather', meaning: 'สภาพอากาศ', emoji: '🌦️', difficulty: 'medium', explanation: 'Weather แปลว่า สภาพอากาศ' },
  { word: 'Bridge', meaning: 'สะพาน', emoji: '🌉', difficulty: 'medium', explanation: 'Bridge แปลว่า สะพาน' },
  { word: 'Compass', meaning: 'เข็มทิศ', emoji: '🧭', difficulty: 'medium', explanation: 'Compass แปลว่า เข็มทิศ' },
  { word: 'Harvest', meaning: 'เก็บเกี่ยว', emoji: '🌾', difficulty: 'medium', explanation: 'Harvest แปลว่า การเก็บเกี่ยว' },
  { word: 'Lantern', meaning: 'โคมไฟ', emoji: '🏮', difficulty: 'medium', explanation: 'Lantern แปลว่า โคมไฟ' },
  { word: 'Festival', meaning: 'เทศกาล', emoji: '🎪', difficulty: 'medium', explanation: 'Festival แปลว่า เทศกาล' },
  { word: 'Journey', meaning: 'การเดินทาง', emoji: '🧳', difficulty: 'medium', explanation: 'Journey แปลว่า การเดินทาง' },
  { word: 'Science', meaning: 'วิทยาศาสตร์', emoji: '🔬', difficulty: 'medium', explanation: 'Science แปลว่า วิทยาศาสตร์' },
  { word: 'Honest', meaning: 'ซื่อสัตย์', emoji: '🤝', difficulty: 'medium', explanation: 'Honest แปลว่า ซื่อสัตย์' },

  // Hard
  { word: 'Gravity', meaning: 'แรงโน้มถ่วง', emoji: '🪐', difficulty: 'hard', explanation: 'Gravity แปลว่า แรงโน้มถ่วง' },
  { word: 'Eclipse', meaning: 'อุปราคา', emoji: '🌑', difficulty: 'hard', explanation: 'Eclipse แปลว่า อุปราคา (สุริยุปราคา/จันทรุปราคา)' },
  { word: 'Courage', meaning: 'ความกล้าหาญ', emoji: '🦁', difficulty: 'hard', explanation: 'Courage แปลว่า ความกล้าหาญ' },
  { word: 'Curiosity', meaning: 'ความอยากรู้อยากเห็น', emoji: '🔍', difficulty: 'hard', explanation: 'Curiosity แปลว่า ความอยากรู้อยากเห็น' },
  { word: 'Harmony', meaning: 'ความกลมกลืน', emoji: '🎵', difficulty: 'hard', explanation: 'Harmony แปลว่า ความกลมกลืน/สามัคคี' },
  { word: 'Strategy', meaning: 'กลยุทธ์', emoji: '♟️', difficulty: 'hard', explanation: 'Strategy แปลว่า กลยุทธ์หรือแผนการ' },
  { word: 'Horizon', meaning: 'เส้นขอบฟ้า', emoji: '🌅', difficulty: 'hard', explanation: 'Horizon แปลว่า เส้นขอบฟ้า' },
  { word: 'Resilient', meaning: 'ยืดหยุ่น/ฟื้นตัวไว', emoji: '🌱', difficulty: 'hard', explanation: 'Resilient แปลว่า ปรับตัวและฟื้นตัวได้เก่ง' },
  { word: 'Heritage', meaning: 'มรดกทางวัฒนธรรม', emoji: '🏯', difficulty: 'hard', explanation: 'Heritage แปลว่า มรดกที่สืบทอดมา' },
  { word: 'Velocity', meaning: 'ความเร็วที่มีทิศทาง', emoji: '🚀', difficulty: 'hard', explanation: 'Velocity แปลว่า ความเร็ว (ปริมาณเวกเตอร์)' },
]

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function getEnglishQuestions(difficulty: Difficulty): Question[] {
  const optionCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6
  const pool = VOCAB_ENTRIES.filter((v) => v.difficulty === difficulty)
  const fallbackPool = VOCAB_ENTRIES

  return shuffle(pool).map((entry, idx) => {
    const distractors = shuffle(
      fallbackPool.filter((other) => other.word !== entry.word),
    )
      .slice(0, optionCount - 1)
      .map((d) => d.word)

    return {
      id: `eng-${difficulty}-${idx}-${entry.word}`,
      subject: 'english',
      difficulty,
      mode: 'single',
      prompt: `คำศัพท์ใดแปลว่า "${entry.meaning}" ?`,
      hintEmoji: entry.emoji,
      speakText: entry.word,
      options: shuffle([entry.word, ...distractors]),
      correctAnswers: [entry.word],
      explanation: entry.explanation,
    }
  })
}
