import { ArrowLeft, CheckCircle2, Clock, Moon, Pause, Play, Sun } from 'lucide-react'
import { formatDuration } from '../../utils/grading'

interface ExamTopBarProps {
  bookTitle: string
  testTitle: string
  moduleLabel: string
  secondsLeft: number
  isPaused: boolean
  onTogglePause: () => void
  darkMode: boolean
  onToggleDark: () => void
  onExit: () => void
  onSubmitClick: () => void
  submitLabel?: string
}

export function ExamTopBar({
  bookTitle,
  testTitle,
  moduleLabel,
  secondsLeft,
  isPaused,
  onTogglePause,
  darkMode,
  onToggleDark,
  onExit,
  onSubmitClick,
  submitLabel = 'Finish & Submit',
}: ExamTopBarProps) {
  const isCritical = secondsLeft <= 60
  const isWarning = secondsLeft > 60 && secondsLeft <= 300

  return (
    <header
      className={`h-14 shrink-0 border-b px-4 flex items-center justify-between gap-4 select-none transition-colors ${
        darkMode
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onExit}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
            darkMode
              ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
              : 'border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Exit</span>
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold truncate">
              {bookTitle} · {testTitle}
            </span>
            <span
              className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                darkMode
                  ? 'bg-blue-950 text-blue-300 border border-blue-800/60'
                  : 'bg-blue-50 text-blue-700 border border-blue-200/80'
              }`}
            >
              {moduleLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Center Timer */}
      <div className="flex items-center gap-2">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono-code text-sm font-semibold border ${
            isCritical
              ? 'bg-red-50 text-red-700 border-red-300 animate-pulse'
              : isWarning
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : darkMode
                  ? 'bg-slate-800 text-slate-100 border-slate-700'
                  : 'bg-slate-100 text-slate-800 border-slate-200'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>{formatDuration(secondsLeft)}</span>
        </div>

        <button
          type="button"
          onClick={onTogglePause}
          title={isPaused ? 'Resume timer' : 'Pause timer'}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
            darkMode
              ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
              : 'border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleDark}
          title="Toggle dark / high-contrast mode"
          className={`p-2 rounded-lg border transition-colors cursor-pointer ${
            darkMode
              ? 'border-slate-700 text-amber-300 hover:bg-slate-800'
              : 'border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onSubmitClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{submitLabel}</span>
        </button>
      </div>
    </header>
  )
}
