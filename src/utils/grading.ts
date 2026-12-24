import type {
  AnswerKeyEntry,
  CategoryBreakdown,
  ExamType,
  GradedQuestionResult,
} from '../types/ielts'

/**
 * Normalize an answer for fair IELTS grading:
 * - trims whitespace & collapses internal spaces
 * - lowercases
 * - strips diacritics (e.g. café -> cafe)
 * - strips trailing punctuation
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,;:!?]+$/g, '')
    .replace(/\s+/g, ' ')
}

/**
 * Official IELTS Listening raw score (out of 40) -> Band Score
 */
export function listeningRawToBand(raw: number): number {
  if (raw >= 39) return 9.0
  if (raw >= 37) return 8.5
  if (raw >= 35) return 8.0
  if (raw >= 32) return 7.5
  if (raw >= 30) return 7.0
  if (raw >= 26) return 6.5
  if (raw >= 23) return 6.0
  if (raw >= 18) return 5.5
  if (raw >= 16) return 5.0
  if (raw >= 13) return 4.5
  if (raw >= 10) return 4.0
  if (raw >= 8) return 3.5
  if (raw >= 6) return 3.0
  if (raw >= 4) return 2.5
  return raw > 0 ? 2.0 : 0
}

/**
 * Official IELTS Academic Reading raw score (out of 40) -> Band Score
 */
export function readingRawToBand(raw: number, examType: ExamType = 'academic'): number {
  if (examType === 'general') {
    if (raw >= 40) return 9.0
    if (raw >= 39) return 8.5
    if (raw >= 37) return 8.0
    if (raw >= 36) return 7.5
    if (raw >= 34) return 7.0
    if (raw >= 32) return 6.5
    if (raw >= 30) return 6.0
    if (raw >= 27) return 5.5
    if (raw >= 23) return 5.0
    if (raw >= 19) return 4.5
    if (raw >= 15) return 4.0
    if (raw >= 12) return 3.5
    if (raw >= 9) return 3.0
    if (raw >= 6) return 2.5
    return raw > 0 ? 2.0 : 0
  }

  // Academic Reading
  if (raw >= 39) return 9.0
  if (raw >= 37) return 8.5
  if (raw >= 35) return 8.0
  if (raw >= 33) return 7.5
  if (raw >= 30) return 7.0
  if (raw >= 27) return 6.5
  if (raw >= 23) return 6.0
  if (raw >= 19) return 5.5
  if (raw >= 15) return 5.0
  if (raw >= 13) return 4.5
  if (raw >= 10) return 4.0
  if (raw >= 8) return 3.5
  if (raw >= 6) return 3.0
  if (raw >= 4) return 2.5
  return raw > 0 ? 2.0 : 0
}

/**
 * Grades a full 40-question Listening or Reading submission ONLY after the exam finishes.
 * Properly handles "IN EITHER ORDER" multi-select groups (e.g. Q21&22 = B, D in any order).
 */
export function gradeObjectiveSection(
  answers: Record<number, string>,
  answerKey: AnswerKeyEntry[],
  module: 'listening' | 'reading',
  examType: ExamType = 'academic',
): {
  rawScore: number
  totalQuestions: number
  bandScore: number
  gradedItems: GradedQuestionResult[]
  categoryBreakdown: CategoryBreakdown[]
} {
  // Track consumed pool answers for IN EITHER ORDER groups so duplicates don't double-score
  const groupConsumed = new Map<string, Set<string>>()

  const gradedItems: GradedQuestionResult[] = answerKey.map((entry) => {
    const rawUser = answers[entry.questionNumber] ?? ''
    const normUser = normalizeAnswer(rawUser)

    let isCorrect = false

    if (entry.eitherOrderGroupId && entry.eitherOrderPool) {
      const normalizedPool = entry.eitherOrderPool.map(normalizeAnswer)
      const consumed = groupConsumed.get(entry.eitherOrderGroupId) ?? new Set<string>()
      if (normUser && normalizedPool.includes(normUser) && !consumed.has(normUser)) {
        isCorrect = true
        consumed.add(normUser)
        groupConsumed.set(entry.eitherOrderGroupId, consumed)
      }
    } else if (normUser) {
      const acceptedNorm = entry.accepted.map(normalizeAnswer)
      isCorrect = acceptedNorm.includes(normUser)
    }

    return {
      questionNumber: entry.questionNumber,
      userAnswer: rawUser.trim(),
      displayAnswer: entry.displayAnswer,
      isCorrect,
      category: entry.category,
      eitherOrderGroupId: entry.eitherOrderGroupId,
    }
  })

  const rawScore = gradedItems.filter((item) => item.isCorrect).length
  const totalQuestions = answerKey.length
  const bandScore =
    module === 'listening'
      ? listeningRawToBand(rawScore)
      : readingRawToBand(rawScore, examType)

  // Compute category accuracy breakdown
  const catMap = new Map<string, { correct: number; total: number }>()
  for (const item of gradedItems) {
    const curr = catMap.get(item.category) ?? { correct: 0, total: 0 }
    curr.total += 1
    if (item.isCorrect) curr.correct += 1
    catMap.set(item.category, curr)
  }

  const categoryBreakdown: CategoryBreakdown[] = Array.from(catMap.entries()).map(
    ([category, stats]) => ({
      category,
      correct: stats.correct,
      total: stats.total,
      accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }),
  )

  return {
    rawScore,
    totalQuestions,
    bandScore,
    gradedItems,
    categoryBreakdown,
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
