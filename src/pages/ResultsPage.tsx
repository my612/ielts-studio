import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ClipboardCopy, FileImage, RotateCcw } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useResolvedMedia } from '../hooks/useResolvedMedia'
import { getAttemptById } from '../store/attempts'
import { useBooks } from '../store/booksContext'
import { formatDuration } from '../utils/grading'

function KeyScanImage({ src }: { src: string }) {
  const { url, loading } = useResolvedMedia(src)
  if (loading || !url) {
    return (
      <div className="w-full h-64 flex items-center justify-center bg-white border border-[#D1D5DB] text-xs font-mono-code text-[#6B7280]">
        Loading answer key scan...
      </div>
    )
  }
  return <img src={url} alt="Official Cambridge Answer Key" className="w-full border border-[#D1D5DB] bg-white" />
}

/** Semi-circular Band 0.0 -> 9.0 arc gauge (Eduva-inspired restrained monochrome + crimson) */
function BandArcGauge({ band }: { band: number }) {
  const clamped = Math.max(0, Math.min(9, band))
  const ratio = clamped / 9
  const radius = 56
  const circumference = Math.PI * radius
  const dashOffset = circumference * (1 - ratio)

  return (
    <div className="flex flex-col items-center">
      <svg width="144" height="84" viewBox="0 0 144 84" className="overflow-visible">
        <path
          d="M 16 72 A 56 56 0 0 1 128 72"
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 16 72 A 56 56 0 0 1 128 72"
          fill="none"
          stroke="#C8102E"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
        <text
          x="72"
          y="64"
          textAnchor="middle"
          className="fill-[#111827] font-mono-code text-[28px] font-bold"
        >
          {band.toFixed(1)}
        </text>
      </svg>
      <div className="flex items-center justify-between w-32 text-[10px] font-mono-code text-[#6B7280] -mt-1">
        <span>0.0</span>
        <span className="uppercase tracking-wider font-sans font-semibold text-[#374151]">
          Band Score
        </span>
        <span>9.0</span>
      </div>
    </div>
  )
}

