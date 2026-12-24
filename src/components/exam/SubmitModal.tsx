import { AlertCircle } from 'lucide-react'

interface SubmitModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  moduleLabel: string
  answeredCount?: number
  totalCount?: number
  flaggedCount?: number
  customSummary?: string
}

export function SubmitModal({
  isOpen,
  onClose,
  onConfirm,
  moduleLabel,
  answeredCount,
  totalCount,
  flaggedCount = 0,
  customSummary,
}: SubmitModalProps) {
  if (!isOpen) return null

  const unanswered =
    totalCount !== undefined && answeredCount !== undefined ? totalCount - answeredCount : 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-md bg-white text-[#111827] shadow-xl border border-[#D1D5DB] p-6">
        <h2 className="text-base font-bold">Submit {moduleLabel} Test?</h2>
        <p className="text-sm text-[#4B5563] mt-1">
          Your answers will be locked and graded immediately against the official answer key.
        </p>

        {totalCount !== undefined && answeredCount !== undefined ? (
          <div className="mt-4 grid grid-cols-3 border border-[#D1D5DB] rounded-[4px] divide-x divide-[#D1D5DB]">
            <div className="p-3 text-center">
              <div className="text-lg font-mono-code font-bold">{answeredCount}</div>
              <div className="text-[11px] text-[#6B7280]">Answered</div>
            </div>
            <div className={`p-3 text-center ${unanswered > 0 ? 'bg-[#FFFBEB]' : 'bg-[#F0FDF4]'}`}>
              <div className="text-lg font-mono-code font-bold">{unanswered}</div>
              <div className="text-[11px] text-[#6B7280]">Unanswered</div>
            </div>
            <div className="p-3 text-center">
              <div className="text-lg font-mono-code font-bold text-[#B45309]">{flaggedCount}</div>
              <div className="text-[11px] text-[#6B7280]">Flagged</div>
            </div>
          </div>
        ) : (
          customSummary && (
            <div className="mt-4 rounded-[4px] bg-[#F9FAFB] border border-[#E5E7EB] p-3 text-sm text-[#374151]">
              {customSummary}
            </div>
          )
        )}

        {unanswered > 0 && (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-[4px] px-3 py-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {unanswered} question{unanswered > 1 ? 's' : ''} left blank.
            </span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-[4px] border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
          >
            Return to Exam
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-[4px] bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs font-semibold cursor-pointer"
          >
            Submit & Grade Exam
          </button>
        </div>
      </div>
    </div>
  )
}
