import { useRef, useState } from 'react'
import { Check, Copy, Download, FileCode2, Play, Plus, Trash2, Upload, X } from 'lucide-react'
import {
  createCustomQuestion,
  parseQuestionsFromCSV,
  parseQuestionsFromJSON,
  SAMPLE_CSV_CONTENT,
  SAMPLE_JSON_CONTENT,
} from '../data/customBankStore'
import type { Difficulty, Question } from '../types/game'

interface TeacherModalProps {
  questions: Question[]
  onUpdateQuestions: (next: Question[]) => void
  onPlayCustom: () => void
  onClose: () => void
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function TeacherModal({
  questions,
  onUpdateQuestions,
  onPlayCustom,
  onClose,
}: TeacherModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [prompt, setPrompt] = useState('')
  const [correctAnswer, setCorrectAnswer] = useState('')
  const [wrong1, setWrong1] = useState('')
  const [wrong2, setWrong2] = useState('')
  const [wrong3, setWrong3] = useState('')
  const [explanation, setExplanation] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [samplePreview, setSamplePreview] = useState<'csv' | 'json' | null>(null)
  const [copied, setCopied] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{
    type: 'ok' | 'err'
    text: string
  } | null>(null)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const wrongs = [wrong1, wrong2, wrong3].map((s) => s.trim()).filter(Boolean)
    if (!prompt.trim() || !correctAnswer.trim() || wrongs.length === 0) {
      setStatusMsg({
        type: 'err',
        text: 'กรุณากรอกโจทย์ คำตอบที่ถูก และตัวเลือกหลอกอย่างน้อย 1 ข้อ',
      })
      return
    }

    const q = createCustomQuestion({
      prompt,
      correctAnswer,
      options: [correctAnswer.trim(), ...wrongs],
      explanation,
      difficulty,
    })
    onUpdateQuestions([q, ...questions])
    setPrompt('')
    setCorrectAnswer('')
    setWrong1('')
    setWrong2('')
    setWrong3('')
    setExplanation('')
    setStatusMsg({ type: 'ok', text: 'เพิ่มโจทย์เข้าคลังเรียบร้อยแล้ว!' })
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const imported = file.name.toLowerCase().endsWith('.json')
        ? parseQuestionsFromJSON(text)
        : parseQuestionsFromCSV(text)
      onUpdateQuestions([...imported, ...questions])
      setStatusMsg({
        type: 'ok',
        text: `นำเข้าโจทย์สำเร็จ ${imported.length} ข้อ จากไฟล์ ${file.name}`,
      })
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์ได้',
      })
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleCopySample = async () => {
    if (!samplePreview) return
    const text = samplePreview === 'csv' ? SAMPLE_CSV_CONTENT : SAMPLE_JSON_CONTENT
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setStatusMsg({ type: 'err', text: 'ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาเลือกข้อความแล้วคัดลอก' })
    }
  }

  const handleLoadSampleIntoBank = () => {
    if (!samplePreview) return
    const imported =
      samplePreview === 'csv'
        ? parseQuestionsFromCSV(SAMPLE_CSV_CONTENT)
        : parseQuestionsFromJSON(SAMPLE_JSON_CONTENT)
    onUpdateQuestions([...imported, ...questions])
    setStatusMsg({
      type: 'ok',
      text: `เพิ่มโจทย์ตัวอย่าง ${samplePreview.toUpperCase()} จำนวน ${imported.length} ข้อเข้าคลังแล้ว!`,
    })
  }

  const handleDelete = (id: string) => {
    onUpdateQuestions(questions.filter((q) => q.id !== id))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5">
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-amber-300/60 bg-[#1e123b] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-indigo-950/90 px-5 py-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-amber-200">
              📝 โหมดครู — จัดการคลังข้อสอบเอง
            </h2>
            <p className="text-xs text-amber-100/75">
              พิมพ์โจทย์เพิ่มเอง หรืออัปโหลดไฟล์ CSV / JSON (แนะนำคำตอบสั้นกระชับไม่เกิน 2–3 คำ)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="rounded-xl border border-white/15 p-2 text-amber-100 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {statusMsg && (
            <div
              className={`rounded-xl border px-4 py-2.5 text-sm font-medium ${
                statusMsg.type === 'ok'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-100'
                  : 'border-rose-400/50 bg-rose-500/20 text-rose-100'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* Import / Export Toolbar */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-indigo-950 hover:bg-amber-300 cursor-pointer sm:text-sm"
              >
                <Upload className="h-4 w-4" />
                อัปโหลด CSV / JSON
              </button>

              <button
                type="button"
                onClick={() => setSamplePreview((prev) => (prev === 'csv' ? null : 'csv'))}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  samplePreview === 'csv'
                    ? 'border-amber-300 bg-amber-400/25 text-amber-200'
                    : 'border-white/20 bg-white/5 text-amber-100 hover:bg-white/15'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                ตัวอย่าง CSV
              </button>

              <button
                type="button"
                onClick={() => setSamplePreview((prev) => (prev === 'json' ? null : 'json'))}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  samplePreview === 'json'
                    ? 'border-amber-300 bg-amber-400/25 text-amber-200'
                    : 'border-white/20 bg-white/5 text-amber-100 hover:bg-white/15'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                ตัวอย่าง JSON
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    'my-question-bank.json',
                    JSON.stringify(questions, null, 2),
                    'application/json;charset=utf-8',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300/30 bg-sky-500/15 px-3 py-2 text-xs font-medium text-sky-200 hover:bg-sky-500/25 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                ส่งออกคลังปัจจุบัน
              </button>
            </div>

            {/* Inline Sample Preview Panel */}
            {samplePreview && (
              <div className="rounded-xl border border-amber-300/40 bg-[#130a29] p-3.5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold text-amber-300 sm:text-sm">
                    📄 ตัวอย่างโครงสร้างไฟล์ .{samplePreview.toUpperCase()}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopySample}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-amber-100 hover:bg-white/20 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          คัดลอกแล้ว
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          คัดลอก
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        samplePreview === 'csv'
                          ? downloadTextFile(
                              'template-questions.csv',
                              SAMPLE_CSV_CONTENT,
                              'text/csv;charset=utf-8',
                            )
                          : downloadTextFile(
                              'template-questions.json',
                              SAMPLE_JSON_CONTENT,
                              'application/json;charset=utf-8',
                            )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-amber-100 hover:bg-white/20 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      ดาวน์โหลด .{samplePreview}
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadSampleIntoBank}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-bold text-indigo-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      โหลดตัวอย่างเข้าคลังเลย
                    </button>
                  </div>
                </div>
                <pre className="max-h-48 overflow-auto rounded-lg bg-black/50 p-3 font-mono text-xs leading-relaxed text-emerald-200">
                  {samplePreview === 'csv' ? SAMPLE_CSV_CONTENT : SAMPLE_JSON_CONTENT}
                </pre>
              </div>
            )}
          </div>

          {/* Manual Add Form */}
          <form
            onSubmit={handleAdd}
            className="space-y-3 rounded-2xl border border-white/10 bg-indigo-950/60 p-4"
          >
            <h3 className="font-display text-base font-bold text-amber-200">
              เพิ่มโจทย์ใหม่ด้วยตัวเอง
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="โจทย์คำถาม เช่น จังหวัดใดอยู่ภาคเหนือ?"
                className="sm:col-span-3 rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-300 focus:outline-none"
              />
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="rounded-xl border border-white/15 bg-[#1a1033] px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
              >
                <option value="easy">ระดับ: ง่าย</option>
                <option value="medium">ระดับ: ปานกลาง</option>
                <option value="hard">ระดับ: ยาก</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                placeholder="คำตอบที่ถูก *"
                className="rounded-xl border border-emerald-400/50 bg-emerald-950/35 px-3 py-2 text-sm text-emerald-100 placeholder:text-emerald-200/45 focus:border-emerald-300 focus:outline-none"
              />
              <input
                type="text"
                value={wrong1}
                onChange={(e) => setWrong1(e.target.value)}
                placeholder="ตัวเลือกผิด 1 *"
                className="rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-300 focus:outline-none"
              />
              <input
                type="text"
                value={wrong2}
                onChange={(e) => setWrong2(e.target.value)}
                placeholder="ตัวเลือกผิด 2"
                className="rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-300 focus:outline-none"
              />
              <input
                type="text"
                value={wrong3}
                onChange={(e) => setWrong3(e.target.value)}
                placeholder="ตัวเลือกผิด 3"
                className="rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-300 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="คำอธิบายเฉลยสั้นๆ 1 บรรทัด (ไม่บังคับ)"
                className="flex-1 rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-sm text-white placeholder:text-amber-100/40 focus:border-amber-300 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-indigo-950 hover:bg-emerald-400 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                เพิ่มโจทย์
              </button>
            </div>
          </form>

          {/* Question List */}
          <div>
            <h3 className="font-display mb-2.5 text-base font-bold text-amber-200">
              รายการโจทย์ในคลังครู ({questions.length} ข้อ)
            </h3>
            <ul className="space-y-2">
              {questions.map((q) => (
                <li
                  key={q.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white">{q.prompt}</p>
                    <p className="mt-0.5 text-xs text-emerald-300">
                      เฉลย: {q.correctAnswers.join(', ')}{' '}
                      <span className="text-amber-100/60">
                        | ตัวเลือก: {q.options.join(' / ')}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(q.id)}
                    aria-label="ลบโจทย์"
                    className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-white/10 bg-indigo-950/90 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-amber-100 hover:bg-white/10 cursor-pointer"
          >
            ปิด
          </button>
          <button
            type="button"
            disabled={questions.length === 0}
            onClick={onPlayCustom}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2 font-display text-sm font-extrabold text-indigo-950 shadow hover:brightness-110 disabled:opacity-40 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-indigo-950" />
            เล่นด้วยคลังข้อสอบนี้เลย
          </button>
        </div>
      </div>
    </div>
  )
}
