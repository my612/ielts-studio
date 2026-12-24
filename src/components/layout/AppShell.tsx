import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BarChart2, BookOpen, FolderOpen } from 'lucide-react'
import { ALL_BOOKS } from '../../data/registry'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { pathname } = useLocation()

  const navItems = [
    { to: '/', label: 'Exam Library', icon: BookOpen },
    { to: '/analytics', label: 'Score History', icon: BarChart2 },
  ]

  const localBooks = ALL_BOOKS.filter((b) => !b.isDemo)

  return (
    <div className="min-h-screen flex bg-[#F5F6F8] text-[#111827]">
      {/* Fixed Left Sidebar (Eduva / academic portal style) */}
      <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 flex-col bg-white border-r border-[#E2E8F0]">
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-[#E2E8F0] flex items-center">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center px-2 py-0.5 bg-[#C8102E] text-white font-bold text-xs tracking-wider rounded-[3px]">
              IELTS
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-[#111827]">
              Studio
            </span>
          </Link>
        </div>

        {/* Primary Navigation */}
        <div className="p-3 space-y-1">
          <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Workspace
          </div>
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#111827] text-white'
                    : 'text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            )
          })}
        </div>

        {/* Local Books Index */}
        <div className="px-3 pt-4 pb-3 border-t border-[#F1F5F9] mt-2 flex-1">
          <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Local Books ({localBooks.length})
          </div>
          <div className="space-y-1">
            {localBooks.map((book) => (
              <Link
                key={book.id}
                to="/"
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-[#374151] hover:bg-[#F3F4F6] transition-colors"
              >
                <span className="flex items-center gap-2 truncate">
                  <FolderOpen className="h-3.5 w-3.5 text-[#6B7280] shrink-0" />
                  <span className="truncate">{book.title}</span>
                </span>
                <span className="font-mono-code text-[11px] text-[#6B7280] shrink-0">
                  {book.tests.length}T
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Subtle Footer */}
        <div className="p-4 border-t border-[#E2E8F0] text-[11px] text-[#6B7280] leading-relaxed">
          <div className="font-medium text-[#374151]">Computer-Delivered Mode</div>
          <div>Grading revealed after submission only.</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="md:hidden h-14 px-4 bg-white border-b border-[#E2E8F0] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-[#C8102E] text-white font-bold text-xs tracking-wider rounded-[3px]">
              IELTS
            </span>
            <span className="text-sm font-semibold">Studio</span>
          </Link>
          <div className="flex items-center gap-1">
            {navItems.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-2.5 py-1.5 rounded text-xs font-medium ${
                  pathname === to ? 'bg-[#111827] text-white' : 'text-[#4B5563]'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
          {children}
        </main>
      </div>
    </div>
  )
}
