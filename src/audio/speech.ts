const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'

let sharedAudio: HTMLAudioElement | null = null
let audioUnlocked = false
let fallbackTimer: number | null = null
let activeSpeakId = 0
const dictionaryAudioCache = new Map<string, string | null>()

export function isInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  return /Line\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(ua)
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null
  if (!sharedAudio) {
    sharedAudio = new Audio()
    sharedAudio.preload = 'auto'
    sharedAudio.setAttribute('playsinline', 'true')
  }
  return sharedAudio
}

/**
 * Must be called inside a direct user gesture (click / tap) so mobile Safari
 * and LINE WebView unlock HTMLAudioElement & Web Speech playback.
 */
export function unlockSpeechAudio(): void {
  if (typeof window === 'undefined') return
  const audio = getSharedAudio()
  if (audio && !audioUnlocked) {
    try {
      audio.src = SILENT_WAV_DATA_URI
      audio.volume = 0.01
      const p = audio.play()
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audio.pause()
          audio.currentTime = 0
          audio.volume = 1
          audioUnlocked = true
        }).catch(() => {
          audio.volume = 1
        })
      } else {
        audioUnlocked = true
        audio.volume = 1
      }
    } catch {
      audio.volume = 1
    }
  }

  // Also prime speechSynthesis voices list
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices()
    } catch {
      // Ignore
    }
  }
}

async function fetchDictionaryAudioUrl(word: string): Promise<string | null> {
  const key = word.trim().toLowerCase()
  if (dictionaryAudioCache.has(key)) {
    return dictionaryAudioCache.get(key) ?? null
  }
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`,
    )
    if (!res.ok) {
      dictionaryAudioCache.set(key, null)
      return null
    }
    const data = (await res.json()) as Array<{
      phonetics?: Array<{ audio?: string }>
    }>
    const url =
      data?.[0]?.phonetics?.find((p) => p.audio && p.audio.length > 0)?.audio ?? null
    dictionaryAudioCache.set(key, url)
    return url
  } catch {
    dictionaryAudioCache.set(key, null)
    return null
  }
}

function playUrlOnAudio(url: string, speakId: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (speakId !== activeSpeakId) {
      resolve(false)
      return
    }
    const audio = getSharedAudio()
    if (!audio) {
      resolve(false)
      return
    }

    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      audio.onplaying = null
      audio.onerror = null
      resolve(ok)
    }

    audio.onplaying = () => finish(true)
    audio.onerror = () => finish(false)

    try {
      audio.pause()
      audio.volume = 1
      audio.src = url
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(false))
      }
    } catch {
      finish(false)
    }
  })
}

async function playAudioFallback(text: string, speakId: number): Promise<void> {
  if (speakId !== activeSpeakId) return
  const cleanWord = text.trim()
  if (!cleanWord) return

  // 1. Fast direct MP3 TTS (US English) — works smoothly in LINE / iOS / Android WebView
  const directUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(cleanWord)}&type=2`
  const okDirect = await playUrlOnAudio(directUrl, speakId)
  if (okDirect || speakId !== activeSpeakId) return

  // 2. Fallback to Free Dictionary API pronunciation MP3
  const dictUrl = await fetchDictionaryAudioUrl(cleanWord)
  if (dictUrl && speakId === activeSpeakId) {
    await playUrlOnAudio(dictUrl, speakId)
  }
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices || voices.length === 0) return null
  return (
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en-')) ??
    voices.find((v) => v.lang.toLowerCase().includes('en')) ??
    null
  )
}

export function speakWord(text: string, muted: boolean): void {
  if (muted || typeof window === 'undefined') return
  const clean = text.trim()
  if (!clean) return

  stopSpeech()
  const speakId = ++activeSpeakId

  // LINE and in-app WebViews often ignore or silently break Web Speech API:
  // go straight to reliable HTML5 Audio pronunciation!
  if (isInAppBrowser() || !('speechSynthesis' in window)) {
    void playAudioFallback(clean, speakId)
    return
  }

  try {
    const utter = new SpeechSynthesisUtterance(clean)
    utter.lang = 'en-US'
    utter.rate = 0.92
    utter.pitch = 1.0
    const voice = pickEnglishVoice()
    if (voice) utter.voice = voice

    let started = false
    utter.onstart = () => {
      started = true
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer)
        fallbackTimer = null
      }
    }
    utter.onerror = () => {
      if (!started && speakId === activeSpeakId) {
        void playAudioFallback(clean, speakId)
      }
    }

    window.speechSynthesis.speak(utter)

    // Watchdog: if speechSynthesis stalls silently (common on some mobile WebViews),
    // automatically switch to HTML5 Audio pronunciation.
    fallbackTimer = window.setTimeout(() => {
      fallbackTimer = null
      if (!started && speakId === activeSpeakId) {
        try {
          window.speechSynthesis.cancel()
        } catch {
          // Ignore
        }
        void playAudioFallback(clean, speakId)
      }
    }, 380)
  } catch {
    void playAudioFallback(clean, speakId)
  }
}

export function stopSpeech(): void {
  activeSpeakId++
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer)
    fallbackTimer = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // Ignore
    }
  }
  if (sharedAudio) {
    try {
      sharedAudio.pause()
      sharedAudio.currentTime = 0
    } catch {
      // Ignore
    }
  }
}
