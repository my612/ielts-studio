import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ALL_BOOKS } from '../data/registry'
import {
  clearDriveSession,
  discoverDriveBooks,
  getAccessToken,
  getCachedDriveBooks,
  getSavedClientId,
  getStoredAccessToken,
  pullDriveProgress,
  pushDriveProgress,
  requestDriveAccessToken,
  saveCachedDriveBooks,
  saveClientId,
} from '../services/googleDrive'
import { importAttemptsJson, loadAttempts } from './attempts'
import type { ExamAttempt, IeltsBook, IeltsTest } from '../types/ielts'

type DriveStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

interface BooksContextValue {
  books: IeltsBook[]
  getTestById: (testId: string) => IeltsTest | undefined
  driveStatus: DriveStatus
  driveError: string | null
  driveBookCount: number
  clientId: string
  connectDrive: (customClientId?: string) => Promise<void>
  refreshDrive: () => Promise<void>
  disconnectDrive: () => void
  syncAttemptsToDrive: (attempts: ExamAttempt[]) => void
}

const BooksContext = createContext<BooksContextValue | null>(null)

export function BooksProvider({ children }: { children: ReactNode }) {
  const initialToken = getStoredAccessToken()
  const [driveBooks, setDriveBooks] = useState<IeltsBook[]>(() =>
    initialToken ? getCachedDriveBooks() : [],
  )
  const [driveStatus, setDriveStatus] = useState<DriveStatus>(() =>
    initialToken ? 'connected' : 'disconnected',
  )
  const [driveError, setDriveError] = useState<string | null>(null)
  const [clientId, setClientId] = useState<string>(() => getSavedClientId())

  const loadFromDrive = useCallback(async (token: string) => {
    const discovered = await discoverDriveBooks(token)
    setDriveBooks(discovered)
    saveCachedDriveBooks(discovered)

    // Merge remote progress.json with local attempts
    const remoteAttempts = await pullDriveProgress(token)
    if (remoteAttempts && remoteAttempts.length > 0) {
      const local = loadAttempts()
      const byId = new Map<string, ExamAttempt>()
      for (const a of [...local, ...remoteAttempts]) {
        byId.set(a.id, a)
      }
      const merged = Array.from(byId.values()).sort((a, b) =>
        b.result.submittedAt.localeCompare(a.result.submittedAt),
      )
      importAttemptsJson(JSON.stringify(merged))
    }
  }, [])

  // Auto-restore Google Drive session on page refresh without prompting again
  useEffect(() => {
    const token = getStoredAccessToken()
    if (!token) return
    void loadFromDrive(token).catch(() => {
      setDriveBooks([])
      setDriveStatus('disconnected')
    })
  }, [loadFromDrive])

  const connectDrive = useCallback(
    async (customClientId?: string) => {
      const idToUse = (customClientId ?? clientId).trim()
      if (!idToUse) {
        setDriveError('Please enter your Google OAuth Web Client ID first.')
        setDriveStatus('error')
        return
      }
      saveClientId(idToUse)
      setClientId(idToUse)
      setDriveStatus('connecting')
      setDriveError(null)
      try {
        const token = await requestDriveAccessToken(idToUse)
        await loadFromDrive(token)
        setDriveStatus('connected')
      } catch (err) {
        setDriveError(err instanceof Error ? err.message : 'Could not connect to Google Drive.')
        setDriveStatus('error')
      }
    },
    [clientId, loadFromDrive],
  )

  const refreshDrive = useCallback(async () => {
    const token = getAccessToken()
    if (!token) {
      await connectDrive()
      return
    }
    setDriveStatus('connecting')
    setDriveError(null)
    try {
      await loadFromDrive(token)
      setDriveStatus('connected')
    } catch (err) {
      setDriveError(err instanceof Error ? err.message : 'Refresh failed.')
      setDriveStatus('error')
    }
  }, [connectDrive, loadFromDrive])

  const disconnectDrive = useCallback(() => {
    clearDriveSession()
    setDriveBooks([])
    setDriveStatus('disconnected')
    setDriveError(null)
  }, [])

  const syncAttemptsToDrive = useCallback((attempts: ExamAttempt[]) => {
    void pushDriveProgress(attempts)
  }, [])

  const books = useMemo(() => {
    const byId = new Map<string, IeltsBook>()
    // Local books first, then Drive books (skip duplicate IDs if already local)
    for (const b of ALL_BOOKS) byId.set(b.id, b)
    for (const b of driveBooks) {
      if (!byId.has(b.id)) byId.set(b.id, b)
    }
    return Array.from(byId.values()).sort((a, b) => {
      if (Boolean(a.isDemo) !== Boolean(b.isDemo)) return a.isDemo ? 1 : -1
      return b.title.localeCompare(a.title)
    })
  }, [driveBooks])

  const getTestById = useCallback(
    (testId: string) => {
      for (const book of books) {
        const found = book.tests.find((t) => t.id === testId)
        if (found) return found
      }
      return undefined
    },
    [books],
  )

  return (
    <BooksContext.Provider
      value={{
        books,
        getTestById,
        driveStatus,
        driveError,
        driveBookCount: driveBooks.length,
        clientId,
        connectDrive,
        refreshDrive,
        disconnectDrive,
        syncAttemptsToDrive,
      }}
    >
      {children}
    </BooksContext.Provider>
  )
}

export function useBooks(): BooksContextValue {
  const ctx = useContext(BooksContext)
  if (!ctx) throw new Error('useBooks must be used inside BooksProvider')
  return ctx
}
