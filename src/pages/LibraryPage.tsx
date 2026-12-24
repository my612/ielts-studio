import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  Mic,
  PenTool,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { ALL_BOOKS } from '../data/registry'
import { loadAttempts } from '../store/attempts'
import type { ExamAttempt, ExamModule } from '../types/ielts'

const MODULE_META: Array<{
  key: ExamModule
  label: string
  subtitle: string
  icon: typeof Headphones
  accent: string
}> = [
  {
    key: 'listening',
    label: 'Listening',
    subtitle: '30 min · 4 Parts · 40 Qs',
    icon: Headphones,
    accent: 'text-blue-700 bg-blue-50 border-blue-200/80',
  },
  {
    key: 'reading',
    label: 'Reading',
    subtitle: '60 min · 3 Passages · 40 Qs',
    icon: BookOpen,
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200/80',
  },
  {
    key: 'writing',
    label: 'Writing',
    subtitle: '60 min · Task 1 & Task 2',
    icon: PenTool,
    accent: 'text-violet-700 bg-violet-50 border-violet-200/80',
  },
  {
    key: 'speaking',
    label: 'Speaking',
    subtitle: '14 min · Parts 1–3 + Mic',
    icon: Mic,
    accent: 'text-amber-700 bg-amber-50 border-amber-200/80',
  },
]

export function LibraryPage() {
  const attempts = useMemo(() => loadAttempts(), [])

  const latestByTestModule = useMemo(() => {
    const map = new Map<string, ExamAttempt>()
    for (const a of attempts) {
      const k = `${a.testId}:${a.module}`
      if (!map.has(k)) map.set(k, a)
    }
    return map
  }, [attempts])

  const stats = useMemo(() => {
    const scored = attempts.filter((a) => typeof a.result.bandScore === 'number')
    const avgBand =
      scored.length > 0
        ? (
            scored.reduce((sum, a) => sum + (a.result.bandScore ?? 0), 0) / scored.length
          ).toFixed(1)
        : '—'
    const bestBand =
      scored.length > 0
        ? Math.max(...scored.map((a) => a.result.bandScore ?? 0)).toFixed(1)
        : '—'
    return {
      totalAttempts: attempts.length,
      avgBand,
      bestBand,
    }
  }, [attempts])

  return (
    <AppShell>
      {/* Top Hero */}
      <section className="rounded-2xl bg-slate-900 text-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.22),transparent_55%)] pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-medium mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Real Exam Conditions · Post-Exam Grading Only</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Your Cambridge IELTS Practice Studio
            </h1>
            <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
              Take full computer-delivered Listening, Reading, Writing, and Speaking exams from
              your local Cambridge books. Zero spoilers during the test — full official Band
              Scores and mistake diagnostics appear only after you submit.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 px-4 py-3 text-center min-w-[96px]">
              <div className="text-xl font-bold">{stats.totalAttempts}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Completed</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 px-4 py-3 text-center min-w-[96px]">
              <div className="text-xl font-bold text-blue-300">{stats.avgBand}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Avg Band</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 px-4 py-3 text-center min-w-[96px]">
              <div className="text-xl font-bold text-emerald-300 flex items-center justify-center gap-1">
                <Trophy className="h-4 w-4" />
                {stats.bestBand}
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5">Best Band</div>
            </div>
          </div>
        </div>
      </section>

      {/* Book Catalog */}
      <section className="mt-8 space-y-8">
        {ALL_BOOKS.map((book) => (
          <div key={book.id} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    {book.title}
                  </h2>
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      book.isDemo
                        ? 'bg-slate-100 text-slate-600 border-slate-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {book.edition}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {book.tests.length} practice test{book.tests.length > 1 ? 's' : ''} ready
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {book.tests.map((test) => (
                <div
                  key={test.id}
                  className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60">
                    <div className="flex items-center gap-2.5">
                      <span className="h-7 w-7 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                        T{test.testNumber}
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">{test.title}</h3>
                        <p className="text-xs text-slate-500">
                          Full 4-module Academic IELTS test
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>~2h 45m total</span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {MODULE_META.map(({ key, label, subtitle, icon: Icon, accent }) => {
                      const prev = latestByTestModule.get(`${test.id}:${key}`)
                      return (
                        <div
                          key={key}
                          className="group rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-sm transition-all p-4 flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div
                                className={`h-9 w-9 rounded-lg border flex items-center justify-center ${accent}`}
                              >
                                <Icon className="h-4.5 w-4.5" />
                              </div>

                              {prev && (
                                <Link
                                  to={`/results/${prev.id}`}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                  title="View last attempt result"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  {prev.result.bandScore !== undefined
                                    ? `Band ${prev.result.bandScore.toFixed(1)}`
                                    : 'Done'}
                                </Link>
                              )}
                            </div>

                            <h4 className="text-sm font-semibold text-slate-900 mt-3">
                              {label}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
                          </div>

                          <Link
                            to={`/exam/${test.id}/${key}`}
                            className="inline-flex items-center justify-between w-full px-3 py-2 rounded-lg bg-slate-100 group-hover:bg-slate-900 text-slate-800 group-hover:text-white text-xs font-semibold transition-colors"
                          >
                            <span>{prev ? 'Retake Module' : 'Start Module'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </AppShell>
  )
}
