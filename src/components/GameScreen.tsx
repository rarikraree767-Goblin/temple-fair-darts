import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Flame, Timer, Trophy, Volume2, VolumeX } from 'lucide-react'
import { soundEngine } from '../audio/soundEffects'
import { speakWord, stopSpeech, unlockSpeechAudio } from '../audio/speech'
import { getEnglishQuestions } from '../data/englishBank'
import { generateMathQuestion } from '../data/mathGenerator'
import { getScienceSocialQuestions } from '../data/scienceSocialBank'
import {
  createFloatingText,
  createPopParticles,
  updateFloatingTexts,
  updateParticles,
} from '../game/particles'
import {
  findHitBalloon,
  spawnBalloonsForQuestion,
  updateBalloons,
} from '../game/physics'
import { renderGameCanvas, type AimPreview } from '../game/renderer'
import {
  DIFFICULTY_META,
  type Balloon,
  type Dart,
  type Difficulty,
  type FloatingText,
  type GameResult,
  type Particle,
  type Question,
  type SubjectId,
  type WrongAnswerRecord,
} from '../types/game'
import { FestivalLights } from './FestivalLights'

interface GameScreenProps {
  playerName: string
  subject: SubjectId
  difficulty: Difficulty
  customQuestions: Question[]
  muted: boolean
  onToggleMute: () => void
  onExit: () => void
  onFinish: (result: GameResult) => void
}

const ROUND_DURATION = 60

