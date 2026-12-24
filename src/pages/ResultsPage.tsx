import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  FileImage,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { getTestById } from '../data/registry'
import { getAttemptById } from '../store/attempts'
import { formatDuration } from '../utils/grading'

export function ResultsPage() {
  const { attemptId } = useParams<{ attemptId: string }>()
  const attempt = useMemo(() => (attemptId ? getAttemptById(attemptId) : undefined), [attemptId])
  const test = useMemo(() => (attempt ? getTestById(attempt.testId) : undefined), [attempt])

  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct'>('all')
  const [showKeyScan, setShowKeyScan] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)

  if (!attempt) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <h1 className="text-lg font-bold">Attempt not found</h1>
          <p className="text-sm text-slate-500 mt-1">
            This exam result could not be found in your local history.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Library
          </Link>
        </div>
      </AppShell>
    )
  }

  const { result } = attempt
  const isObjective = attempt.module === 'listening' || attempt.module === 'reading'
  const filteredItems = (result.gradedItems ?? []).filter((item) => {
    if (filter === 'wrong') return !item.isCorrect
    if (filter === 'correct') return item.isCorrect
    return true
  })

  const copyWritingEvalPrompt = () => {
    if (!result.essays) return
    const prompt = [
      `Please evaluate my IELTS Academic Writing responses from ${attempt.bookTitle} (${attempt.testTitle}) strictly using the official IELTS Band 1-9 descriptors (Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy). Give an estimated Band Score for each task, overall Writing Band, specific grammar/vocabulary corrections, and Band 8+ upgrades.`,
      '',
      `--- TASK 1 (${result.essays.task1Words} words) ---`,
      result.essays.task1 || '(Not attempted)',
      '',
      `--- TASK 2 (${result.essays.task2Words} words) ---`,
      result.essays.task2 || '(Not attempted)',
    ].join('\n')
    navigator.clipboard.writeText(prompt)
    setCopiedPrompt(true)
    setTimeout(() => setCopiedPrompt(false), 2500)
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Exam Library
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {attempt.bookTitle} · {attempt.testTitle}{' '}
              <span className="capitalize text-blue-700">({attempt.module})</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Submitted {new Date(result.submittedAt).toLocaleString()} · Time spent{' '}
              {formatDuration(result.durationSeconds)}
            </p>
          </div>

          <Link
            to={`/exam/${attempt.testId}/${attempt.module}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 shadow-2xs"
          >
            <RotateCcw className="h-4 w-4" />
            Retake Module
          </Link>
        </div>

        {/* OBJECTIVE RESULTS (LISTENING / READING) */}
        {isObjective && (
          <>
            {/* Score Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-slate-900 text-white p-6 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                  Official Band Score
                </span>
                <div className="text-5xl font-bold tracking-tight mt-2">
                  {(result.bandScore ?? 0).toFixed(1)}
                </div>
                <span className="text-xs text-slate-400 mt-2">
                  Converted using standard IELTS {attempt.module} scale
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-emerald-600" />
                  Raw Score
                </span>
                <div className="text-4xl font-bold text-slate-900 mt-2">
                  {result.rawScore}
                  <span className="text-xl text-slate-400 font-medium">
                    {' '}
                    / {result.totalQuestions}
                  </span>
                </div>
                <span className="text-xs text-slate-500 mt-2">
                  {result.totalQuestions
                    ? Math.round(((result.rawScore ?? 0) / result.totalQuestions) * 100)
                    : 0}
                  % accuracy
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-blue-600" />
                  Completion Time
                </span>
                <div className="text-4xl font-bold font-mono-code text-slate-900 mt-2">
                  {formatDuration(result.durationSeconds)}
                </div>
                <span className="text-xs text-slate-500 mt-2">
                  {(result.totalQuestions ?? 0) - (result.rawScore ?? 0)} incorrect or unanswered
                </span>
              </div>
            </div>

            {/* Category Breakdown */}
            {result.categoryBreakdown && result.categoryBreakdown.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
                <h2 className="text-base font-semibold text-slate-900 mb-4">
                  Performance by Question Type
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.categoryBreakdown.map((cat) => (
                    <div
                      key={cat.category}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-800">{cat.category}</span>
                        <span className="font-mono-code text-slate-600">
                          {cat.correct}/{cat.total} ({cat.accuracy}%)
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            cat.accuracy >= 80
                              ? 'bg-emerald-500'
                              : cat.accuracy >= 50
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                          }`}
                          style={{ width: `${cat.accuracy}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Answer-by-Answer Review */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Question-by-Question Review
                </h2>

                <div className="flex items-center gap-2">
                  {(['all', 'wrong', 'correct'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                        filter === f
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {f === 'all' ? 'All' : f === 'wrong' ? 'Mistakes Only' : 'Correct'}
                    </button>
                  ))}

                  {test?.answerKeyPages && test.answerKeyPages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowKeyScan((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <FileImage className="h-3.5 w-3.5" />
                      {showKeyScan ? 'Hide Book Key Scan' : 'View Book Key Scan'}
                    </button>
                  )}
                </div>
              </div>

              {showKeyScan && test?.answerKeyPages && (
                <div className="p-6 bg-slate-50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {test.answerKeyPages.map((src) => (
                    <img
                      key={src}
                      src={src}
                      alt="Official Cambridge Answer Key"
                      className="w-full rounded-xl border border-slate-200 shadow-xs"
                    />
                  ))}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold w-16">Q#</th>
                      <th className="px-5 py-3 font-semibold">Question Type</th>
                      <th className="px-5 py-3 font-semibold">Your Answer</th>
                      <th className="px-5 py-3 font-semibold">Official Answer</th>
                      <th className="px-5 py-3 font-semibold text-right">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredItems.map((item) => (
                      <tr
                        key={item.questionNumber}
                        className={item.isCorrect ? 'bg-white' : 'bg-red-50/40'}
                      >
                        <td className="px-5 py-3 font-mono-code font-semibold text-slate-700">
                          {item.questionNumber}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-500">{item.category}</td>
                        <td className="px-5 py-3 font-medium text-slate-900">
                          {item.userAnswer || (
                            <span className="text-slate-400 italic">No answer</span>
                          )}
                        </td>
                        <td className="px-5 py-3 font-semibold text-emerald-700">
                          {item.displayAnswer}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {item.isCorrect ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Correct
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                              <XCircle className="h-3.5 w-3.5" />
                              Incorrect
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* WRITING RESULTS */}
        {attempt.module === 'writing' && result.essays && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-slate-900 text-white p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Writing Submission Saved</h2>
                <p className="text-sm text-slate-300 mt-1">
                  Task 1: {result.essays.task1Words} words · Task 2: {result.essays.task2Words}{' '}
                  words. Copy the AI Examiner prompt to get a Band 1–9 evaluation across all four
                  IELTS criteria.
                </p>
              </div>
              <button
                type="button"
                onClick={copyWritingEvalPrompt}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                {copiedPrompt ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
                <span>{copiedPrompt ? 'Copied AI Grading Prompt!' : 'Copy AI Examiner Prompt'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Task 1 Response</h3>
                  <span className="text-xs font-mono-code text-slate-500">
                    {result.essays.task1Words} words (min 150)
                  </span>
                </div>
                <p className="mt-4 font-passage text-[16px] leading-7 whitespace-pre-wrap text-slate-800">
                  {result.essays.task1 || 'No response submitted.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Task 2 Response</h3>
                  <span className="text-xs font-mono-code text-slate-500">
                    {result.essays.task2Words} words (min 250)
                  </span>
                </div>
                <p className="mt-4 font-passage text-[16px] leading-7 whitespace-pre-wrap text-slate-800">
                  {result.essays.task2 || 'No response submitted.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SPEAKING RESULTS */}
        {attempt.module === 'speaking' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Speaking Session Logged</h2>
            <p className="text-sm text-slate-600">
              Review your performance against the 4 official IELTS Speaking assessment criteria:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Fluency & Coherence',
                  desc: 'Spoke smoothly without long hesitations; developed answers logically with clear linkers.',
                },
                {
                  title: 'Lexical Resource',
                  desc: 'Used precise, topic-specific vocabulary and idiomatic expressions naturally.',
                },
                {
                  title: 'Grammatical Range & Accuracy',
                  desc: 'Mixed simple and complex structures accurately across past, present, and hypothetical tenses.',
                },
                {
                  title: 'Pronunciation',
                  desc: 'Clear word stress, natural intonation, and effortless intelligibility throughout.',
                },
              ].map((c) => (
                <div key={c.title} className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">{c.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
