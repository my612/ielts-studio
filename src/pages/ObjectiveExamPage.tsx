import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnswerConsole } from '../components/exam/AnswerConsole'
import { AudioPlaylistPlayer } from '../components/exam/AudioPlaylistPlayer'
import { ExamTopBar } from '../components/exam/ExamTopBar'
import { PageViewer } from '../components/exam/PageViewer'
import { QuestionNavigator } from '../components/exam/QuestionNavigator'
import { SubmitModal } from '../components/exam/SubmitModal'
import { saveAttempt } from '../store/attempts'
import { useBooks } from '../store/booksContext'
import type { ExamAttempt } from '../types/ielts'
import { gradeObjectiveSection } from '../utils/grading'

interface ObjectiveExamPageProps {
  module: 'listening' | 'reading'
}

export function ObjectiveExamPage({ module }: ObjectiveExamPageProps) {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()
  const { getTestById, syncAttemptsToDrive } = useBooks()
  const test = testId ? getTestById(testId) : undefined

  const totalDurationSeconds = useMemo(() => {
    if (!test) return 3600
    return (module === 'listening' ? test.listening.durationMinutes : test.reading.durationMinutes) * 60
  }, [test, module])

  const [activePartIndex, setActivePartIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const [secondsLeft, setSecondsLeft] = useState(totalDurationSeconds)
  const [isPaused, setIsPaused] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null)

  useEffect(() => {
    setSecondsLeft(totalDurationSeconds)
  }, [totalDurationSeconds])

  // Countdown timer
  useEffect(() => {
    if (isPaused || secondsLeft <= 0) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isPaused, secondsLeft])

  if (!test) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md text-center bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
          <h1 className="text-lg font-bold text-slate-900">Test not found</h1>
          <p className="text-sm text-slate-500 mt-1">
            The requested exam could not be located in your local library.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold cursor-pointer"
          >
            Back to Library
          </button>
        </div>
      </div>
    )
  }

  const isListening = module === 'listening'
  const parts = isListening ? test.listening.parts : test.reading.passages
  const answerKey = isListening ? test.listening.answerKey : test.reading.answerKey
  const currentPart = parts[activePartIndex] ?? parts[0]

  const multiGroups = useMemo(() => {
    const map: Record<number, string> = {}
    for (const k of answerKey) {
      if (k.eitherOrderGroupId) {
        map[k.questionNumber] = k.eitherOrderGroupId
      }
    }
    return map
  }, [answerKey])

  const partTabs = parts.map((p, idx) => ({
    index: idx,
    label: isListening ? `Part ${idx + 1}` : `Passage ${idx + 1}`,
    range: p.questionRange,
  }))

  const answeredCount = Object.values(answers).filter((v) => v.trim().length > 0).length

  const handleAnswerChange = (qNum: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [qNum]: value }))
  }

  const handleToggleFlag = (qNum: number) => {
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(qNum)) next.delete(qNum)
      else next.add(qNum)
      return next
    })
  }

  const handleJumpToQuestion = (qNum: number) => {
    const partIdx = parts.findIndex(
      (p) => qNum >= p.questionRange[0] && qNum <= p.questionRange[1],
    )
    if (partIdx !== -1 && partIdx !== activePartIndex) {
      setActivePartIndex(partIdx)
    }
    setActiveQuestion(qNum)
    window.setTimeout(() => {
      const el = document.getElementById(`q-slot-${qNum}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      const input = el?.querySelector('input')
      input?.focus()
    }, 60)
  }

  const handleConfirmSubmit = () => {
    const graded = gradeObjectiveSection(answers, answerKey, module, test.examType)
    const elapsed = Math.max(1, totalDurationSeconds - secondsLeft)
    const attempt: ExamAttempt = {
      id: `${test.id}-${module}-${Date.now()}`,
      testId: test.id,
      bookTitle: test.bookTitle,
      testTitle: test.title,
      module,
      result: {
        module,
        submittedAt: new Date().toISOString(),
        durationSeconds: elapsed,
        rawScore: graded.rawScore,
        totalQuestions: graded.totalQuestions,
        bandScore: graded.bandScore,
        answers,
        gradedItems: graded.gradedItems,
        categoryBreakdown: graded.categoryBreakdown,
      },
    }
    const updated = saveAttempt(attempt)
    syncAttemptsToDrive(updated)
    navigate(`/results/${attempt.id}`)
  }

  return (
    <div
      className={`h-screen flex flex-col overflow-hidden ${
        darkMode ? 'dark-exam bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <ExamTopBar
        bookTitle={test.bookTitle}
        testTitle={test.title}
        moduleLabel={isListening ? 'Listening' : 'Reading'}
        secondsLeft={secondsLeft}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onExit={() => navigate('/')}
        onSubmitClick={() => setShowSubmitModal(true)}
      />

      {isListening && 'audioTracks' in currentPart && (
        <AudioPlaylistPlayer
          tracks={currentPart.audioTracks}
          partLabel={currentPart.title}
          darkMode={darkMode}
        />
      )}

      {/* Main Split-Pane Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left: Crisp Exam Booklet Pages */}
        <div className="lg:col-span-7 xl:col-span-8 min-h-0 border-r border-slate-200 dark:border-slate-800 overflow-hidden">
          <PageViewer
            key={`${module}-${activePartIndex}`}
            pageImages={currentPart.pageImages}
            nativeParagraphs={'nativeParagraphs' in currentPart ? currentPart.nativeParagraphs : undefined}
            nativePrompt={'nativePrompt' in currentPart ? currentPart.nativePrompt : undefined}
            title={currentPart.title}
            darkMode={darkMode}
          />
        </div>

        {/* Right: Interactive CD-IELTS Answer Console */}
        <div className="lg:col-span-5 xl:col-span-4 min-h-0 overflow-hidden">
          <AnswerConsole
            slots={currentPart.slots}
            answers={answers}
            flagged={flagged}
            onAnswerChange={handleAnswerChange}
            onToggleFlag={handleToggleFlag}
            darkMode={darkMode}
            activeQuestion={activeQuestion}
            multiGroups={multiGroups}
          />
        </div>
      </div>

      <QuestionNavigator
        parts={partTabs}
        activePartIndex={activePartIndex}
        onSelectPart={(idx) => {
          setActivePartIndex(idx)
          setActiveQuestion(null)
        }}
        totalQuestions={answerKey.length}
        answers={answers}
        flagged={flagged}
        onJumpToQuestion={handleJumpToQuestion}
        darkMode={darkMode}
      />

      <SubmitModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onConfirm={handleConfirmSubmit}
        moduleLabel={isListening ? 'Listening' : 'Reading'}
        answeredCount={answeredCount}
        totalCount={answerKey.length}
        flaggedCount={flagged.size}
      />
    </div>
  )
}
