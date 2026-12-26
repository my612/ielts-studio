import { useMemo, useRef } from 'react'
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
  /** Maps questionNumber -> opaque groupId for paired "Choose TWO letters" questions (no answers/spoilers) */
  multiGroups?: Record<number, string>
}

const TFNG_OPTIONS = ['TRUE', 'FALSE', 'NOT GIVEN']
const YNNG_OPTIONS = ['YES', 'NO', 'NOT GIVEN']

type RenderItem =
  | { type: 'single'; slot: QuestionSlot }
  | { type: 'multi'; groupId: string; slots: QuestionSlot[] }

export function AnswerConsole({
  slots,
  answers,
  flagged,
  onAnswerChange,
  onToggleFlag,
  darkMode,
  activeQuestion,
  multiGroups,
}: AnswerConsoleProps) {
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({})

  const items = useMemo<RenderItem[]>(() => {
    const out: RenderItem[] = []
    let i = 0
    while (i < slots.length) {
      const slot = slots[i]
      const gid = multiGroups?.[slot.number]
      if (gid && slot.kind === 'choice') {
        const grouped: QuestionSlot[] = [slot]
        let j = i + 1
        while (j < slots.length && multiGroups?.[slots[j].number] === gid) {
          grouped.push(slots[j])
          j++
        }
        if (grouped.length > 1) {
          out.push({ type: 'multi', groupId: gid, slots: grouped })
          i = j
          continue
        }
      }
      out.push({ type: 'single', slot })
      i++
    }
    return out
  }, [slots, multiGroups])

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

  const answeredInView = slots.filter((s) => (answers[s.number] ?? '').trim().length > 0).length

  return (
    <div
      className={`h-full flex flex-col overflow-hidden ${
        darkMode ? 'bg-[#111827] text-[#F9FAFB]' : 'bg-white text-[#111827]'
      }`}
    >
      {/* Clinical Header Strip */}
      <div
        className={`shrink-0 px-4 py-2.5 border-b flex items-center justify-between ${
          darkMode ? 'bg-[#1F2937] border-[#374151]' : 'bg-[#F1F3F5] border-[#D1D5DB]'
        }`}
      >
        <span className="text-xs font-semibold uppercase tracking-wider">Answer Sheet</span>
        <span className="text-xs font-mono-code text-[#4B5563] dark:text-[#D1D5DB]">
          {answeredInView}/{slots.length} completed
        </span>
      </div>

      {/* Scrollable Answer Rows */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
        {items.map((item) => {
          if (item.type === 'multi') {
            const groupSlots = item.slots
            const firstSlot = groupSlots[0]
            const maxSelect = groupSlots.length
            const options = firstSlot.options ?? ['A', 'B', 'C', 'D', 'E']
            const selected = groupSlots
              .map((s) => (answers[s.number] ?? '').trim())
              .filter(Boolean)
            const uniqueSelected = Array.from(new Set(selected))
            const isFlagged = groupSlots.some((s) => flagged.has(s.number))
            const isFocused = groupSlots.some((s) => activeQuestion === s.number)

            const toggleOption = (opt: string) => {
              let next: string[]
              if (uniqueSelected.includes(opt)) {
                next = uniqueSelected.filter((x) => x !== opt)
              } else if (uniqueSelected.length < maxSelect) {
                next = [...uniqueSelected, opt].sort()
              } else {
                // Replace the earliest choice if user clicks a new option while at max
                next = [...uniqueSelected.slice(1), opt].sort()
              }
              groupSlots.forEach((s, idx) => {
                onAnswerChange(s.number, next[idx] ?? '')
              })
            }

            const rangeLabel = `${groupSlots[0].number}–${groupSlots[groupSlots.length - 1].number}`

            return (
              <div key={item.groupId}>
                {firstSlot.groupLabel && (
                  <div
                    className={`px-4 py-2 border-b flex items-center justify-between gap-2 ${
                      darkMode
                        ? 'bg-[#1F2937]/70 border-[#374151]'
                        : 'bg-[#F9FAFB] border-[#E5E7EB]'
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#111827] dark:text-[#F3F4F6]">
                      {firstSlot.groupLabel}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-[2px] bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                      CHOOSE {maxSelect}
                    </span>
                  </div>
                )}

                <div
                  id={`q-slot-${firstSlot.number}`}
                  className={`px-4 py-3 flex items-start justify-between gap-3 transition-colors ${
                    isFocused
                      ? darkMode
                        ? 'bg-[#1E3A8A]/30'
                        : 'bg-[#EFF6FF]'
                      : isFlagged
                        ? darkMode
                          ? 'bg-[#78350F]/20'
                          : 'bg-[#FFFBEB]'
                        : ''
                  }`}
                >
                  <div className="flex flex-col gap-2 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 h-6 shrink-0 rounded-[3px] font-mono-code text-xs font-semibold flex items-center justify-center border ${
                          uniqueSelected.length === maxSelect
                            ? 'bg-[#111827] text-white border-[#111827]'
                            : darkMode
                              ? 'bg-[#1F2937] text-[#D1D5DB] border-[#4B5563]'
                              : 'bg-[#F9FAFB] text-[#374151] border-[#9CA3AF]'
                        }`}
                      >
                        Q{rangeLabel}
                      </span>
                      <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                        Select {maxSelect} answers ({uniqueSelected.length}/{maxSelect} selected)
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {options.map((opt) => {
                        const isSelected = uniqueSelected.includes(opt)
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleOption(opt)}
                            className={`min-w-9 h-8 px-2.5 rounded-[3px] text-xs font-mono-code font-semibold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#111827] text-white border-[#111827]'
                                : darkMode
                                  ? 'bg-[#1F2937] text-[#D1D5DB] border-[#4B5563] hover:border-white'
                                  : 'bg-white text-[#111827] border-[#9CA3AF] hover:bg-[#F3F4F6]'
                            }`}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFlag(firstSlot.number)}
                    title={isFlagged ? 'Remove review flag' : 'Flag for review'}
                    className={`p-1.5 rounded-[3px] transition-colors cursor-pointer shrink-0 ${
                      isFlagged
                        ? 'text-[#B45309] bg-[#FEF3C7]'
                        : 'text-[#9CA3AF] hover:text-[#4B5563] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" fill={isFlagged ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            )
          }

          const { slot } = item
          const val = answers[slot.number] ?? ''
          const isFlagged = flagged.has(slot.number)
          const isFocused = activeQuestion === slot.number

          return (
            <div key={slot.number}>
              {slot.groupLabel && (
                <div
                  className={`px-4 py-2 border-b flex items-center justify-between gap-2 ${
                    darkMode
                      ? 'bg-[#1F2937]/70 border-[#374151]'
                      : 'bg-[#F9FAFB] border-[#E5E7EB]'
                  }`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#111827] dark:text-[#F3F4F6]">
                    {slot.groupLabel}
                  </span>
                  {slot.wordLimit && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-[2px] bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
                      {slot.wordLimit}
                    </span>
                  )}
                </div>
              )}

              <div
                id={`q-slot-${slot.number}`}
                className={`px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                  isFocused
                    ? darkMode
                      ? 'bg-[#1E3A8A]/30'
                      : 'bg-[#EFF6FF]'
                    : isFlagged
                      ? darkMode
                        ? 'bg-[#78350F]/20'
                        : 'bg-[#FFFBEB]'
                      : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className={`h-6 w-7 shrink-0 rounded-[3px] font-mono-code text-xs font-semibold flex items-center justify-center border ${
                      val.trim()
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : darkMode
                          ? 'bg-[#1F2937] text-[#D1D5DB] border-[#4B5563]'
                          : 'bg-[#F9FAFB] text-[#374151] border-[#9CA3AF]'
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
                      placeholder="Type answer..."
                      autoComplete="off"
                      spellCheck={false}
                      className={`w-full text-sm px-2.5 py-1.5 rounded-[4px] border outline-none transition-colors ${
                        darkMode
                          ? 'bg-[#1F2937] border-[#4B5563] text-white placeholder:text-[#6B7280] focus:border-white'
                          : 'bg-white border-[#9CA3AF] text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#111827] focus:ring-1 focus:ring-[#111827]'
                      }`}
                    />
                  )}

                  {slot.kind === 'choice' && (
                    <div className="flex flex-wrap gap-1">
                      {(slot.options ?? ['A', 'B', 'C', 'D']).map((opt) => {
                        const selected = val === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => onAnswerChange(slot.number, selected ? '' : opt)}
                            className={`min-w-8 h-7 px-2 rounded-[3px] text-xs font-mono-code font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#111827] text-white border-[#111827]'
                                : darkMode
                                  ? 'bg-[#1F2937] text-[#D1D5DB] border-[#4B5563] hover:border-white'
                                  : 'bg-white text-[#111827] border-[#9CA3AF] hover:bg-[#F3F4F6]'
                            }`}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {(slot.kind === 'tfng' || slot.kind === 'ynng') && (
                    <div className="flex flex-wrap gap-1">
                      {(slot.kind === 'tfng' ? TFNG_OPTIONS : YNNG_OPTIONS).map((opt) => {
                        const selected = val === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => onAnswerChange(slot.number, selected ? '' : opt)}
                            className={`px-2.5 h-7 rounded-[3px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#111827] text-white border-[#111827]'
                                : darkMode
                                  ? 'bg-[#1F2937] text-[#D1D5DB] border-[#4B5563] hover:border-white'
                                  : 'bg-white text-[#111827] border-[#9CA3AF] hover:bg-[#F3F4F6]'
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
                  className={`p-1.5 rounded-[3px] transition-colors cursor-pointer shrink-0 ${
                    isFlagged
                      ? 'text-[#B45309] bg-[#FEF3C7]'
                      : 'text-[#9CA3AF] hover:text-[#4B5563] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" fill={isFlagged ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
