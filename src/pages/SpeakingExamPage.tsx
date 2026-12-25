import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Mic, Play, RotateCcw, Square, Timer } from 'lucide-react'
import { ExamTopBar } from '../components/exam/ExamTopBar'
import { PageViewer } from '../components/exam/PageViewer'
import { SubmitModal } from '../components/exam/SubmitModal'
import { saveAttempt } from '../store/attempts'
import { useBooks } from '../store/booksContext'
import type { ExamAttempt } from '../types/ielts'
import { formatDuration } from '../utils/grading'

export function SpeakingExamPage() {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()
  const { getTestById, syncAttemptsToDrive } = useBooks()
  const test = testId ? getTestById(testId) : undefined

  const totalDurationSeconds = 14 * 60
  const [secondsLeft, setSecondsLeft] = useState(totalDurationSeconds)
  const [isPaused, setIsPaused] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [activePart, setActivePart] = useState<1 | 2 | 3>(1)

  // Part 2 Cue Card timer (60s prep -> 120s talk)
  const [cuePhase, setCuePhase] = useState<'idle' | 'prep' | 'talk' | 'done'>('idle')
  const [cueSeconds, setCueSeconds] = useState(60)
  const [cueNotes, setCueNotes] = useState('')

  // Microphone recording
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [recordings, setRecordings] = useState<Array<{ part: number; url: string; label: string }>>([])
  const [micError, setMicError] = useState<string | null>(null)

  useEffect(() => {
    if (isPaused || secondsLeft <= 0) return
    const t = window.setInterval(() => setSecondsLeft((p) => Math.max(0, p - 1)), 1000)
    return () => window.clearInterval(t)
  }, [isPaused, secondsLeft])

  useEffect(() => {
    if (cuePhase !== 'prep' && cuePhase !== 'talk') return
    const t = window.setInterval(() => {
      setCueSeconds((prev) => {
        if (prev <= 1) {
          if (cuePhase === 'prep') {
            setCuePhase('talk')
            return 120
          }
          setCuePhase('done')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(t)
  }, [cuePhase])

  if (!test) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <button onClick={() => navigate('/')} className="px-4 py-2 bg-slate-900 text-white rounded-lg">
          Back to Library
        </button>
      </div>
    )
  }

  const startRecording = async () => {
    setMicError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setRecordings((prev) => [
          { part: activePart, url, label: `Part ${activePart} · ${new Date().toLocaleTimeString()}` },
          ...prev,
        ])
        stream.getTracks().forEach((tr) => tr.stop())
      }
      recorder.start()
      mediaRecorderRef.current = recorder
      setIsRecording(true)
    } catch {
      setMicError('Microphone permission denied or unavailable in this browser.')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }

  const handleConfirmSubmit = () => {
    const attempt: ExamAttempt = {
      id: `${test.id}-speaking-${Date.now()}`,
      testId: test.id,
      bookTitle: test.bookTitle,
      testTitle: test.title,
      module: 'speaking',
      result: {
        module: 'speaking',
        submittedAt: new Date().toISOString(),
        durationSeconds: Math.max(1, totalDurationSeconds - secondsLeft),
        speakingNotes: {
          completedParts: [1, 2, 3],
          selfChecklist: {},
        },
      },
    }
    const updated = saveAttempt(attempt)
    syncAttemptsToDrive(updated)
    navigate(`/results/${attempt.id}`)
  }

  return (
    <div
      className={`h-screen flex flex-col overflow-hidden ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <ExamTopBar
        bookTitle={test.bookTitle}
        testTitle={test.title}
        moduleLabel="Speaking"
        secondsLeft={secondsLeft}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onExit={() => navigate('/')}
        onSubmitClick={() => setShowSubmitModal(true)}
        submitLabel="Finish Speaking"
      />

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left: Official Speaking Card Page */}
        <div className="lg:col-span-7 min-h-0 border-r border-slate-200 dark:border-slate-800 overflow-hidden">
          <PageViewer
            pageImages={test.speaking.pageImage ? [test.speaking.pageImage] : []}
            nativePrompt={`Part 1 (${test.speaking.part1.topic}): ${test.speaking.part1.questions.join(' | ')}\n\nPart 2: ${test.speaking.part2.topic}`}
            title="Speaking Test Prompt Sheet"
            darkMode={darkMode}
          />
        </div>

        {/* Right: Interactive Speaking Studio */}
        <div
          className={`lg:col-span-5 min-h-0 overflow-y-auto p-5 space-y-5 ${
            darkMode ? 'bg-slate-900' : 'bg-white'
          }`}
        >
          {/* Part tabs */}
          <div className="flex items-center gap-2">
            {([1, 2, 3] as const).map((part) => (
              <button
                key={part}
                type="button"
                onClick={() => setActivePart(part)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  activePart === part
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600'
                    : darkMode
                      ? 'bg-slate-800 text-slate-300 border-slate-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Part {part}
              </button>
            ))}
          </div>

          {/* Part 2 Cue Card Timer */}
          {activePart === 2 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 dark:bg-amber-950/20 dark:border-amber-800/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  <Timer className="h-4 w-4" />
                  <span>
                    {cuePhase === 'idle' && 'Part 2 Cue Card Timer'}
                    {cuePhase === 'prep' && 'Preparation Time (1 min)'}
                    {cuePhase === 'talk' && 'Speaking Time (2 min)'}
                    {cuePhase === 'done' && 'Part 2 Complete'}
                  </span>
                </div>
                <span className="font-mono-code text-lg font-bold text-amber-900 dark:text-amber-200">
                  {formatDuration(cueSeconds)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCuePhase('prep')
                    setCueSeconds(60)
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start 1m Prep → 2m Talk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCuePhase('idle')
                    setCueSeconds(60)
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 text-amber-900 text-xs font-medium cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <textarea
                value={cueNotes}
                onChange={(e) => setCueNotes(e.target.value)}
                rows={4}
                placeholder="Jot down quick bullet notes during your 1-minute prep..."
                className="w-full rounded-xl border border-amber-200 bg-white dark:bg-slate-900 p-3 text-sm outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          )}

          {/* Voice Recorder */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Voice Recorder (Part {activePart})</h3>
                <p className="text-xs text-slate-500">
                  Record your response to review fluency, vocabulary, and pronunciation.
                </p>
              </div>
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Mic className="h-4 w-4" />
                  Record
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold animate-pulse cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop
                </button>
              )}
            </div>

            {micError && <p className="text-xs text-red-600">{micError}</p>}

            {recordings.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {recordings.map((rec, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-slate-50 dark:bg-slate-950 p-2.5 border border-slate-200/80 dark:border-slate-800"
                  >
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      {rec.label}
                    </div>
                    <audio controls src={rec.url} className="w-full h-8" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <SubmitModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onConfirm={handleConfirmSubmit}
        moduleLabel="Speaking"
        customSummary={`You recorded ${recordings.length} audio clip${recordings.length === 1 ? '' : 's'} during this session. Submit to log your Speaking session and open the Band 1–9 self-evaluation checklist.`}
      />
    </div>
  )
}
