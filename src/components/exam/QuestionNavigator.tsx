import { ArrowLeft, ArrowRight } from 'lucide-react'

interface PartTab {
  index: number
  label: string
  range: [number, number]
}

interface QuestionNavigatorProps {
  parts: PartTab[]
  activePartIndex: number
  onSelectPart: (index: number) => void
  totalQuestions: number
  answers: Record<number, string>
  flagged: Set<number>
  onJumpToQuestion: (questionNumber: number) => void
  darkMode: boolean
}

export function QuestionNavigator({
  parts,
  activePartIndex,
  onSelectPart,
  totalQuestions,
  answers,
  flagged,
  onJumpToQuestion,
  darkMode,
}: QuestionNavigatorProps) {
  const activeRange = parts[activePartIndex]?.range ?? [1, totalQuestions]

  return (
    <footer
      className={`shrink-0 border-t px-4 py-2 flex flex-wrap items-center justify-between gap-3 select-none ${
        darkMode
          ? 'bg-[#111827] border-[#374151] text-[#E5E7EB]'
          : 'bg-[#F8F9FA] border-[#D1D5DB] text-[#111827]'
      }`}
    >
      {/* Left: Part tabs + boxed question numbers (official CD-IELTS layout) */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center border border-[#D1D5DB] dark:border-[#374151] rounded-[4px] overflow-hidden">
          {parts.map((part) => {
            const isActive = part.index === activePartIndex
            let answeredInPart = 0
            const totalInPart = part.range[1] - part.range[0] + 1
            for (let q = part.range[0]; q <= part.range[1]; q++) {
              if ((answers[q] ?? '').trim().length > 0) answeredInPart++
            }
            return (
              <button
                key={part.index}
                type="button"
                onClick={() => onSelectPart(part.index)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border-r last:border-r-0 border-[#D1D5DB] dark:border-[#374151] ${
                  isActive
                    ? 'bg-[#111827] text-white'
                    : darkMode
                      ? 'bg-[#1F2937] text-[#D1D5DB] hover:bg-[#374151]'
                      : 'bg-white text-[#374151] hover:bg-[#F3F4F6]'
                }`}
              >
                <span>{part.label}</span>
                <span
                  className={`text-[10px] font-mono-code ${
                    isActive ? 'text-[#D1D5DB]' : 'text-[#6B7280]'
                  }`}
                >
                  {answeredInPart}/{totalInPart}
                </span>
              </button>
            )
          })}
        </div>

        {/* Question number squares */}
        <div className="flex items-center gap-1 flex-wrap">
          {Array.from(
            { length: activeRange[1] - activeRange[0] + 1 },
            (_, idx) => activeRange[0] + idx,
          ).map((qNum) => {
            const isAnswered = (answers[qNum] ?? '').trim().length > 0
            const isFlagged = flagged.has(qNum)
            return (
              <button
                key={qNum}
                type="button"
                onClick={() => onJumpToQuestion(qNum)}
                className={`h-7 min-w-7 px-1.5 rounded-[3px] text-[11px] font-mono-code font-semibold transition-colors cursor-pointer border relative ${
                  isAnswered
                    ? 'bg-[#111827] text-white border-[#111827]'
                    : darkMode
                      ? 'bg-[#1F2937] text-[#D1D5DB] border-[#4B5563] hover:border-[#9CA3AF]'
                      : 'bg-white text-[#111827] border-[#9CA3AF] hover:border-[#111827]'
                } ${isFlagged ? 'ring-2 ring-[#D97706] ring-offset-1' : ''}`}
                title={`Question ${qNum}${isFlagged ? ' (Flagged for review)' : ''}`}
              >
                {qNum}
              </button>
            )
          })}
        </div>
      </div>

      {/* Right: Official square Prev / Next part arrows */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={activePartIndex === 0}
          onClick={() => onSelectPart(Math.max(0, activePartIndex - 1))}
          className={`h-8 w-8 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
            darkMode
              ? 'border-[#4B5563] bg-[#1F2937] text-white hover:bg-[#374151]'
              : 'border-[#9CA3AF] bg-white text-[#111827] hover:bg-[#E5E7EB]'
          }`}
          title="Previous part"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={activePartIndex === parts.length - 1}
          onClick={() => onSelectPart(Math.min(parts.length - 1, activePartIndex + 1))}
          className="h-8 w-8 rounded-[4px] bg-[#111827] hover:bg-[#C8102E] text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          title="Next part"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </footer>
  )
}
