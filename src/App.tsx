import { useState } from 'react'
import { soundEngine } from './audio/soundEffects'
import { unlockSpeechAudio } from './audio/speech'
import { GameScreen } from './components/GameScreen'
import { HomeScreen } from './components/HomeScreen'
import { SummaryScreen } from './components/SummaryScreen'
import { TeacherModal } from './components/TeacherModal'
import { loadCustomQuestions, saveCustomQuestions } from './data/customBankStore'
import {
  loadLeaderboard,
  loadPlayerName,
  recordLeaderboardScore,
  savePlayerName,
  type SaveScoreOutcome,
} from './data/leaderboardStore'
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
  const [playerName, setPlayerName] = useState<string>(() => loadPlayerName())
  const [subject, setSubject] = useState<SubjectId>('math')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [muted, setMuted] = useState(false)
  const [showTeacherModal, setShowTeacherModal] = useState(false)
  const [customQuestions, setCustomQuestions] = useState<Question[]>(() =>
    loadCustomQuestions(),
  )
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard(),
  )
  const [lastResult, setLastResult] = useState<GameResult | null>(null)
  const [lastOutcome, setLastOutcome] = useState<SaveScoreOutcome | null>(null)
  const [gameKey, setGameKey] = useState(0)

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

  const startGame = (overrideSubject?: SubjectId) => {
    unlockSpeechAudio()
    if (overrideSubject) {
      setSubject(overrideSubject)
    }
    const cleanName = playerName.trim() || 'นักปางานวัด'
    if (cleanName !== playerName) {
      handleChangePlayerName(cleanName)
    }
    setGameKey((k) => k + 1)
    setScreen('playing')
  }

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
            const outcome = recordLeaderboardScore(result)
            setLeaderboard(outcome.allEntries)
            setLastResult(result)
            setLastOutcome(outcome)
            setScreen('summary')
          }}
        />
      )}

      {screen === 'summary' && lastResult && lastOutcome && (
        <SummaryScreen
          result={lastResult}
          outcome={lastOutcome}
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
