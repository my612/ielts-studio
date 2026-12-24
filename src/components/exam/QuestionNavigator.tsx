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
      className={`shrink-0 border-t px-4 py-2.5 flex flex-col gap-2 select-none ${
        darkMode
          ? 'bg-slate-900 border-slate-800 text-slate-200'
          : 'bg-white border-slate-200 text-slate-800'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Part / Passage switcher */}
        <div className="flex items-center gap-1.5">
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
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-blue-600 shadow-xs'
                    : darkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{part.label}</span>
                <span
                  className={`text-[10px] font-mono-code px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : darkMode
                        ? 'bg-slate-900 text-slate-400'
                        : 'bg-white text-slate-500'
                  }`}
                >
                  {answeredInPart}/{totalInPart}
                </span>
              </button>
            )
          })}
        </div>

        {/* Question number pills for active part */}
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
                className={`h-7 min-w-7 px-1.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer border ${
                  isAnswered
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-500'
                    : darkMode
                      ? 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                } ${isFlagged ? 'ring-2 ring-amber-400 ring-offset-1' : ''}`}
                title={`Question ${qNum}${isFlagged ? ' (Flagged)' : ''}`}
              >
                {qNum}
              </button>
            )
          })}
        </div>
      </div>
    </footer>
  )
}
