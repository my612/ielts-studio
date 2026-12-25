import { useState } from 'react'
import { Check, Cloud, CloudOff, Copy, RefreshCw, X } from 'lucide-react'
import { useBooks } from '../../store/booksContext'

interface DriveConnectModalProps {
  isOpen: boolean
  onClose: () => void
}

export function DriveConnectModal({ isOpen, onClose }: DriveConnectModalProps) {
  const {
    clientId,
    driveStatus,
    driveError,
    driveBookCount,
    connectDrive,
    refreshDrive,
    disconnectDrive,
  } = useBooks()

  const [inputClientId, setInputClientId] = useState(clientId)
  const [copiedOrigin, setCopiedOrigin] = useState(false)

  if (!isOpen) return null

  const currentOrigin = window.location.origin

  const copyOrigin = () => {
    navigator.clipboard.writeText(currentOrigin)
    setCopiedOrigin(true)
    setTimeout(() => setCopiedOrigin(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-md bg-white text-[#111827] shadow-xl border border-[#D1D5DB] overflow-hidden">
        <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-[#C8102E]" />
            <h2 className="text-sm font-bold">Google Drive Book Library</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[3px] text-[#6B7280] hover:bg-[#E5E7EB] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-[#4B5563] leading-relaxed">
            Connect your private Google Drive to load all Cambridge books from your{' '}
            <code className="font-mono-code bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px]">
              IELTS Studio
            </code>{' '}
            folder and sync your score history across devices. Your files stay private in your
            Drive.
          </p>

          {driveStatus === 'connected' ? (
            <div className="rounded-[4px] bg-[#F0FDF4] border border-[#BBF7D0] p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#15803D]">Connected to Google Drive</div>
                <div className="text-[11px] font-mono-code text-[#166534] mt-0.5">
                  {driveBookCount} cloud book{driveBookCount === 1 ? '' : 's'} loaded
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void refreshDrive()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] border border-[#BBF7D0] bg-white text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync
                </button>
                <button
                  type="button"
                  onClick={disconnectDrive}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] border border-[#D1D5DB] bg-white text-xs font-semibold text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <CloudOff className="h-3.5 w-3.5" />
                  Disconnect
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#374151] mb-1">
                  Google OAuth Web Client ID
                </label>
                <input
                  type="text"
                  value={inputClientId}
                  onChange={(e) => setInputClientId(e.target.value)}
                  placeholder="1234567890-abcdefg.apps.googleusercontent.com"
                  className="w-full text-xs font-mono-code px-3 py-2 rounded-[4px] border border-[#9CA3AF] focus:border-[#111827] outline-none"
                />
              </div>

              {driveError && (
                <div className="rounded-[4px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-xs text-[#B91C1C]">
                  {driveError}
                </div>
              )}

              <button
                type="button"
                disabled={driveStatus === 'connecting'}
                onClick={() => void connectDrive(inputClientId)}
                className="w-full py-2 rounded-[4px] bg-[#111827] hover:bg-[#C8102E] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {driveStatus === 'connecting'
                  ? 'Connecting & Loading Books...'
                  : 'Sign in with Google & Load Books'}
              </button>
            </div>
          )}

          {/* Compact 3-step setup reference */}
          <div className="pt-3 border-t border-[#E5E7EB] space-y-2 text-[11px] text-[#4B5563]">
            <div className="font-semibold text-[#111827]">One-time Client ID setup (free, ~2 min):</div>
            <ol className="list-decimal pl-4 space-y-1">
              <li>
                Open <strong>Google Cloud Console</strong> → enable <strong>Google Drive API</strong>.
              </li>
              <li>
                Create an <strong>OAuth 2.0 Web Client ID</strong> and add this Authorized
                JavaScript Origin:
              </li>
            </ol>
            <div className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[4px] px-2.5 py-1.5">
              <code className="font-mono-code text-[11px] text-[#111827] truncate">
                {currentOrigin}
              </code>
              <button
                type="button"
                onClick={copyOrigin}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#374151] hover:text-[#111827] cursor-pointer shrink-0"
              >
                {copiedOrigin ? <Check className="h-3 w-3 text-[#15803D]" /> : <Copy className="h-3 w-3" />}
                {copiedOrigin ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
