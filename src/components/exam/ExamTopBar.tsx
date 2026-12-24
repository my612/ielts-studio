import { ArrowLeft, Check, Clock, Moon, Pause, Play, Sun } from 'lucide-react'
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
      className={`h-13 shrink-0 border-b px-4 flex items-center justify-between gap-4 select-none ${
        darkMode
          ? 'bg-[#111827] border-[#374151] text-[#F9FAFB]'
          : 'bg-white border-[#D1D5DB] text-[#111827]'
      }`}
    >
      {/* Left: Official CD-IELTS Mark + Test Metadata */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onExit}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-[4px] border transition-colors cursor-pointer ${
            darkMode
              ? 'border-[#374151] text-[#D1D5DB] hover:bg-[#1F2937]'
              : 'border-[#D1D5DB] text-[#374151] hover:bg-[#F3F4F6]'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Exit</span>
        </button>

        <div className="h-5 w-px bg-[#D1D5DB] dark:bg-[#374151] hidden sm:block" />

        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-1.5 py-0.5 bg-[#C8102E] text-white font-bold text-[11px] tracking-wider rounded-[2px] shrink-0">
            IELTS
          </span>
          <span className="text-sm font-semibold truncate">
            {bookTitle} — {testTitle}
          </span>
          <span
            className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-[3px] border shrink-0 ${
              darkMode
                ? 'bg-[#1F2937] text-[#E5E7EB] border-[#374151]'
                : 'bg-[#F3F4F6] text-[#374151] border-[#D1D5DB]'
            }`}
          >
            {moduleLabel}
          </span>
        </div>
      </div>

      {/* Center: Boxed Tabular Countdown Timer (Aptis / CD-IELTS style) */}
      <div className="flex items-center gap-1.5">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-[4px] font-mono-code text-sm font-semibold border ${
            isCritical
              ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]'
              : isWarning
                ? 'bg-[#FFFBEB] text-[#B45309] border-[#FCD34D]'
                : darkMode
                  ? 'bg-[#1F2937] text-[#F9FAFB] border-[#4B5563]'
                  : 'bg-[#F9FAFB] text-[#111827] border-[#9CA3AF]'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>{formatDuration(secondsLeft)}</span>
        </div>

        <button
          type="button"
          onClick={onTogglePause}
          title={isPaused ? 'Resume timer' : 'Pause timer'}
          className={`p-1.5 rounded-[4px] border transition-colors cursor-pointer ${
            darkMode
              ? 'border-[#374151] text-[#D1D5DB] hover:bg-[#1F2937]'
              : 'border-[#D1D5DB] text-[#4B5563] hover:bg-[#F3F4F6]'
          }`}
        >
          {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Right: Contrast Toggle + Submit */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleDark}
          title="Toggle high-contrast dark mode"
          className={`p-1.5 rounded-[4px] border transition-colors cursor-pointer ${
            darkMode
              ? 'border-[#374151] text-[#FCD34D] hover:bg-[#1F2937]'
              : 'border-[#D1D5DB] text-[#4B5563] hover:bg-[#F3F4F6]'
          }`}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onSubmitClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <Check className="h-4 w-4" />
          <span>{submitLabel}</span>
        </button>
      </div>
    </header>
  )
}
