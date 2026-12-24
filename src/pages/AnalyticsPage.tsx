import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Download, Trash2, Upload } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import {
  deleteAttempt,
  exportAttemptsJson,
  importAttemptsJson,
  loadAttempts,
} from '../store/attempts'
import type { ExamAttempt } from '../types/ielts'
import { formatDuration } from '../utils/grading'

export function AnalyticsPage() {
  const [attempts, setAttempts] = useState<ExamAttempt[]>(() => loadAttempts())
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleDelete = (id: string) => {
    setAttempts(deleteAttempt(id))
  }

  const handleExport = () => {
    const blob = new Blob([exportAttemptsJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ielts-studio-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      setAttempts(importAttemptsJson(text))
    } catch {
      alert('Could not import backup file. Please select a valid IELTS Studio JSON export.')
    }
  }

  const weakCategories = useMemo(() => {
    const agg = new Map<string, { correct: number; total: number }>()
    for (const a of attempts) {
      for (const cat of a.result.categoryBreakdown ?? []) {
        const prev = agg.get(cat.category) ?? { correct: 0, total: 0 }
        prev.correct += cat.correct
        prev.total += cat.total
        agg.set(cat.category, prev)
      }
    }
    return Array.from(agg.entries())
      .map(([category, s]) => ({
        category,
        correct: s.correct,
        total: s.total,
        accuracy: Math.round((s.correct / s.total) * 100),
      }))
      .sort((a, b) => a.accuracy - b.accuracy)
  }, [attempts])

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Score History</h1>
            <p className="text-sm text-[#4B5563] mt-1">
              Review completed exams and track question-type accuracy across tests.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] text-xs font-semibold text-[#111827] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#111827] hover:bg-[#C8102E] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup
            </button>
          </div>
        </div>

        {weakCategories.length > 0 && (
          <div className="bg-white border border-[#E2E8F0] rounded-md p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#374151] mb-4">
              Weakest Question Types
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              {weakCategories.map((c) => (
                <div key={c.category}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#111827]">{c.category}</span>
                    <span className="font-mono-code text-[#4B5563]">
                      {c.correct}/{c.total} ({c.accuracy}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#E5E7EB] rounded-xs overflow-hidden">
                    <div
                      className={`h-full ${
                        c.accuracy >= 75
                          ? 'bg-[#111827]'
                          : c.accuracy >= 45
                            ? 'bg-[#6B7280]'
                            : 'bg-[#C8102E]'
                      }`}
                      style={{ width: `${c.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
          <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
            <h2 className="text-sm font-bold text-[#111827]">
              Completed Sessions ({attempts.length})
            </h2>
          </div>

          {attempts.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4B5563]">
              No completed exams yet. Start a module from the{' '}
              <Link to="/" className="text-[#C8102E] font-semibold hover:underline">
                Exam Library
              </Link>
              .
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F9FAFB] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#6B7280]">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">Date</th>
                    <th className="px-5 py-2.5 font-semibold">Exam</th>
                    <th className="px-5 py-2.5 font-semibold">Module</th>
                    <th className="px-5 py-2.5 font-semibold">Result</th>
                    <th className="px-5 py-2.5 font-semibold">Time</th>
                    <th className="px-5 py-2.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {attempts.map((a) => (
                    <tr key={a.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-5 py-3 font-mono-code text-xs text-[#6B7280]">
                        {new Date(a.result.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3 font-medium text-[#111827]">
                        {a.bookTitle} · {a.testTitle}
                      </td>
                      <td className="px-5 py-3 capitalize text-xs font-semibold text-[#374151]">
                        {a.module}
                      </td>
                      <td className="px-5 py-3 font-mono-code font-semibold text-[#111827]">
                        {a.result.bandScore !== undefined ? (
                          <span>
                            Band {a.result.bandScore.toFixed(1)}{' '}
                            <span className="text-xs font-normal text-[#6B7280]">
                              ({a.result.rawScore}/{a.result.totalQuestions})
                            </span>
                          </span>
                        ) : a.result.essays ? (
                          <span className="text-xs text-[#4B5563]">
                            T1 {a.result.essays.task1Words}w · T2 {a.result.essays.task2Words}w
                          </span>
                        ) : (
                          <span className="text-xs text-[#6B7280]">Logged</span>
                        )}
                      </td>
                      <td className="px-5 py-3 font-mono-code text-xs text-[#6B7280]">
                        {formatDuration(a.result.durationSeconds)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/results/${a.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] border border-[#D1D5DB] bg-white hover:bg-[#111827] hover:text-white hover:border-[#111827] text-xs font-semibold text-[#111827] transition-colors"
                          >
                            Review
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(a.id)}
                            className="p-1.5 rounded-[3px] text-[#9CA3AF] hover:text-[#C8102E] hover:bg-[#FEF2F2] cursor-pointer"
                            title="Delete attempt"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
