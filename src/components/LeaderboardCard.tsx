import { useState } from 'react'
import { Crown, Trophy } from 'lucide-react'
import { filterLeaderboard } from '../data/leaderboardStore'
import {
  DIFFICULTY_META,
  SUBJECT_LIST,
  type LeaderboardEntry,
  type SubjectId,
} from '../types/game'

interface LeaderboardCardProps {
  entries: LeaderboardEntry[]
  highlightEntryId?: string
  initialFilter?: SubjectId | 'all'
  title?: string
}

const FILTER_TABS: Array<{ id: SubjectId | 'all'; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'math', label: 'คณิตฯ' },
  { id: 'english', label: 'อังกฤษ' },
  { id: 'science_social', label: 'วิทย์/สังคม' },
  { id: 'custom', label: 'คลังครู' },
]

function getRankBadge(rank: number) {
  if (rank === 1) return '🥇'
  if (rank === 2) return '🥈'
  if (rank === 3) return '🥉'
  return `#${rank}`
}

export function LeaderboardCard({
  entries,
  highlightEntryId,
  initialFilter = 'all',
  title = '🏆 กระดานผู้นำ (Leaderboard)',
}: LeaderboardCardProps) {
  const [filter, setFilter] = useState<SubjectId | 'all'>(initialFilter)
  const visible = filterLeaderboard(entries, filter, 10)

  const getSubjectName = (id: SubjectId) =>
    SUBJECT_LIST.find((s) => s.id === id)?.name ?? id

  return (
    <section className="rounded-2xl border border-amber-300/30 bg-indigo-950/75 p-4 backdrop-blur sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display flex items-center gap-2 text-lg font-bold text-amber-200">
          <Trophy className="h-5 w-5 text-amber-300" />
          <span>{title}</span>
        </h2>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-indigo-950 shadow'
                    : 'bg-white/10 text-amber-100/80 hover:bg-white/20'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-black/25 px-4 py-6 text-center text-sm text-amber-100/75">
          ยังไม่มีสถิติในหมวดนี้ — เล่นให้จบรอบเพื่อขึ้นเป็นอันดับ 1 คนแรกเลย! 🎯
        </div>
      ) : (
        <div className="space-y-2">
          {visible.map((item, idx) => {
            const rank = idx + 1
            const isCurrent = highlightEntryId === item.id
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition ${
                  isCurrent
                    ? 'border-amber-300 bg-amber-400/20 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                    : rank === 1
                      ? 'border-amber-400/40 bg-amber-500/10'
                      : 'border-white/10 bg-black/25'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/30 font-display text-sm font-extrabold text-amber-200">
                    {getRankBadge(rank)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {rank === 1 && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />}
                      <span className="truncate font-display text-sm font-bold text-white sm:text-base">
                        {item.playerName}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-indigo-950">
                          รอบนี้
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-amber-100/70 sm:text-xs">
                      {getSubjectName(item.subject)} • {DIFFICULTY_META[item.difficulty].label} • แม่นยำ {item.accuracy}% • คอมโบ {item.maxCombo}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="font-display text-base font-extrabold text-amber-300 sm:text-lg">
                    {item.score.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-amber-100/60">คะแนน</div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
