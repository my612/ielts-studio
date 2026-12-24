import { useRef } from 'react'
import { Flag } from 'lucide-react'
import type { QuestionSlot } from '../../types/ielts'

interface AnswerConsoleProps {
  slots: QuestionSlot[]
  answers: Record<number, string>
  flagged: Set<number>
  onAnswerChange: (questionNumber: number, value: string) => void
  onToggleFlag: (questionNumber: number) => void
  darkMode: boolean
  activeQuestion?: number | null
}

const TFNG_OPTIONS = ['TRUE', 'FALSE', 'NOT GIVEN']
const YNNG_OPTIONS = ['YES', 'NO', 'NOT GIVEN']

export function AnswerConsole({
  slots,
  answers,
  flagged,
  onAnswerChange,
  onToggleFlag,
  darkMode,
  activeQuestion,
}: AnswerConsoleProps) {
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({})

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, currentNum: number) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const idx = slots.findIndex((s) => s.number === currentNum)
      for (let i = idx + 1; i < slots.length; i++) {
        const nextSlot = slots[i]
        if (nextSlot.kind === 'text' && inputRefs.current[nextSlot.number]) {
          inputRefs.current[nextSlot.number]?.focus()
          break
        }
      }
    }
  }

  return (
    <div
      className={`h-full overflow-y-auto p-4 sm:p-5 space-y-3 ${
        darkMode ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'
      }`}
    >
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold">Answer Sheet</h3>
          <p className="text-[11px] text-slate-500">
            Answers are graded only after you submit the exam.
          </p>
        </div>
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {slots.filter((s) => (answers[s.number] ?? '').trim().length > 0).length} / {slots.length}{' '}
          answered
        </span>
      </div>

      <div className="space-y-2.5">
        {slots.map((slot) => {
          const val = answers[slot.number] ?? ''
          const isFlagged = flagged.has(slot.number)
          const isFocused = activeQuestion === slot.number

          return (
            <div key={slot.number}>
              {slot.groupLabel && (
                <div className="mt-4 mb-2 first:mt-1 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    {slot.groupLabel}
                  </span>
                  {slot.wordLimit && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/80">
                      {slot.wordLimit}
                    </span>
                  )}
                </div>
              )}

              <div
                id={`q-slot-${slot.number}`}
                className={`rounded-xl border p-3 transition-all ${
                  isFocused
                    ? 'ring-2 ring-blue-500 border-blue-400'
                    : isFlagged
                      ? 'border-amber-300 bg-amber-50/40 dark:bg-amber-950/20'
                      : darkMode
                        ? 'border-slate-800 bg-slate-950/60'
                        : 'border-slate-200/90 bg-slate-50/50 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span
                      className={`h-6 w-6 shrink-0 rounded-md text-xs font-bold flex items-center justify-center ${
                        val.trim()
                          ? 'bg-slate-900 text-white dark:bg-blue-600'
                          : darkMode
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-white border border-slate-300 text-slate-700'
                      }`}
                    >
                      {slot.number}
                    </span>

                    {slot.kind === 'text' && (
                      <input
                        ref={(el) => {
                          inputRefs.current[slot.number] = el
                        }}
                        type="text"
                        value={val}
                        onChange={(e) => onAnswerChange(slot.number, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, slot.number)}
                        placeholder="Type your answer..."
                        autoComplete="off"
                        spellCheck={false}
                        className={`w-full text-sm px-3 py-1.5 rounded-lg border outline-none transition-colors ${
                          darkMode
                            ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500'
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
                        }`}
                      />
                    )}

                    {slot.kind === 'choice' && (
                      <div className="flex flex-wrap gap-1.5">
                        {(slot.options ?? ['A', 'B', 'C', 'D']).map((opt) => {
                          const selected = val === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => onAnswerChange(slot.number, selected ? '' : opt)}
                              className={`min-w-8 h-8 px-2.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                selected
                                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-500 shadow-xs'
                                  : darkMode
                                    ? 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {(slot.kind === 'tfng' || slot.kind === 'ynng') && (
                      <div className="flex flex-wrap gap-1.5">
                        {(slot.kind === 'tfng' ? TFNG_OPTIONS : YNNG_OPTIONS).map((opt) => {
                          const selected = val === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => onAnswerChange(slot.number, selected ? '' : opt)}
                              className={`px-2.5 h-8 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                                selected
                                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-500 shadow-xs'
                                  : darkMode
                                    ? 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFlag(slot.number)}
                    title={isFlagged ? 'Remove review flag' : 'Flag for review'}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer shrink-0 ${
                      isFlagged
                        ? 'text-amber-600 bg-amber-100/80'
                        : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" fill={isFlagged ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
