import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, FileEdit } from 'lucide-react'
import { ExamTopBar } from '../components/exam/ExamTopBar'
import { PageViewer } from '../components/exam/PageViewer'
import { SubmitModal } from '../components/exam/SubmitModal'
import { saveAttempt } from '../store/attempts'
import { useBooks } from '../store/booksContext'
import type { ExamAttempt } from '../types/ielts'
import { countWords } from '../utils/grading'

export function WritingExamPage() {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()
  const { getTestById, syncAttemptsToDrive } = useBooks()
  const test = testId ? getTestById(testId) : undefined

  const totalDurationSeconds = (test?.writing.durationMinutes ?? 60) * 60
  const draftKey = `ielts_studio_writing_draft_${testId}`

  const [activeTask, setActiveTask] = useState<0 | 1>(0)
  const [task1Text, setTask1Text] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? '{}')
      return saved.task1 ?? ''
    } catch {
      return ''
    }
  })
  const [task2Text, setTask2Text] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? '{}')
      return saved.task2 ?? ''
    } catch {
      return ''
    }
  })
  const [secondsLeft, setSecondsLeft] = useState(totalDurationSeconds)
  const [isPaused, setIsPaused] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showSubmitModal, setShowSubmitModal] = useState(false)

  // Auto-save drafts locally
  useEffect(() => {
    localStorage.setItem(draftKey, JSON.stringify({ task1: task1Text, task2: task2Text }))
  }, [draftKey, task1Text, task2Text])

  useEffect(() => {
    if (isPaused || secondsLeft <= 0) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isPaused, secondsLeft])

  if (!test) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <button onClick={() => navigate('/')} className="px-4 py-2 bg-slate-900 text-white rounded-lg">
          Back to Library
        </button>
      </div>
    )
  }

  const currentTask = test.writing.tasks[activeTask]
  const currentText = activeTask === 0 ? task1Text : task2Text
  const setCurrentText = activeTask === 0 ? setTask1Text : setTask2Text

  const task1Words = countWords(task1Text)
  const task2Words = countWords(task2Text)
  const currentWords = activeTask === 0 ? task1Words : task2Words
  const meetsTarget = currentWords >= currentTask.minWords

  const handleConfirmSubmit = () => {
    const attempt: ExamAttempt = {
      id: `${test.id}-writing-${Date.now()}`,
      testId: test.id,
      bookTitle: test.bookTitle,
      testTitle: test.title,
      module: 'writing',
      result: {
        module: 'writing',
        submittedAt: new Date().toISOString(),
        durationSeconds: Math.max(1, totalDurationSeconds - secondsLeft),
        essays: {
          task1: task1Text,
          task2: task2Text,
          task1Words,
          task2Words,
        },
      },
    }
    const updated = saveAttempt(attempt)
    syncAttemptsToDrive(updated)
    localStorage.removeItem(draftKey)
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
        moduleLabel="Writing"
        secondsLeft={secondsLeft}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onExit={() => navigate('/')}
        onSubmitClick={() => setShowSubmitModal(true)}
        submitLabel="Finish Writing"
      />

      {/* Task Switcher Bar */}
      <div
        className={`shrink-0 px-4 py-2 border-b flex items-center justify-between gap-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2">
          {test.writing.tasks.map((t, idx) => {
            const words = idx === 0 ? task1Words : task2Words
            const ok = words >= t.minWords
            const isSelected = activeTask === idx
            return (
              <button
                key={t.taskNumber}
                type="button"
                onClick={() => setActiveTask(idx as 0 | 1)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : darkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{t.title}</span>
                <span
                  className={`text-[10px] font-mono-code px-1.5 py-0.5 rounded ${
                    ok
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-slate-500'
                  }`}
                >
                  {words}/{t.minWords}w
                </span>
              </button>
            )
          })}
        </div>

        <span className="text-xs text-slate-500 hidden sm:inline">
          Drafts auto-save locally while you write.
        </span>
      </div>

      {/* Split Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        <div className="lg:col-span-6 min-h-0 border-r border-slate-200 dark:border-slate-800 overflow-hidden">
          <PageViewer
            key={`writing-task-${activeTask}`}
            pageImages={currentTask.pageImage ? [currentTask.pageImage] : []}
            nativePrompt={currentTask.promptText}
            title={`${currentTask.title} · ${currentTask.instruction}`}
            darkMode={darkMode}
          />
        </div>

        <div
          className={`lg:col-span-6 min-h-0 flex flex-col ${
            darkMode ? 'bg-slate-900' : 'bg-white'
          }`}
        >
          <div className="px-5 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <FileEdit className="h-4 w-4 text-violet-600" />
              <span>{currentTask.title} Response</span>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                meetsTarget
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {meetsTarget && <CheckCircle2 className="h-3.5 w-3.5" />}
              <span>
                {currentWords} words (target: {currentTask.minWords}+)
              </span>
            </div>
          </div>

          <textarea
            value={currentText}
            onChange={(e) => setCurrentText(e.target.value)}
            placeholder={`Begin writing your ${currentTask.title} response here...`}
            spellCheck={false}
            className={`flex-1 w-full resize-none p-6 text-base leading-relaxed outline-none font-passage ${
              darkMode
                ? 'bg-slate-900 text-slate-100 placeholder:text-slate-600'
                : 'bg-white text-slate-900 placeholder:text-slate-400'
            }`}
          />
        </div>
      </div>

      <SubmitModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onConfirm={handleConfirmSubmit}
        moduleLabel="Writing"
        customSummary={`Task 1: ${task1Words} words (target 150+) · Task 2: ${task2Words} words (target 250+). After submission, you can self-assess with the official IELTS rubric or copy an AI Examiner grading prompt.`}
      />
    </div>
  )
}
