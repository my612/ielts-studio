import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, ExternalLink, Trash2, Upload } from 'lucide-react'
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              History & Mistake Analytics
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Track your Band Score progression and pinpoint weak question types across tests.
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Import Backup
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          </div>
        </div>

        {/* Aggregated Weak Categories */}
        {weakCategories.length > 0 && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900 mb-4">
              Question Type Accuracy (Lowest First)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {weakCategories.map((c) => (
                <div
                  key={c.category}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{c.category}</span>
                    <span className="font-mono-code text-slate-600">
                      {c.correct}/{c.total} ({c.accuracy}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        c.accuracy >= 80
                          ? 'bg-emerald-500'
                          : c.accuracy >= 50
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                      }`}
                      style={{ width: `${c.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Attempts Table */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              Completed Sessions ({attempts.length})
            </h2>
          </div>

          {attempts.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No completed exams yet. Start a module from the{' '}
              <Link to="/" className="text-blue-700 font-semibold hover:underline">
                Exam Library
              </Link>{' '}
              to see your Band Score and analytics here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Exam</th>
                    <th className="px-5 py-3 font-semibold">Module</th>
                    <th className="px-5 py-3 font-semibold">Score / Band</th>
                    <th className="px-5 py-3 font-semibold">Duration</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attempts.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 text-xs text-slate-500">
                        {new Date(a.result.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {a.bookTitle} · {a.testTitle}
                      </td>
                      <td className="px-5 py-3 capitalize text-xs font-semibold text-blue-700">
                        {a.module}
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {a.result.bandScore !== undefined ? (
                          <span>
                            Band {a.result.bandScore.toFixed(1)}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              ({a.result.rawScore}/{a.result.totalQuestions})
                            </span>
                          </span>
                        ) : a.result.essays ? (
                          <span className="text-xs text-slate-600">
                            T1: {a.result.essays.task1Words}w · T2: {a.result.essays.task2Words}w
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">Logged</span>
                        )}
                      </td>
                      <td className="px-5 py-3 font-mono-code text-xs text-slate-600">
                        {formatDuration(a.result.durationSeconds)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/results/${a.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
                          >
                            Review
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(a.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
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