export function GameScreen({
  playerName,
  subject,
  difficulty,
  customQuestions,
  muted,
  onToggleMute,
  onExit,
  onFinish,
}: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [feverMode, setFeverMode] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [categoryFound, setCategoryFound] = useState(0)
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'wrong' | 'info'
    text: string
  } | null>(null)

  // Mutable game-loop refs for 60fps Canvas without React re-render lag
  const sizeRef = useRef({ width: 800, height: 460 })
  const balloonsRef = useRef<Balloon[]>([])
  const dartsRef = useRef<Dart[]>([])
  const particlesRef = useRef<Particle[]>([])
  const textsRef = useRef<FloatingText[]>([])
  const aimRef = useRef<AimPreview | null>(null)
  const dragStartRef = useRef<{ x: number; y: number; time: number; isTouch: boolean } | null>(
    null,
  )

  const questionRef = useRef<Question | null>(null)
  const queueRef = useRef<Question[]>([])
  const queueIdxRef = useRef(0)
  const usedMathPromptsRef = useRef<Set<string>>(new Set())
  const roundIdxRef = useRef(0)
  const foundInCategoryRef = useRef<Set<string>>(new Set())

  const scoreRef = useRef(0)
  const comboRef = useRef(0)
  const maxComboRef = useRef(0)
  const feverRef = useRef(false)
  const feverCountRef = useRef(0)
  const correctCountRef = useRef(0)
  const wrongCountRef = useRef(0)
  const wrongAnswersRef = useRef<WrongAnswerRecord[]>([])
  const timeLeftRef = useRef(ROUND_DURATION)
  const finishedRef = useRef(false)
  const mutedRef = useRef(muted)
  const feedbackTimerRef = useRef<number | null>(null)
  const roundTransitioningRef = useRef(false)
  const nextRoundTimerRef = useRef<number | null>(null)
  const speakTimerRef = useRef<number | null>(null)

  useEffect(() => {
    mutedRef.current = muted
  }, [muted])

  const showBanner = useCallback((type: 'wrong' | 'info', text: string) => {
    setFeedbackBanner({ type, text })
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackBanner(null)
    }, 3200)
  }, [])

  const getNextQuestion = useCallback((): Question => {
    if (subject === 'math') {
      return generateMathQuestion(difficulty, usedMathPromptsRef.current)
    }
    if (queueRef.current.length === 0) {
      if (subject === 'english') {
        queueRef.current = getEnglishQuestions(difficulty)
      } else if (subject === 'science_social') {
        queueRef.current = getScienceSocialQuestions(difficulty)
      } else {
        queueRef.current =
          customQuestions.length > 0
            ? [...customQuestions].sort(() => Math.random() - 0.5)
            : getEnglishQuestions(difficulty)
      }
      queueIdxRef.current = 0
    }
    const q = queueRef.current[queueIdxRef.current % queueRef.current.length]
    queueIdxRef.current += 1
    return q
  }, [subject, difficulty, customQuestions])

  const loadNextRound = useCallback(() => {
    if (nextRoundTimerRef.current) {
      window.clearTimeout(nextRoundTimerRef.current)
      nextRoundTimerRef.current = null
    }
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current)
      speakTimerRef.current = null
    }
    roundTransitioningRef.current = false

    const q = getNextQuestion()
    questionRef.current = q
    setCurrentQuestion(q)
    foundInCategoryRef.current = new Set()
    setCategoryFound(0)
    roundIdxRef.current += 1

    const { width, height } = sizeRef.current
    balloonsRef.current = spawnBalloonsForQuestion(
      q,
      width,
      height,
      difficulty,
      roundIdxRef.current,
    )

    if (q.speakText && !mutedRef.current) {
      const wordToSpeak = q.speakText
      speakTimerRef.current = window.setTimeout(() => {
        speakTimerRef.current = null
        if (!finishedRef.current && !mutedRef.current) {
          speakWord(wordToSpeak, mutedRef.current)
        }
      }, 180)
    }
  }, [difficulty, getNextQuestion])

  const finishGame = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    if (nextRoundTimerRef.current) {
      window.clearTimeout(nextRoundTimerRef.current)
      nextRoundTimerRef.current = null
    }
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current)
      speakTimerRef.current = null
    }
    stopSpeech()
    soundEngine.playTimeUp()
    onFinish({
      playerName,
      subject,
      difficulty,
      score: scoreRef.current,
      correctCount: correctCountRef.current,
      wrongCount: wrongCountRef.current,
      maxCombo: maxComboRef.current,
      feverTriggered: feverCountRef.current,
      wrongAnswers: wrongAnswersRef.current,
    })
  }, [difficulty, onFinish, playerName, subject])

  const handleBalloonHit = useCallback(
    (balloon: Balloon) => {
      if (balloon.popped || finishedRef.current) return
      balloon.popped = true
      soundEngine.playBalloonPop()

      particlesRef.current.push(
        ...createPopParticles(balloon.x, balloon.y, balloon.color, 20),
      )

      // Special item balloons
      if (balloon.specialType === 'gold') {
        soundEngine.playGoldBonus()
        timeLeftRef.current = Math.min(99, timeLeftRef.current + 10)
        setTimeLeft(timeLeftRef.current)
        textsRef.current.push(
          createFloatingText(balloon.x, balloon.y, '+10 วินาที! ⏱️', '#fde047', 1.15),
        )
        showBanner('info', '✨ ลูกโป่งสีทอง! ได้รับเวลาเพิ่ม +10 วินาที')
        return
      }

      if (balloon.specialType === 'bomb') {
        soundEngine.playBomb()
        const wrongBalloons = balloonsRef.current.filter(
          (b) => !b.popped && b.specialType === 'none' && !b.isCorrect,
        )
        if (wrongBalloons.length > 0) {
          const victim = wrongBalloons[Math.floor(Math.random() * wrongBalloons.length)]
          victim.popped = true
          particlesRef.current.push(
            ...createPopParticles(victim.x, victim.y, '#fb923c', 18),
          )
          textsRef.current.push(
            createFloatingText(victim.x, victim.y, 'ตัดช้อยส์! 💣', '#fb923c', 1.05),
          )
          showBanner('info', `💣 ลูกโป่งระเบิด! ตัดตัวเลือกผิด "${victim.label}" ออกให้แล้ว`)
        } else {
          textsRef.current.push(
            createFloatingText(balloon.x, balloon.y, 'บูม! 💣', '#fb923c', 1.0),
          )
        }
        return
      }

      if (balloon.specialType === 'trap') {
        soundEngine.playTrap()
        timeLeftRef.current = Math.max(1, timeLeftRef.current - 5)
        setTimeLeft(timeLeftRef.current)
        textsRef.current.push(
          createFloatingText(balloon.x, balloon.y, '-5 วินาที! ☠️', '#fb7185', 1.15),
        )
        showBanner('wrong', '☠️ โดนลูกโป่งสีดำกับดัก! ถูกหักเวลา 5 วินาที')
        return
      }

      // Answer balloons
      const q = questionRef.current
      if (!q || roundTransitioningRef.current) return

      if (balloon.isCorrect) {
        correctCountRef.current += 1
        comboRef.current += 1
        if (comboRef.current > maxComboRef.current) {
          maxComboRef.current = comboRef.current
        }
        setCombo(comboRef.current)

        const wasFever = feverRef.current
        const isNowFever = comboRef.current >= 3
        feverRef.current = isNowFever
        setFeverMode(isNowFever)

        const justEnteredFever = !wasFever && isNowFever
        if (justEnteredFever) {
          feverCountRef.current += 1
          soundEngine.playFeverStart()
          showBanner('info', '🔥 FEVER MODE! ไฟงานวัดจัดเต็ม คะแนนคูณ 2!')
        } else {
          soundEngine.playCorrect(comboRef.current)
          if (q.speakText) {
            showBanner('info', `✅ ถูกต้อง! ${q.explanation}`)
          }
        }

        const base = DIFFICULTY_META[difficulty].basePoints
        const multiplier = isNowFever ? 2 : 1
        const gained = base * multiplier
        scoreRef.current += gained
        setScore(scoreRef.current)

        textsRef.current.push(
          createFloatingText(
            balloon.x,
            balloon.y,
            isNowFever ? `+${gained} 🔥` : `+${gained}`,
            isNowFever ? '#fde047' : '#4ade80',
            isNowFever ? 1.25 : 1.05,
          ),
        )

        const transitionDelay = q.speakText ? 1500 : 550

        if (q.mode === 'category') {
          foundInCategoryRef.current.add(balloon.label)
          setCategoryFound(foundInCategoryRef.current.size)
          if (foundInCategoryRef.current.size >= q.correctAnswers.length) {
            roundTransitioningRef.current = true
            nextRoundTimerRef.current = window.setTimeout(() => {
              nextRoundTimerRef.current = null
              if (!finishedRef.current) loadNextRound()
            }, transitionDelay)
          }
        } else {
          roundTransitioningRef.current = true
          nextRoundTimerRef.current = window.setTimeout(() => {
            nextRoundTimerRef.current = null
            if (!finishedRef.current) loadNextRound()
          }, transitionDelay)
        }
      } else {
        // Wrong answer
        soundEngine.playWrong()
        wrongCountRef.current += 1
        comboRef.current = 0
        feverRef.current = false
        setCombo(0)
        setFeverMode(false)

        wrongAnswersRef.current.push({
          questionPrompt: q.prompt,
          chosenAnswer: balloon.label,
          correctAnswer: q.correctAnswers.join(', '),
          explanation: q.explanation,
        })

        textsRef.current.push(
          createFloatingText(balloon.x, balloon.y, 'พลาด! ❌', '#fb7185', 1.1),
        )
        showBanner('wrong', `เฉลย: ${q.explanation}`)
      }
    },
    [difficulty, loadNextRound, showBanner],
  )

  const launchDartToTarget = useCallback(
    (targetX: number, targetY: number, isTouch: boolean) => {
      if (finishedRef.current) return
      soundEngine.playDartThrow()
      const { width, height } = sizeRef.current
      const startX = width * 0.5
      const startY = height + 10
      const angle = Math.atan2(targetY - startY, targetX - startX)

      dartsRef.current.push({
        id: `d-${Date.now()}-${Math.random()}`,
        x: startX,
        y: startY,
        startX,
        startY,
        targetX,
        targetY,
        vx: 0,
        vy: 0,
        angle,
        progress: 0,
        duration: 0.14,
        isPhysicsThrow: false,
        hitProcessed: false,
        active: true,
      })

      // Check hit immediately at impact timing inside loop, tagging touch padding
      const hit = findHitBalloon(targetX, targetY, balloonsRef.current, isTouch)
      if (hit) {
        window.setTimeout(() => {
          handleBalloonHit(hit)
        }, 95)
      } else {
        window.setTimeout(() => {
          if (!finishedRef.current) {
            textsRef.current.push(
              createFloatingText(targetX, targetY, 'วืด!', '#cbd5e1', 0.85),
            )
          }
        }, 110)
      }
    },
    [handleBalloonHit],
  )

  const launchPhysicsDart = useCallback(
    (originX: number, originY: number, dragX: number, dragY: number) => {
      if (finishedRef.current) return
      const dx = originX - dragX
      const dy = originY - dragY
      const dist = Math.hypot(dx, dy)
      if (dist < 14) return
      soundEngine.playDartThrow()

      const power = Math.min(dist, 200) * 6.5
      const vx = (dx / dist) * Math.max(520, power)
      const vy = (dy / dist) * Math.max(520, power)

      dartsRef.current.push({
        id: `dp-${Date.now()}-${Math.random()}`,
        x: originX,
        y: originY,
        startX: originX,
        startY: originY,
        targetX: originX + dx * 2,
        targetY: originY + dy * 2,
        vx,
        vy,
        angle: Math.atan2(vy, vx),
        progress: 0,
        duration: 1.4,
        isPhysicsThrow: true,
        hitProcessed: false,
        active: true,
      })
    },
    [],
  )

  // Initialize first round & resize observer
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const syncSize = () => {
      const w = Math.max(300, Math.floor(container.clientWidth))
      const h = Math.max(280, Math.floor(container.clientHeight))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const targetW = Math.floor(w * dpr)
      const targetH = Math.floor(h * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeRef.current = { width: w, height: h }
    }

    syncSize()
    loadNextRound()

    const observer = new ResizeObserver(syncSize)
    observer.observe(container)
    return () => {
      observer.disconnect()
      stopSpeech()
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current)
      if (nextRoundTimerRef.current) window.clearTimeout(nextRoundTimerRef.current)
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current)
    }
  }, [loadNextRound])

  // 60-second countdown timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (finishedRef.current) return
      timeLeftRef.current -= 1
      setTimeLeft(timeLeftRef.current)
      if (timeLeftRef.current <= 0) {
        finishGame()
      }
    }, 1000)
    return () => window.clearInterval(interval)
  }, [finishGame])

  // 60fps requestAnimationFrame loop
  useEffect(() => {
    let animId = 0
    let lastTime = performance.now()
    let elapsed = 0

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      elapsed += dt

      const { width, height } = sizeRef.current

      updateBalloons(balloonsRef.current, dt, width, height, elapsed, difficulty)

      // Update darts
      const nextDarts: Dart[] = []
      for (const d of dartsRef.current) {
        if (!d.active) continue
        if (d.isPhysicsThrow) {
          d.x += d.vx * dt
          d.y += d.vy * dt
          d.vy += 260 * dt // subtle gravity arc
          d.angle = Math.atan2(d.vy, d.vx)
          if (!d.hitProcessed) {
            const hit = findHitBalloon(d.x, d.y, balloonsRef.current, true)
            if (hit) {
              d.hitProcessed = true
              d.active = false
              handleBalloonHit(hit)
              continue
            }
          }
          if (d.x < -60 || d.x > width + 60 || d.y < -60 || d.y > height + 60) {
            d.active = false
            continue
          }
          nextDarts.push(d)
        } else {
          d.progress += dt / d.duration
          if (d.progress >= 1) {
            d.active = false
            continue
          }
          const ease = 1 - Math.pow(1 - d.progress, 2)
          d.x = d.startX + (d.targetX - d.startX) * ease
          d.y = d.startY + (d.targetY - d.startY) * ease
          nextDarts.push(d)
        }
      }
      dartsRef.current = nextDarts

      particlesRef.current = updateParticles(particlesRef.current, dt)
      textsRef.current = updateFloatingTexts(textsRef.current, dt)

      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (ctx) {
        renderGameCanvas(
          ctx,
          width,
          height,
          balloonsRef.current,
          dartsRef.current,
          particlesRef.current,
          textsRef.current,
          feverRef.current,
          elapsed,
          aimRef.current,
          DIFFICULTY_META[difficulty].dragAim,
        )
      }

      animId = window.requestAnimationFrame(loop)
    }

    animId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(animId)
  }, [difficulty, handleBalloonHit])

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      isTouch: e.pointerType === 'touch',
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    unlockSpeechAudio()
    e.currentTarget.setPointerCapture(e.pointerId)
    const { x, y, isTouch } = getPointerCoords(e)
    if (DIFFICULTY_META[difficulty].dragAim) {
      dragStartRef.current = { x, y, time: performance.now(), isTouch }
      aimRef.current = {
        originX: sizeRef.current.width * 0.5,
        originY: sizeRef.current.height - 22,
        currentX: x,
        currentY: y,
        active: false,
      }
    } else {
      launchDartToTarget(x, y, isTouch)
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStartRef.current || !aimRef.current) return
    const { x, y } = getPointerCoords(e)
    const dist = Math.hypot(x - dragStartRef.current.x, y - dragStartRef.current.y)
    if (dist > 18) {
      aimRef.current.active = true
      aimRef.current.currentX = x
      aimRef.current.currentY = y
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStartRef.current) return
    const { x, y, isTouch } = getPointerCoords(e)
    const start = dragStartRef.current
    const aim = aimRef.current
    dragStartRef.current = null
    aimRef.current = null

    if (aim && aim.active) {
      launchPhysicsDart(aim.originX, aim.originY, x, y)
    } else {
      // Short tap/click still throws directly so players aren't stuck
      launchDartToTarget(start.x, start.y, isTouch)
    }
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <FestivalLights feverMode={feverMode} />

      {/* Top HUD */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-3 pb-2 sm:px-5">
        <button
          type="button"
          onClick={() => {
            stopSpeech()
            onExit()
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-indigo-950/80 px-3 py-1.5 text-xs font-medium text-amber-100 hover:bg-indigo-900 cursor-pointer sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">ออก</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Timer */}
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-display text-base font-bold sm:text-lg ${
              timeLeft <= 10
                ? 'animate-pulse border-rose-400 bg-rose-600/35 text-rose-100'
                : 'border-amber-300/40 bg-indigo-950/85 text-amber-200'
            }`}
          >
            <Timer className="h-4 w-4" />
            <span>{timeLeft} วิ</span>
          </div>

          {/* Score */}
          <div className="flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-indigo-950/85 px-3 py-1.5 font-display text-base font-bold text-emerald-300 sm:text-lg">
            <Trophy className="h-4 w-4" />
            <span>{score.toLocaleString()}</span>
          </div>

          {/* Combo / Fever Badge */}
          <div
            className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-display text-sm font-bold sm:text-base ${
              feverMode
                ? 'border-amber-300 bg-gradient-to-r from-amber-500 to-rose-500 text-indigo-950 shadow-[0_0_16px_rgba(251,191,36,0.65)]'
                : 'border-white/15 bg-indigo-950/85 text-amber-100'
            }`}
          >
            <Flame className={`h-4 w-4 ${feverMode ? 'fill-indigo-950' : 'text-orange-400'}`} />
            <span>{feverMode ? `FEVER ×2 (${combo})` : `คอมโบ ${combo}`}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
          className="rounded-xl border border-white/15 bg-indigo-950/80 p-2 text-amber-100 hover:bg-indigo-900 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-rose-400" />
          ) : (
            <Volume2 className="h-4 w-4 text-emerald-400" />
          )}
        </button>
      </header>

      {/* Question Prompt Card */}
      <section className="mx-auto w-full max-w-5xl px-3 pb-2 sm:px-5">
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5 shadow-lg sm:py-3 ${
            feverMode
              ? 'border-amber-300 bg-gradient-to-r from-amber-950/90 via-rose-950/90 to-purple-950/90'
              : 'border-amber-400/50 bg-indigo-950/90'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {currentQuestion?.hintEmoji && (
              <span className="text-2xl sm:text-3xl">{currentQuestion.hintEmoji}</span>
            )}
            <p className="font-display text-lg font-bold text-white sm:text-2xl">
              {currentQuestion?.prompt ?? 'กำลังโหลดโจทย์...'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {currentQuestion?.mode === 'category' && (
              <span className="rounded-full bg-emerald-500/25 border border-emerald-400/50 px-3 py-1 text-xs font-bold text-emerald-200 sm:text-sm">
                ปาถูกแล้ว {categoryFound}/{currentQuestion.correctAnswers.length}
              </span>
            )}
            {currentQuestion?.speakText && (
              <button
                type="button"
                onClick={() => {
                  unlockSpeechAudio()
                  speakWord(currentQuestion.speakText!, false)
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-sky-500/25 border border-sky-300/50 px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-sky-500/40 cursor-pointer sm:text-sm"
              >
                <Volume2 className="h-4 w-4" />
                ฟังเสียงคำศัพท์
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Canvas Arena */}
      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3 pb-3 sm:px-5">
        <div
          ref={containerRef}
          className={`relative min-h-0 flex-1 overflow-hidden rounded-2xl border-2 ${
            feverMode
              ? 'border-amber-300 animate-fever-frame'
              : 'border-amber-400/40 shadow-2xl'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="canvas-play-surface absolute inset-0 block h-full w-full cursor-crosshair"
          />

          {/* Instant 1-line explanation / item toast */}
          {feedbackBanner && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
              <div
                className={`rounded-xl border px-4 py-2 text-center text-xs font-semibold shadow-xl backdrop-blur sm:text-sm ${
                  feedbackBanner.type === 'wrong'
                    ? 'border-rose-300/70 bg-rose-950/90 text-rose-100'
                    : 'border-amber-300/70 bg-amber-950/90 text-amber-100'
                }`}
              >
                {feedbackBanner.text}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
