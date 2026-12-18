import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { soundEngine } from './audio/soundEffects'
import { unlockSpeechAudio } from './audio/speech'
import { GameScreen } from './components/GameScreen'
import { HomeScreen } from './components/HomeScreen'
import { SummaryScreen } from './components/SummaryScreen'
import { TeacherModal } from './components/TeacherModal'
import { loadCustomQuestions, saveCustomQuestions } from './data/customBankStore'
import {
  computeRankOutcome,
  loadPlayerName,
  savePlayerName,
  submitScoreToFirestore,
  subscribeLeaderboard,
} from './data/leaderboardStore'
import { auth, signInWithGoogle, signOutUser } from './firebase'
import type {
  Difficulty,
  GameResult,
  LeaderboardEntry,
  Question,
  SubjectId,
} from './types/game'

type Screen = 'home' | 'playing' | 'summary'

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [user, setUser] = useState<User | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [popupBlocked, setPopupBlocked] = useState(false)

  const [playerName, setPlayerName] = useState<string>(() => loadPlayerName())
  const [subject, setSubject] = useState<SubjectId>('math')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [muted, setMuted] = useState(false)
  const [showTeacherModal, setShowTeacherModal] = useState(false)
  const [customQuestions, setCustomQuestions] = useState<Question[]>(() =>
    loadCustomQuestions(),
  )

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [lastResult, setLastResult] = useState<GameResult | null>(null)
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null)
  const [savingOnline, setSavingOnline] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [gameKey, setGameKey] = useState(0)

  // Track Firebase Auth state
  useEffect(() => {
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      if (nextUser) {
        setAuthError(null)
        setPopupBlocked(false)
      }
    })
  }, [])

  // Subscribe to real-time public Firestore Leaderboard across all devices
  useEffect(() => {
    const unsub = subscribeLeaderboard((entries) => {
      setLeaderboard(entries)
    })
    return () => unsub()
  }, [])

  const handleChangePlayerName = (name: string) => {
    setPlayerName(name)
    savePlayerName(name)
  }

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev
      soundEngine.setMuted(next)
      return next
    })
  }

  const handleUpdateCustomQuestions = (next: Question[]) => {
    setCustomQuestions(next)
    saveCustomQuestions(next)
  }

  const handleSignIn = async () => {
    setAuthError(null)
    setPopupBlocked(false)
    const res = await signInWithGoogle()
    if (res.errorMessage) {
      setAuthError(res.errorMessage)
      setPopupBlocked(Boolean(res.popupBlocked))
    }
    return res.user
  }

  const handleSignOut = async () => {
    await signOutUser()
  }

  const saveResultOnline = async (result: GameResult, uid: string) => {
    setSavingOnline(true)
    setSaveError(null)
    try {
      const id = await submitScoreToFirestore(result, uid)
      setSavedEntryId(id)
    } catch {
      setSaveError('ไม่สามารถบันทึกคะแนนออนไลน์ได้ กรุณาลองใหม่อีกครั้ง')
    } finally {
      setSavingOnline(false)
    }
  }

  const handleSignInAndSave = async () => {
    if (!lastResult) return
    setSaveError(null)
    setPopupBlocked(false)
    const res = await signInWithGoogle()
    if (res.user) {
      await saveResultOnline(lastResult, res.user.uid)
    } else if (res.errorMessage) {
      setSaveError(res.errorMessage)
      setPopupBlocked(Boolean(res.popupBlocked))
    }
  }

  const startGame = (overrideSubject?: SubjectId) => {
    unlockSpeechAudio()
    if (overrideSubject) {
      setSubject(overrideSubject)
    }
    const cleanName = playerName.trim() || 'นักปางานวัด'
    if (cleanName !== playerName) {
      handleChangePlayerName(cleanName)
    }
    setSavedEntryId(null)
    setSaveError(null)
    setGameKey((k) => k + 1)
    setScreen('playing')
  }

  const lastOutcome = useMemo(() => {
    if (!lastResult) return null
    return computeRankOutcome(leaderboard, lastResult, savedEntryId)
  }, [leaderboard, lastResult, savedEntryId])

  return (
    <>
      {screen === 'home' && (
        <HomeScreen
          playerName={playerName}
          selectedSubject={subject}
          selectedDifficulty={difficulty}
          customQuestionCount={customQuestions.length}
          leaderboard={leaderboard}
          muted={muted}
          signedInEmail={user?.email ?? null}
          authError={authError}
          popupBlocked={popupBlocked}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onChangePlayerName={handleChangePlayerName}
          onSelectSubject={setSubject}
          onSelectDifficulty={setDifficulty}
          onStartGame={() => startGame()}
          onOpenTeacherMode={() => setShowTeacherModal(true)}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'playing' && (
        <GameScreen
          key={gameKey}
          playerName={playerName.trim() || 'นักปางานวัด'}
          subject={subject}
          difficulty={difficulty}
          customQuestions={customQuestions}
          muted={muted}
          onToggleMute={handleToggleMute}
          onExit={() => setScreen('home')}
          onFinish={(result) => {
            setLastResult(result)
            setSavedEntryId(null)
            setSaveError(null)
            setScreen('summary')
            if (auth.currentUser) {
              void saveResultOnline(result, auth.currentUser.uid)
            }
          }}
        />
      )}

      {screen === 'summary' && lastResult && lastOutcome && (
        <SummaryScreen
          result={lastResult}
          outcome={lastOutcome}
          leaderboard={leaderboard}
          savingOnline={savingOnline}
          saveError={saveError}
          popupBlocked={popupBlocked}
          onSignInAndSave={() => void handleSignInAndSave()}
          onPlayAgain={() => startGame()}
          onBackHome={() => setScreen('home')}
        />
      )}

      {showTeacherModal && (
        <TeacherModal
          questions={customQuestions}
          onUpdateQuestions={handleUpdateCustomQuestions}
          onPlayCustom={() => {
            setShowTeacherModal(false)
            startGame('custom')
          }}
          onClose={() => setShowTeacherModal(false)}
        />
      )}
    </>
  )
}
