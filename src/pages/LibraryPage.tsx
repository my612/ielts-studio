import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BookOpen, Headphones, Mic, PenTool } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { loadAttempts } from '../store/attempts'
import { useBooks } from '../store/booksContext'
import type { ExamAttempt, ExamModule } from '../types/ielts'

const MODULES: Array<{
  key: ExamModule
  label: string
  meta: string
  icon: typeof Headphones
}> = [
  { key: 'listening', label: 'Listening', meta: '30m · 40 Qs', icon: Headphones },
  { key: 'reading', label: 'Reading', meta: '60m · 40 Qs', icon: BookOpen },
  { key: 'writing', label: 'Writing', meta: '60m · 2 Tasks', icon: PenTool },
  { key: 'speaking', label: 'Speaking', meta: '14m · 3 Parts', icon: Mic },
]

export function LibraryPage() {
  const { books } = useBooks()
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
      {/* Clean Editorial Page Header + Flat KPI Strip (no dark AI hero box) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Exam Library</h1>
          <p className="text-sm text-[#4B5563] mt-1">
            Select a module to begin under timed computer-delivered conditions. Results are
            calculated after submission.
          </p>
        </div>

        <div className="grid grid-cols-3 bg-white border border-[#E2E8F0] rounded-md divide-x divide-[#E2E8F0] shrink-0">
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
              Completed
            </div>
            <div className="text-lg font-mono-code font-semibold text-[#111827] mt-0.5">
              {stats.totalAttempts}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
              Avg Band
            </div>
            <div className="text-lg font-mono-code font-semibold text-[#111827] mt-0.5">
              {stats.avgBand}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
              Best Band
            </div>
            <div className="text-lg font-mono-code font-semibold text-[#C8102E] mt-0.5">
              {stats.bestBand}
            </div>
          </div>
        </div>
      </div>

      {/* Book Sections */}
      <div className="mt-7 space-y-8">
        {books.map((book) => (
          <section key={book.id} className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold text-[#111827]">{book.title}</h2>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-[3px] bg-white border border-[#D1D5DB] text-[#4B5563]">
                  {book.edition}
                </span>
              </div>
              <span className="text-xs font-mono-code text-[#6B7280]">
                {book.tests.length} test{book.tests.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="space-y-3">
              {book.tests.map((test) => (
                <div
                  key={test.id}
                  className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden"
                >
                  {/* Test Header Row */}
                  <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded-[3px] bg-[#111827] text-white">
                        0{test.testNumber}
                      </span>
                      <h3 className="text-sm font-semibold text-[#111827]">{test.title}</h3>
                    </div>
                    <span className="text-xs text-[#6B7280]">Academic · 4 Modules</span>
                  </div>

                  {/* 4-Column Crisp Module Matrix */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
                    {MODULES.map(({ key, label, meta, icon: Icon }) => {
                      const prev = latestByTestModule.get(`${test.id}:${key}`)
                      return (
                        <div
                          key={key}
                          className="p-4 flex flex-col justify-between gap-4 hover:bg-[#FAFBFD] transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="h-8 w-8 rounded-[4px] bg-[#F3F4F6] border border-[#E5E7EB] text-[#374151] flex items-center justify-center shrink-0">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-[#111827] leading-tight">
                                  {label}
                                </div>
                                <div className="text-[11px] font-mono-code text-[#6B7280] mt-0.5">
                                  {meta}
                                </div>
                              </div>
                            </div>

                            {prev && (
                              <Link
                                to={`/results/${prev.id}`}
                                className="font-mono-code text-[11px] font-semibold px-2 py-0.5 rounded-[3px] bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] hover:bg-[#DCFCE7] shrink-0"
                                title="View last result"
                              >
                                {prev.result.bandScore !== undefined
                                  ? `B${prev.result.bandScore.toFixed(1)}`
                                  : 'Done'}
                              </Link>
                            )}
                          </div>

                          <Link
                            to={`/exam/${test.id}/${key}`}
                            className="inline-flex items-center justify-between px-3 py-1.5 rounded-[4px] border border-[#D1D5DB] bg-white hover:border-[#111827] hover:bg-[#111827] hover:text-white text-xs font-semibold text-[#111827] transition-colors"
                          >
                            <span>{prev ? 'Retake' : 'Start Test'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  )
}
