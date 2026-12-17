import type { GameResult, LeaderboardEntry, SubjectId } from '../types/game'

const LEADERBOARD_KEY = 'temple_fair_darts_leaderboard_v1'
const PLAYER_NAME_KEY = 'temple_fair_darts_player_name_v1'
const MAX_ENTRIES = 50

export interface SaveScoreOutcome {
  entry: LeaderboardEntry
  allEntries: LeaderboardEntry[]
  overallRank: number
  subjectRank: number
  isNewBestOverall: boolean
  isNewPersonalBest: boolean
  pointsToNextRank: number | null
  nextRankPlayer: string | null
}

export function loadPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name.trim())
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

function sortEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
}

export function recordLeaderboardScore(result: GameResult): SaveScoreOutcome {
  const existing = loadLeaderboard()
  const totalAttempts = result.correctCount + result.wrongCount
  const accuracy =
    totalAttempts > 0 ? Math.round((result.correctCount / totalAttempts) * 100) : 0

  const prevBestOverall = existing.length > 0 ? Math.max(...existing.map((e) => e.score)) : -1
  const prevPersonalEntries = existing.filter(
    (e) => e.playerName.toLowerCase() === result.playerName.toLowerCase(),
  )
  const prevPersonalBest =
    prevPersonalEntries.length > 0
      ? Math.max(...prevPersonalEntries.map((e) => e.score))
      : -1

  const entry: LeaderboardEntry = {
    id: `lb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    playerName: result.playerName.trim() || 'นักปานิรนาม',
    subject: result.subject,
    difficulty: result.difficulty,
    score: result.score,
    accuracy,
    maxCombo: result.maxCombo,
    createdAt: new Date().toISOString(),
  }

  const allEntries = sortEntries([entry, ...existing]).slice(0, MAX_ENTRIES)
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(allEntries))
  } catch {
    // Ignore storage errors
  }

  const overallRank = allEntries.findIndex((e) => e.id === entry.id) + 1
  const sameSubject = allEntries.filter((e) => e.subject === result.subject)
  const subjectRank = sameSubject.findIndex((e) => e.id === entry.id) + 1

  let pointsToNextRank: number | null = null
  let nextRankPlayer: string | null = null
  if (overallRank > 1) {
    const above = allEntries[overallRank - 2]
    if (above) {
      pointsToNextRank = Math.max(1, above.score - entry.score + 1)
      nextRankPlayer = above.playerName
    }
  }

  return {
    entry,
    allEntries,
    overallRank,
    subjectRank,
    isNewBestOverall: result.score > prevBestOverall && result.score > 0,
    isNewPersonalBest: result.score > prevPersonalBest && result.score > 0,
    pointsToNextRank,
    nextRankPlayer,
  }
}

export function filterLeaderboard(
  entries: LeaderboardEntry[],
  subject: SubjectId | 'all',
  limit = 10,
): LeaderboardEntry[] {
  const filtered =
    subject === 'all' ? entries : entries.filter((e) => e.subject === subject)
  return filtered.slice(0, limit)
}
