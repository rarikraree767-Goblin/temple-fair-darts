import { CheckCircle2, Flame, Home, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import type { SaveScoreOutcome } from '../data/leaderboardStore'
import { DIFFICULTY_META, SUBJECT_LIST, type GameResult } from '../types/game'
import { FestivalLights } from './FestivalLights'
import { LeaderboardCard } from './LeaderboardCard'

interface SummaryScreenProps {
  result: GameResult
  outcome: SaveScoreOutcome
  onPlayAgain: () => void
  onBackHome: () => void
}

function getMedal(score: number): { emoji: string; title: string; badgeClass: string } {
  if (score >= 1200) {
    return {
      emoji: '🥇',
      title: 'เหรียญทอง — เซียนงานวัดตัวจริง!',
      badgeClass: 'from-amber-300 via-yellow-400 to-amber-500 text-indigo-950',
    }
  }
  if (score >= 600) {
    return {
      emoji: '🥈',
      title: 'เหรียญเงิน — มือแม่นประจำซุ้ม!',
      badgeClass: 'from-slate-200 via-zinc-300 to-slate-400 text-slate-900',
    }
  }
  if (score >= 200) {
    return {
      emoji: '🥉',
      title: 'เหรียญทองแดง — ฟอร์มกำลังมาแรง!',
      badgeClass: 'from-orange-300 via-amber-600 to-orange-700 text-white',
    }
  }
  return {
    emoji: '🎈',
    title: 'นักปามือใหม่ — ลองอีกรอบต้องแม่นขึ้นแน่!',
    badgeClass: 'from-indigo-400 to-purple-600 text-white',
  }
}

export function SummaryScreen({
  result,
  outcome,
  onPlayAgain,
  onBackHome,
}: SummaryScreenProps) {
  const medal = getMedal(result.score)
  const totalAttempts = result.correctCount + result.wrongCount
  const accuracy =
    totalAttempts > 0 ? Math.round((result.correctCount / totalAttempts) * 100) : 0
  const subjectName =
    SUBJECT_LIST.find((s) => s.id === result.subject)?.name ?? result.subject
  const diffLabel = DIFFICULTY_META[result.difficulty].label

  return (
    <div className="min-h-dvh flex flex-col">
      <FestivalLights feverMode={result.score >= 1200 || outcome.isNewBestOverall} />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pb-10 pt-2 sm:px-6">
        {/* Medal & Score Card */}
        <section className="vintage-sign rounded-3xl px-5 py-6 text-center">
          <div className="text-5xl sm:text-6xl">{medal.emoji}</div>

          <p className="mt-2 font-display text-base font-bold text-amber-100 sm:text-lg">
            ผู้เล่น: <span className="text-amber-300">{result.playerName}</span> • อันดับที่{' '}
            <span className="text-emerald-300">#{outcome.overallRank}</span> บน Leaderboard
          </p>

          <div
            className={`mx-auto mt-2 inline-block rounded-full bg-gradient-to-r px-4 py-1 font-display text-sm font-extrabold shadow sm:text-base ${medal.badgeClass}`}
          >
            {medal.title}
          </div>

          <p className="mt-2 text-xs text-amber-100/80 sm:text-sm">
            วิชา: {subjectName} • ระดับ: {diffLabel}
          </p>

          <div className="mt-4 font-display text-5xl font-extrabold text-amber-300 drop-shadow sm:text-6xl">
            {result.score.toLocaleString()}
            <span className="ml-2 text-xl font-semibold text-amber-100">คะแนน</span>
          </div>

          {/* Motivation Banner */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {outcome.isNewBestOverall && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-400/25 px-3 py-1 text-xs font-bold text-amber-200 sm:text-sm">
                <Sparkles className="h-3.5 w-3.5" />
                สถิติสูงสุดใหม่ของตาราง!
              </span>
            )}
            {!outcome.isNewBestOverall && outcome.isNewPersonalBest && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/60 bg-emerald-500/25 px-3 py-1 text-xs font-bold text-emerald-200 sm:text-sm">
                <Sparkles className="h-3.5 w-3.5" />
                ทำลายสถิติเดิมของตัวเองสำเร็จ!
              </span>
            )}
            {outcome.pointsToNextRank !== null && outcome.nextRankPlayer && (
              <span className="inline-flex items-center gap-1 rounded-full border border-orange-300/50 bg-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-100 sm:text-sm">
                <Flame className="h-3.5 w-3.5 text-orange-300" />
                อีกเพียง {outcome.pointsToNextRank.toLocaleString()} คะแนน จะแซง {outcome.nextRankPlayer} ขึ้นอันดับ #{outcome.overallRank - 1}!
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
            <div className="rounded-xl bg-black/25 p-3 border border-amber-300/20">
              <div className="text-xs text-amber-100/75">ความแม่นยำ</div>
              <div className="font-display text-xl font-bold text-emerald-300 sm:text-2xl">
                {accuracy}%
              </div>
            </div>
            <div className="rounded-xl bg-black/25 p-3 border border-amber-300/20">
              <div className="text-xs text-amber-100/75">ปาถูก / พลาด</div>
              <div className="font-display text-xl font-bold text-white sm:text-2xl">
                {result.correctCount} / {result.wrongCount}
              </div>
            </div>
            <div className="rounded-xl bg-black/25 p-3 border border-amber-300/20">
              <div className="text-xs text-amber-100/75">คอมโบสูงสุด</div>
              <div className="font-display text-xl font-bold text-amber-300 sm:text-2xl">
                {result.maxCombo} 🔥
              </div>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="font-display flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-400 to-orange-500 py-3.5 text-lg font-extrabold text-indigo-950 shadow-lg transition hover:brightness-110 cursor-pointer"
          >
            <RotateCcw className="h-5 w-5" />
            เล่นใหม่อีกครั้งเพื่อทำลายสถิติ
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="font-display flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-indigo-950/85 py-3.5 text-lg font-bold text-amber-100 transition hover:bg-indigo-900 cursor-pointer"
          >
            <Home className="h-5 w-5" />
            กลับหน้าแรกเปลี่ยนวิชา
          </button>
        </div>

        {/* Leaderboard */}
        <LeaderboardCard
          entries={outcome.allEntries}
          highlightEntryId={outcome.entry.id}
          initialFilter="all"
          title="🏆 อันดับคะแนน Leaderboard"
        />

        {/* Wrong Answers Review */}
        <section className="rounded-2xl border border-white/15 bg-indigo-950/75 p-4 backdrop-blur sm:p-5">
          <h2 className="font-display mb-3 text-lg font-bold text-amber-200">
            📚 สรุปเฉลยเฉพาะข้อที่ตอบผิด ({result.wrongAnswers.length} ข้อ)
          </h2>

          {result.wrongAnswers.length === 0 ? (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-emerald-200">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
              <p className="text-sm sm:text-base">
                ยอดเยี่ยมมาก! รอบนี้คุณไม่ตอบผิดเลยสักข้อเดียว
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {result.wrongAnswers.map((item, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-rose-400/25 bg-black/25 p-3.5 text-sm"
                >
                  <div className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <div className="flex-1">
                      <p className="font-display font-bold text-white">
                        {idx + 1}. {item.questionPrompt}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-md bg-rose-500/25 px-2 py-0.5 text-rose-200">
                          ปาโดน: {item.chosenAnswer}
                        </span>
                        <span className="rounded-md bg-emerald-500/25 px-2 py-0.5 text-emerald-200">
                          คำตอบที่ถูก: {item.correctAnswer}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-amber-100/85">
                        💡 {item.explanation}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}
