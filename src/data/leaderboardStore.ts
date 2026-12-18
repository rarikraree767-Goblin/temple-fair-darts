import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore'
import { db, handleFirestoreError, OperationType } from '../firebase'
import type { GameResult, LeaderboardEntry, SubjectId } from '../types/game'

const PLAYER_NAME_KEY = 'temple_fair_darts_player_name_v1'
const LEADERBOARD_COLLECTION = 'leaderboard'

export interface SaveScoreOutcome {
  entryId: string | null
  overallRank: number | null
  subjectRank: number | null
  isNewBestOverall: boolean
  isNewPersonalBest: boolean
  pointsToNextRank: number | null
  nextRankPlayer: string | null
  savedOnline: boolean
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

function toIsoDate(val: unknown): string {
  if (val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString()
  }
  if (typeof val === 'string') return val
  return new Date().toISOString()
}

export function subscribeLeaderboard(
  onUpdate: (entries: LeaderboardEntry[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const q = query(
    collection(db, LEADERBOARD_COLLECTION),
    orderBy('score', 'desc'),
    limit(50),
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const items: LeaderboardEntry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data()
        return {
          id: docSnap.id,
          playerName: typeof d.playerName === 'string' ? d.playerName : 'นักปานิรนาม',
          subject: d.subject ?? 'math',
          difficulty: d.difficulty ?? 'easy',
          score: typeof d.score === 'number' ? d.score : 0,
          accuracy: typeof d.accuracy === 'number' ? d.accuracy : 0,
          maxCombo: typeof d.maxCombo === 'number' ? d.maxCombo : 0,
          createdAt: toIsoDate(d.createdAt),
        }
      })
      onUpdate(items)
    },
    (err) => {
      if (onError) onError(err)
      try {
        handleFirestoreError(err, OperationType.LIST, LEADERBOARD_COLLECTION)
      } catch {
        // Already logged in structured JSON format
      }
    },
  )
}

export async function submitScoreToFirestore(
  result: GameResult,
  ownerId: string,
): Promise<string> {
  const totalAttempts = result.correctCount + result.wrongCount
  const accuracy =
    totalAttempts > 0 ? Math.round((result.correctCount / totalAttempts) * 100) : 0

  const cleanName = (result.playerName.trim() || 'นักปางานวัด').slice(0, 30)
  const boundedScore = Math.max(0, Math.min(50000, Math.round(result.score)))
  const boundedAccuracy = Math.max(0, Math.min(100, accuracy))
  const boundedCombo = Math.max(0, Math.min(200, Math.round(result.maxCombo)))

  try {
    const ref = await addDoc(collection(db, LEADERBOARD_COLLECTION), {
      ownerId,
      playerName: cleanName,
      subject: result.subject,
      difficulty: result.difficulty,
      score: boundedScore,
      accuracy: boundedAccuracy,
      maxCombo: boundedCombo,
      createdAt: serverTimestamp(),
    })
    return ref.id
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, LEADERBOARD_COLLECTION)
  }
}

export function computeRankOutcome(
  allEntries: LeaderboardEntry[],
  result: GameResult,
  savedEntryId: string | null,
): SaveScoreOutcome {
  if (!savedEntryId) {
    return {
      entryId: null,
      overallRank: null,
      subjectRank: null,
      isNewBestOverall: false,
      isNewPersonalBest: false,
      pointsToNextRank: null,
      nextRankPlayer: null,
      savedOnline: false,
    }
  }

  const idx = allEntries.findIndex((e) => e.id === savedEntryId)
  const overallRank = idx >= 0 ? idx + 1 : null

  const sameSubject = allEntries.filter((e) => e.subject === result.subject)
  const subIdx = sameSubject.findIndex((e) => e.id === savedEntryId)
  const subjectRank = subIdx >= 0 ? subIdx + 1 : null

  const otherEntries = allEntries.filter((e) => e.id !== savedEntryId)
  const prevBestOverall =
    otherEntries.length > 0 ? Math.max(...otherEntries.map((e) => e.score)) : -1
  const prevPersonal = otherEntries.filter(
    (e) => e.playerName.toLowerCase() === result.playerName.trim().toLowerCase(),
  )
  const prevPersonalBest =
    prevPersonal.length > 0 ? Math.max(...prevPersonal.map((e) => e.score)) : -1

  let pointsToNextRank: number | null = null
  let nextRankPlayer: string | null = null
  if (overallRank !== null && overallRank > 1) {
    const above = allEntries[overallRank - 2]
    if (above) {
      pointsToNextRank = Math.max(1, above.score - result.score + 1)
      nextRankPlayer = above.playerName
    }
  }

  return {
    entryId: savedEntryId,
    overallRank,
    subjectRank,
    isNewBestOverall: result.score > prevBestOverall && result.score > 0,
    isNewPersonalBest: result.score > prevPersonalBest && result.score > 0,
    pointsToNextRank,
    nextRankPlayer,
    savedOnline: true,
  }
}

export function filterLeaderboard(
  entries: LeaderboardEntry[],
  subject: SubjectId | 'all',
  limitCount = 10,
): LeaderboardEntry[] {
  const filtered =
    subject === 'all' ? entries : entries.filter((e) => e.subject === subject)
  return filtered.slice(0, limitCount)
}