export function ResultsPage() {
  const { attemptId } = useParams<{ attemptId: string }>()
  const { getTestById } = useBooks()
  const attempt = useMemo(() => (attemptId ? getAttemptById(attemptId) : undefined), [attemptId])
  const test = useMemo(() => (attempt ? getTestById(attempt.testId) : undefined), [attempt, getTestById])

  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct'>('all')
  const [showKeyScan, setShowKeyScan] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)

  if (!attempt) {
    return (
      <AppShell>
        <div className="max-w-md mx-auto bg-white border border-[#E2E8F0] rounded-md p-8 text-center">
          <h1 className="text-base font-bold">Attempt not found</h1>
          <p className="text-sm text-[#4B5563] mt-1">
            This exam result could not be located in your local history.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 mt-5 px-4 py-2 rounded-[4px] bg-[#111827] text-white text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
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

  const accuracyPct = result.totalQuestions
    ? Math.round(((result.rawScore ?? 0) / result.totalQuestions) * 100)
    : 0

  const copyWritingEvalPrompt = () => {
    if (!result.essays) return
    const prompt = [
      `Please evaluate my IELTS Academic Writing responses from ${attempt.bookTitle} (${attempt.testTitle}) strictly using the official IELTS Band 1-9 descriptors (Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy). Give an estimated Band Score for each task, overall Writing Band, specific corrections, and Band 8+ upgrades.`,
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
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] mb-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Exam Library
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827]">
              {attempt.bookTitle} · {attempt.testTitle}{' '}
              <span className="capitalize text-[#C8102E]">({attempt.module})</span>
            </h1>
            <p className="text-xs font-mono-code text-[#6B7280] mt-1">
              Submitted {new Date(result.submittedAt).toLocaleString()} · Elapsed{' '}
              {formatDuration(result.durationSeconds)}
            </p>
          </div>

          <Link
            to={`/exam/${attempt.testId}/${attempt.module}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] text-xs font-semibold text-[#111827]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retake Module
          </Link>
        </div>

        {/* OBJECTIVE RESULTS */}
        {isObjective && (
          <>
            {/* Top Summary Band + KPI Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-md p-5 flex items-center justify-center">
                <BandArcGauge band={result.bandScore ?? 0} />
              </div>

              <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-md grid grid-cols-3 divide-x divide-[#E2E8F0]">
                <div className="p-5 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                    Raw Score
                  </span>
                  <div className="text-3xl font-mono-code font-bold text-[#111827] mt-2">
                    {result.rawScore}
                    <span className="text-base font-normal text-[#9CA3AF]">
                      /{result.totalQuestions}
                    </span>
                  </div>
                  <span className="text-xs text-[#6B7280] mt-2">
                    {(result.totalQuestions ?? 0) - (result.rawScore ?? 0)} missed
                  </span>
                </div>

                <div className="p-5 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                    Accuracy
                  </span>
                  <div className="text-3xl font-mono-code font-bold text-[#111827] mt-2">
                    {accuracyPct}%
                  </div>
                  <span className="text-xs text-[#6B7280] mt-2">
                    Official {attempt.module} scale
                  </span>
                </div>

                <div className="p-5 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                    Time Taken
                  </span>
                  <div className="text-3xl font-mono-code font-bold text-[#111827] mt-2">
                    {formatDuration(result.durationSeconds)}
                  </div>
                  <span className="text-xs text-[#6B7280] mt-2">Post-exam graded</span>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            {result.categoryBreakdown && result.categoryBreakdown.length > 0 && (
              <div className="bg-white border border-[#E2E8F0] rounded-md p-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#374151] mb-4">
                  Accuracy by Question Type
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                  {result.categoryBreakdown.map((cat) => (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#111827]">{cat.category}</span>
                        <span className="font-mono-code text-[#4B5563]">
                          {cat.correct}/{cat.total} ({cat.accuracy}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#E5E7EB] rounded-xs overflow-hidden">
                        <div
                          className={`h-full ${
                            cat.accuracy >= 75
                              ? 'bg-[#111827]'
                              : cat.accuracy >= 45
                                ? 'bg-[#6B7280]'
                                : 'bg-[#C8102E]'
                          }`}
                          style={{ width: `${cat.accuracy}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Answer-by-Answer Audit Table */}
            <div className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-[#111827]">Question-by-Question Review</h2>

                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-[#D1D5DB] rounded-[4px] overflow-hidden">
                    {(['all', 'wrong', 'correct'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFilter(f)}
                        className={`px-3 py-1 text-xs font-semibold cursor-pointer border-r last:border-r-0 border-[#D1D5DB] ${
                          filter === f
                            ? 'bg-[#111827] text-white'
                            : 'bg-white text-[#374151] hover:bg-[#F3F4F6]'
                        }`}
                      >
                        {f === 'all' ? 'All' : f === 'wrong' ? 'Mistakes' : 'Correct'}
                      </button>
                    ))}
                  </div>

                  {test?.answerKeyPages && test.answerKeyPages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowKeyScan((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] text-xs font-semibold border border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                    >
                      <FileImage className="h-3.5 w-3.5" />
                      {showKeyScan ? 'Hide Book Key' : 'Book Key Scan'}
                    </button>
                  )}
                </div>
              </div>

              {showKeyScan && test?.answerKeyPages && (
                <div className="p-5 bg-[#F3F4F6] border-b border-[#E2E8F0] grid grid-cols-1 md:grid-cols-2 gap-4">
                  {test.answerKeyPages.map((src) => (
                    <KeyScanImage key={src} src={src} />
                  ))}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F9FAFB] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#6B7280]">
                    <tr>
                      <th className="px-5 py-2.5 font-semibold w-16">Q#</th>
                      <th className="px-5 py-2.5 font-semibold">Category</th>
                      <th className="px-5 py-2.5 font-semibold">Your Answer</th>
                      <th className="px-5 py-2.5 font-semibold">Official Answer</th>
                      <th className="px-5 py-2.5 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredItems.map((item) => (
                      <tr
                        key={item.questionNumber}
                        className={item.isCorrect ? 'bg-white' : 'bg-[#FEF2F2]/50'}
                      >
                        <td className="px-5 py-2.5 font-mono-code font-semibold text-[#374151]">
                          {item.questionNumber}
                        </td>
                        <td className="px-5 py-2.5 text-xs text-[#6B7280]">{item.category}</td>
                        <td className="px-5 py-2.5 font-medium text-[#111827]">
                          {item.userAnswer || <span className="text-[#9CA3AF]">—</span>}
                        </td>
                        <td className="px-5 py-2.5 font-semibold text-[#111827]">
                          {item.displayAnswer}
                        </td>
                        <td className="px-5 py-2.5 text-right">
                          {item.isCorrect ? (
                            <span className="inline-block text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-2 py-0.5 rounded-[3px]">
                              Correct
                            </span>
                          ) : (
                            <span className="inline-block text-[11px] font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 rounded-[3px]">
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
          <div className="space-y-5">
            <div className="bg-white border border-[#E2E8F0] rounded-md p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#111827]">Writing Responses Recorded</h2>
                <p className="text-xs font-mono-code text-[#6B7280] mt-1">
                  Task 1: {result.essays.task1Words} words · Task 2: {result.essays.task2Words}{' '}
                  words
                </p>
              </div>
              <button
                type="button"
                onClick={copyWritingEvalPrompt}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#111827] hover:bg-[#C8102E] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                {copiedPrompt ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                <span>{copiedPrompt ? 'Copied Grading Prompt' : 'Copy AI Examiner Prompt'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white border border-[#E2E8F0] rounded-md p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                  <h3 className="text-sm font-bold">Task 1</h3>
                  <span className="text-xs font-mono-code text-[#6B7280]">
                    {result.essays.task1Words} / 150+ words
                  </span>
                </div>
                <p className="mt-4 font-passage text-[16px] leading-7 whitespace-pre-wrap text-[#111827]">
                  {result.essays.task1 || 'No response submitted.'}
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-md p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                  <h3 className="text-sm font-bold">Task 2</h3>
                  <span className="text-xs font-mono-code text-[#6B7280]">
                    {result.essays.task2Words} / 250+ words
                  </span>
                </div>
                <p className="mt-4 font-passage text-[16px] leading-7 whitespace-pre-wrap text-[#111827]">
                  {result.essays.task2 || 'No response submitted.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SPEAKING RESULTS */}
        {attempt.module === 'speaking' && (
          <div className="bg-white border border-[#E2E8F0] rounded-md p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111827]">Speaking Assessment Criteria</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Fluency & Coherence',
                  desc: 'Spoke smoothly without unnatural hesitation; structured ideas logically.',
                },
                {
                  title: 'Lexical Resource',
                  desc: 'Used precise topic-specific vocabulary and natural collocations.',
                },
                {
                  title: 'Grammatical Range & Accuracy',
                  desc: 'Controlled complex clauses and tenses with minimal error frequency.',
                },
                {
                  title: 'Pronunciation',
                  desc: 'Clear articulation, natural stress patterns, and effortless intelligibility.',
                },
              ].map((c) => (
                <div key={c.title} className="rounded-[4px] bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                  <h3 className="text-sm font-semibold text-[#111827]">{c.title}</h3>
                  <p className="text-xs text-[#4B5563] mt-1">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
