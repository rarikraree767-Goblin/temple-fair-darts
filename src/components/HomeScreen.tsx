import { useState } from 'react'
import {
  BookOpen,
  ExternalLink,
  LogIn,
  LogOut,
  Play,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  DIFFICULTY_META,
  SUBJECT_LIST,
  type Difficulty,
  type LeaderboardEntry,
  type SubjectId,
} from '../types/game'
import { FestivalLights } from './FestivalLights'
import { LeaderboardCard } from './LeaderboardCard'

interface HomeScreenProps {
  playerName: string
  selectedSubject: SubjectId
  selectedDifficulty: Difficulty
  customQuestionCount: number
  leaderboard: LeaderboardEntry[]
  muted: boolean
  signedInEmail: string | null
  authError: string | null
  popupBlocked: boolean
  onSignIn: () => void
  onSignOut: () => void
  onChangePlayerName: (name: string) => void
  onSelectSubject: (subject: SubjectId) => void
  onSelectDifficulty: (difficulty: Difficulty) => void
  onStartGame: () => void
  onOpenTeacherMode: () => void
  onToggleMute: () => void
}

export function HomeScreen({
  playerName,
  selectedSubject,
  selectedDifficulty,
  customQuestionCount,
  leaderboard,
  muted,
  signedInEmail,
  authError,
  popupBlocked,
  onSignIn,
  onSignOut,
  onChangePlayerName,
  onSelectSubject,
  onSelectDifficulty,
  onStartGame,
  onOpenTeacherMode,
  onToggleMute,
}: HomeScreenProps) {
  const [nameError, setNameError] = useState(false)

  const handleStart = () => {
    if (!playerName.trim()) {
      setNameError(true)
      return
    }
    setNameError(false)
    onStartGame()
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <FestivalLights />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 pb-10 pt-2 sm:px-6">
        {/* Top bar controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenTeacherMode}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300/40 bg-indigo-950/80 px-3.5 py-2 text-xs font-medium text-amber-100 transition hover:border-amber-300 hover:bg-indigo-900 cursor-pointer sm:text-sm"
          >
            <BookOpen className="h-4 w-4 text-amber-300" />
            <span>โหมดครู / คลังข้อสอบ ({customQuestionCount})</span>
          </button>

          <div className="flex items-center gap-2">
            {signedInEmail ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`ลงชื่อเข้าใช้แล้ว: ${signedInEmail}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-900/70 cursor-pointer sm:text-sm"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="max-w-[120px] truncate sm:max-w-[180px]">
                  {signedInEmail}
                </span>
                <LogOut className="h-3.5 w-3.5 text-emerald-300" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300/50 bg-sky-500/20 px-3 py-2 text-xs font-semibold text-sky-100 transition hover:bg-sky-500/35 cursor-pointer sm:text-sm"
              >
                <LogIn className="h-4 w-4 text-sky-300" />
                <span>เข้าสู่ระบบ Google (บันทึกออนไลน์)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-indigo-950/80 px-3 py-2 text-sm font-medium text-amber-100 transition hover:border-amber-300 hover:bg-indigo-900 cursor-pointer"
            >
              {muted ? (
                <>
                  <VolumeX className="h-4 w-4 text-rose-400" />
                  <span className="hidden sm:inline">ปิดเสียง</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                  <span className="hidden sm:inline">เปิดเสียง</span>
                </>
              )}
            </button>
          </div>
        </div>

        {authError && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/50 bg-amber-950/75 px-4 py-2.5 text-xs text-amber-100 sm:text-sm">
            <span>{authError}</span>
            {popupBlocked && typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1 font-bold text-indigo-950 hover:bg-amber-300"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in Browser to Sign In
              </a>
            )}
          </div>
        )}

        {/* Vintage Temple Fair Signboard */}
        <header className="relative overflow-hidden rounded-3xl p-1 carnival-stripes shadow-2xl">
          <div className="vintage-sign rounded-[20px] px-5 py-6 text-center sm:py-8">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold tracking-wide text-amber-200 border border-amber-300/40">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              ซุ้มเกมงานวัดดิจิทัล 2D • Leaderboard ออนไลน์ข้ามเครื่อง
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-amber-200 drop-shadow-[0_3px_0_rgba(69,10,10,0.95)] sm:text-5xl">
              🎈 ปาลูกโป่งงานวัดพิชิตความรู้ 🎯
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-amber-100/90 sm:text-base">
              เล็งให้แม่น ปาลูกโป่งคำตอบที่ใช่ สะสมคอมโบเปิดโหมดงานวัดสุดมันส์ในเวลา 60 วินาที!
            </p>
          </div>
        </header>

        {/* Step 1: Nickname Input */}
        <section className="rounded-2xl border border-amber-300/35 bg-indigo-950/75 p-4 backdrop-blur sm:p-5">
          <label
            htmlFor="player-nickname"
            className="font-display mb-2.5 flex items-center gap-2 text-lg font-bold text-amber-200"
          >
            <User className="h-5 w-5 text-amber-300" />
            <span>1. ใส่ชื่อเล่นของคุณก่อนเริ่มเล่น</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              id="player-nickname"
              type="text"
              maxLength={30}
              value={playerName}
              onChange={(e) => {
                onChangePlayerName(e.target.value)
                if (nameError && e.target.value.trim()) setNameError(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleStart()
              }}
              placeholder="พิมพ์ชื่อเล่น เช่น น้องต้นกล้า, พี่แป้ง..."
              className={`w-full rounded-xl border-2 bg-black/35 px-4 py-3 text-base font-medium text-white placeholder:text-amber-100/40 focus:outline-none transition ${
                nameError
                  ? 'border-rose-400 focus:border-rose-300'
                  : 'border-amber-300/35 focus:border-amber-300'
              }`}
            />
          </div>
          {nameError && (
            <p className="mt-1.5 text-xs font-medium text-rose-300">
              กรุณาใส่ชื่อเล่นก่อนเริ่มเกม เพื่อบันทึกคะแนนลง Leaderboard ครับ
            </p>
          )}
        </section>

        {/* Step 2: Subject Selection */}
        <section className="rounded-2xl border border-white/15 bg-indigo-950/65 p-4 backdrop-blur sm:p-5">
          <h2 className="font-display mb-3 text-lg font-bold text-amber-200">
            2. เลือกวิชาที่ต้องการท้าทาย
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SUBJECT_LIST.map((subj) => {
              const active = selectedSubject === subj.id
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
                  className={`group flex items-center gap-3.5 rounded-xl border-2 p-3.5 text-left transition cursor-pointer ${
                    active
                      ? 'border-amber-300 bg-amber-400/15 shadow-[0_0_20px_rgba(251,191,36,0.22)]'
                      : 'border-white/10 bg-white/5 hover:border-amber-200/40 hover:bg-white/10'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-2xl shadow-md ${subj.badgeColor}`}
                  >
                    {subj.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-bold text-white">
                        {subj.name}
                      </span>
                      {subj.id === 'custom' && (
                        <span className="rounded-full bg-fuchsia-500/30 px-2 py-0.5 text-xs font-semibold text-fuchsia-200">
                          {customQuestionCount} ข้อ
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-amber-100/75 sm:text-sm">{subj.subtitle}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Step 3: Difficulty Selection */}
        <section className="rounded-2xl border border-white/15 bg-indigo-950/65 p-4 backdrop-blur sm:p-5">
          <h2 className="font-display mb-3 text-lg font-bold text-amber-200">
            3. เลือกระดับความยาก
          </h2>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => {
              const meta = DIFFICULTY_META[diff]
              const active = selectedDifficulty === diff
              const accent =
                diff === 'easy'
                  ? 'text-emerald-300'
                  : diff === 'medium'
                    ? 'text-amber-300'
                    : 'text-rose-300'
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => onSelectDifficulty(diff)}
                  className={`flex flex-col items-center rounded-xl border-2 px-2 py-3 text-center transition cursor-pointer sm:px-4 ${
                    active
                      ? 'border-amber-300 bg-amber-400/15 shadow-[0_0_18px_rgba(251,191,36,0.2)]'
                      : 'border-white/10 bg-white/5 hover:border-amber-200/40 hover:bg-white/10'
                  }`}
                >
                  <span className={`font-display text-lg font-extrabold ${accent}`}>
                    {meta.label}
                  </span>
                  <span className="mt-1 text-[11px] leading-snug text-amber-100/80 sm:text-xs">
                    {meta.desc}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Start Button */}
        <button
          type="button"
          onClick={handleStart}
          className="font-display flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-4 text-xl font-extrabold text-indigo-950 shadow-[0_6px_0_#9a3412,0_12px_28px_rgba(249,115,22,0.45)] transition hover:brightness-110 active:translate-y-1 cursor-pointer sm:text-2xl"
        >
          <Play className="h-6 w-6 fill-indigo-950" />
          เริ่มปาลูกโป่งเลย!
        </button>

        {/* Special Items & Fever Legend */}
        <section className="grid grid-cols-2 gap-2.5 rounded-2xl border border-white/10 bg-black/25 p-3.5 text-xs text-amber-100/85 sm:grid-cols-4 sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔥</span>
            <span>ถูกติด 3 ข้อ: Fever ×2</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">⏱️</span>
            <span>ลูกสีทอง: เพิ่ม +10 วิ</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">💣</span>
            <span>ลูกระเบิด: ตัดช้อยส์ผิด</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">☠️</span>
            <span>ลูกสีดำ: กับดัก -5 วิ</span>
          </div>
        </section>

        {/* Live Online Leaderboard */}
        <LeaderboardCard
          entries={leaderboard}
          title="🏆 กระดานผู้นำออนไลน์ (Leaderboard ทุกเครื่อง)"
        />
      </main>
    </div>
  )
}
