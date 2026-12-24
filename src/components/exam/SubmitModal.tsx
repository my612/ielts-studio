import { AlertCircle, CheckCircle2, Flag } from 'lucide-react'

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 p-6">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Submit {moduleLabel} Exam?</h2>
            <p className="text-sm text-slate-500 mt-1">
              Once submitted, your exam will end and your official Band Score and full answer
              review will be generated.
            </p>
          </div>
        </div>

        {totalCount !== undefined && answeredCount !== undefined ? (
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
              <div className="text-lg font-bold text-slate-900">{answeredCount}</div>
              <div className="text-[11px] font-medium text-slate-500">Answered</div>
            </div>
            <div
              className={`rounded-xl border p-3 text-center ${
                unanswered > 0
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <div className="text-lg font-bold">{unanswered}</div>
              <div className="text-[11px] font-medium">Unanswered</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
              <div className="text-lg font-bold text-amber-600 flex items-center justify-center gap-1">
                <Flag className="h-3.5 w-3.5" />
                {flaggedCount}
              </div>
              <div className="text-[11px] font-medium text-slate-500">Flagged</div>
            </div>
          </div>
        ) : (
          customSummary && (
            <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-700">
              {customSummary}
            </div>
          )
        )}

        {unanswered > 0 && (
          <div className="mt-4 flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              You still have {unanswered} unanswered question{unanswered > 1 ? 's' : ''}. You can go
              back and complete them before submitting.
            </span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Continue Exam
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-slate-900 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
          >
            Submit & Grade Exam
          </button>
        </div>
      </div>
    </div>
  )
}
