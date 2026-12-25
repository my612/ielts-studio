import type { ExamAttempt, IeltsBook } from '../types/ielts'

const DRIVE_API = 'https://www.googleapis.com/drive/v3'
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3'
const ROOT_FOLDER_NAME = 'IELTS Studio'
const PROGRESS_FILE_NAME = 'progress.json'
const SCOPE = 'https://www.googleapis.com/auth/drive'

const CLIENT_ID_STORAGE_KEY = 'ielts_studio_google_client_id'
const SESSION_STORAGE_KEY = 'ielts_studio_google_session_v1'
const BOOKS_CACHE_KEY = 'ielts_studio_drive_books_cache_v1'

let activeAccessToken: string | null = null
let activeRootFolderId: string | null = null
const blobUrlCache = new Map<string, string>()

interface StoredSession {
  token: string
  expiresAt: number
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string
            scope: string
            callback: (response: { access_token?: string; expires_in?: number; error?: string }) => void
          }) => { requestAccessToken: (opts?: { prompt?: string }) => void }
        }
      }
    }
  }
}

export function getSavedClientId(): string {
  const envId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? ''
  return localStorage.getItem(CLIENT_ID_STORAGE_KEY) || envId
}

export function saveClientId(clientId: string): void {
  localStorage.setItem(CLIENT_ID_STORAGE_KEY, clientId.trim())
}

export function getStoredAccessToken(): string | null {
  if (activeAccessToken) return activeAccessToken
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredSession
    if (parsed.token && parsed.expiresAt > Date.now() + 60_000) {
      activeAccessToken = parsed.token
      return parsed.token
    }
    localStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY)
  }
  return null
}

export function getCachedDriveBooks(): IeltsBook[] {
  try {
    const raw = localStorage.getItem(BOOKS_CACHE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as IeltsBook[]) : []
  } catch {
    return []
  }
}

export function saveCachedDriveBooks(books: IeltsBook[]): void {
  try {
    localStorage.setItem(BOOKS_CACHE_KEY, JSON.stringify(books))
  } catch {
    // Ignore storage quota errors
  }
}

export function getAccessToken(): string | null {
  return getStoredAccessToken()
}

export function clearDriveSession(): void {
  activeAccessToken = null
  activeRootFolderId = null
  localStorage.removeItem(SESSION_STORAGE_KEY)
  localStorage.removeItem(BOOKS_CACHE_KEY)
  for (const url of blobUrlCache.values()) {
    URL.revokeObjectURL(url)
  }
  blobUrlCache.clear()
}

function loadGsiScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    )
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Identity Services')), {
        once: true,
      })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'))
    document.head.appendChild(script)
  })
}

export async function requestDriveAccessToken(clientId: string): Promise<string> {
  await loadGsiScript()
  if (!window.google?.accounts?.oauth2) {
    throw new Error('Google Identity Services unavailable.')
  }
  return new Promise((resolve, reject) => {
    const tokenClient = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId.trim(),
      scope: SCOPE,
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          reject(new Error(resp.error || 'Google sign-in was cancelled.'))
          return
        }
        activeAccessToken = resp.access_token
        const expiresInSec = Number(resp.expires_in ?? 3500)
        const session: StoredSession = {
          token: resp.access_token,
          expiresAt: Date.now() + expiresInSec * 1000,
        }
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
        resolve(resp.access_token)
      },
    })
    tokenClient.requestAccessToken({ prompt: '' })
  })
}

async function driveJson<T>(url: string, token: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (res.status === 401) {
    clearDriveSession()
    throw new Error('Google session expired. Click Sign in with Google to reconnect.')
  }
  if (!res.ok) {
    throw new Error(`Google Drive API error (${res.status})`)
  }
  return res.json() as Promise<T>
}

interface DriveFileItem {
  id: string
  name: string
  mimeType: string
}

async function listChildren(folderId: string, token: string): Promise<DriveFileItem[]> {
  const files: DriveFileItem[] = []
  let pageToken = ''
  do {
    const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`)
    const pageParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''
    const data = await driveJson<{ files: DriveFileItem[]; nextPageToken?: string }>(
      `${DRIVE_API}/files?q=${q}&fields=nextPageToken,files(id,name,mimeType)&pageSize=1000${pageParam}`,
      token,
    )
    files.push(...(data.files ?? []))
    pageToken = data.nextPageToken ?? ''
  } while (pageToken)
  return files
}

async function findRootFolderId(token: string): Promise<string> {
  if (activeRootFolderId) return activeRootFolderId
  const q = encodeURIComponent(
    `name = '${ROOT_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
  )
  const data = await driveJson<{ files: DriveFileItem[] }>(
    `${DRIVE_API}/files?q=${q}&fields=files(id,name)&pageSize=10`,
    token,
  )
  const folder = data.files?.[0]
  if (!folder) {
    throw new Error(
      `Folder "${ROOT_FOLDER_NAME}" not found in your Google Drive. Upload your book folders into a folder named "${ROOT_FOLDER_NAME}".`,
    )
  }
  activeRootFolderId = folder.id
  return folder.id
}

function rewriteMediaRef(
  ref: string | undefined,
  pagesMap: Map<string, string>,
  audioMap: Map<string, string>,
): string | undefined {
  if (!ref) return ref
  if (ref.startsWith('gdrive://') || ref.startsWith('http://') || ref.startsWith('https://')) {
    return ref
  }
  const clean = ref.replace(/^\/+/, '')
  const filename = clean.split('/').pop() ?? clean
  if (clean.includes('pages/') || filename.endsWith('.webp') || filename.endsWith('.png')) {
    const id = pagesMap.get(filename)
    return id ? `gdrive://${id}` : ref
  }
  if (clean.includes('audio/') || filename.endsWith('.mp3') || filename.endsWith('.wav')) {
    const id = audioMap.get(filename)
    return id ? `gdrive://${id}` : ref
  }
  return ref
}

