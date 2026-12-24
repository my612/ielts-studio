import type { ExamAttempt } from '../types/ielts'

const STORAGE_KEY = 'ielts_studio_attempts_v1'

export function loadAttempts(): ExamAttempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveAttempt(attempt: ExamAttempt): ExamAttempt[] {
  const existing = loadAttempts()
  const updated = [attempt, ...existing]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return updated
}

export function getAttemptById(id: string): ExamAttempt | undefined {
  return loadAttempts().find((a) => a.id === id)
}

export function deleteAttempt(id: string): ExamAttempt[] {
  const updated = loadAttempts().filter((a) => a.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return updated
}

export function exportAttemptsJson(): string {
  return JSON.stringify(loadAttempts(), null, 2)
}

export function importAttemptsJson(jsonText: string): ExamAttempt[] {
  const parsed = JSON.parse(jsonText)
  if (!Array.isArray(parsed)) {
    throw new Error('Invalid backup format: expected an array of attempts.')
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed))
  return parsed
}