function rewriteBookMedia(
  book: IeltsBook,
  pagesMap: Map<string, string>,
  audioMap: Map<string, string>,
): IeltsBook {
  const mapList = (list?: string[]) =>
    (list ?? []).map((item) => rewriteMediaRef(item, pagesMap, audioMap) ?? item)

  return {
    ...book,
    tests: book.tests.map((t) => ({
      ...t,
      answerKeyPages: mapList(t.answerKeyPages),
      listening: {
        ...t.listening,
        parts: t.listening.parts.map((part) => ({
          ...part,
          audioTracks: mapList(part.audioTracks),
          pageImages: mapList(part.pageImages),
        })),
      },
      reading: {
        ...t.reading,
        passages: t.reading.passages.map((pass) => ({
          ...pass,
          pageImages: mapList(pass.pageImages),
        })),
      },
      writing: {
        ...t.writing,
        tasks: [
          {
            ...t.writing.tasks[0],
            pageImage: rewriteMediaRef(t.writing.tasks[0].pageImage, pagesMap, audioMap),
          },
          {
            ...t.writing.tasks[1],
            pageImage: rewriteMediaRef(t.writing.tasks[1].pageImage, pagesMap, audioMap),
          },
        ],
      },
      speaking: {
        ...t.speaking,
        pageImage: rewriteMediaRef(t.speaking.pageImage, pagesMap, audioMap),
      },
    })),
  }
}

export async function discoverDriveBooks(token: string): Promise<IeltsBook[]> {
  const rootId = await findRootFolderId(token)
  const rootItems = await listChildren(rootId, token)
  const bookFolders = rootItems.filter(
    (f) => f.mimeType === 'application/vnd.google-apps.folder',
  )

  const loadedBooks: IeltsBook[] = []

  for (const folder of bookFolders) {
    const children = await listChildren(folder.id, token)
    const manifest = children.find((c) => c.name === 'book.json')
    if (!manifest) continue

    const bookData = await driveJson<IeltsBook>(
      `${DRIVE_API}/files/${manifest.id}?alt=media`,
      token,
    )

    const pagesFolder = children.find(
      (c) => c.name === 'pages' && c.mimeType === 'application/vnd.google-apps.folder',
    )
    const audioFolder = children.find(
      (c) => c.name === 'audio' && c.mimeType === 'application/vnd.google-apps.folder',
    )

    const [pageFiles, audioFiles] = await Promise.all([
      pagesFolder ? listChildren(pagesFolder.id, token) : Promise.resolve([]),
      audioFolder ? listChildren(audioFolder.id, token) : Promise.resolve([]),
    ])

    const pagesMap = new Map(pageFiles.map((f) => [f.name, f.id]))
    const audioMap = new Map(audioFiles.map((f) => [f.name, f.id]))

    loadedBooks.push(rewriteBookMedia(bookData, pagesMap, audioMap))
  }

  return loadedBooks
}

/**
 * Resolves a local path or `gdrive://<fileId>` into a browser-usable URL.
 */
export async function resolveMediaUrl(src: string): Promise<string> {
  if (!src.startsWith('gdrive://')) return src
  const cached = blobUrlCache.get(src)
  if (cached) return cached

  const token = getStoredAccessToken()
  if (!token) {
    throw new Error('Google Drive session expired. Please reconnect.')
  }
  const fileId = src.slice('gdrive://'.length)
  const res = await fetch(`${DRIVE_API}/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (res.status === 401) {
    clearDriveSession()
    throw new Error('Google Drive session expired. Please sign in again.')
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch Drive file (${res.status})`)
  }
  const blob = await res.blob()
  const objectUrl = URL.createObjectURL(blob)
  blobUrlCache.set(src, objectUrl)
  return objectUrl
}

/**
 * Syncs attempt history with `IELTS Studio/progress.json` on Google Drive.
 */
export async function pullDriveProgress(token: string): Promise<ExamAttempt[] | null> {
  const rootId = await findRootFolderId(token)
  const children = await listChildren(rootId, token)
  const existing = children.find((c) => c.name === PROGRESS_FILE_NAME)
  if (!existing) return null
  const data = await driveJson<ExamAttempt[]>(
    `${DRIVE_API}/files/${existing.id}?alt=media`,
    token,
  )
  return Array.isArray(data) ? data : null
}

export async function pushDriveProgress(attempts: ExamAttempt[]): Promise<void> {
  const token = activeAccessToken
  if (!token) return
  try {
    const rootId = await findRootFolderId(token)
    const children = await listChildren(rootId, token)
    const existing = children.find((c) => c.name === PROGRESS_FILE_NAME)
    const body = JSON.stringify(attempts, null, 2)

    if (existing) {
      await fetch(`${DRIVE_UPLOAD_API}/files/${existing.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body,
      })
    } else {
      const boundary = 'ielts_studio_sync_boundary'
      const metadata = JSON.stringify({
        name: PROGRESS_FILE_NAME,
        parents: [rootId],
        mimeType: 'application/json',
      })
      const multipart = [
        `--${boundary}`,
        'Content-Type: application/json; charset=UTF-8',
        '',
        metadata,
        `--${boundary}`,
        'Content-Type: application/json',
        '',
        body,
        `--${boundary}--`,
      ].join('\r\n')

      await fetch(`${DRIVE_UPLOAD_API}/files?uploadType=multipart`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipart,
      })
    }
  } catch {
    // Non-fatal background sync failure; localStorage still holds the source of truth
  }
}
