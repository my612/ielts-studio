export type ExamModule = 'listening' | 'reading' | 'writing' | 'speaking'

export type ExamType = 'academic' | 'general'

export type SlotKind = 'text' | 'choice' | 'tfng' | 'ynng'

export interface QuestionSlot {
  number: number
  kind: SlotKind
  category: string
  /** Options for 'choice' slots (e.g. ['A','B','C'] or ['A'..'H']) */
  options?: string[]
  /** Short group label shown above the first question in a group */
  groupLabel?: string
  /** Optional word limit badge, e.g. 'ONE WORD ONLY' */
  wordLimit?: string
}

export interface ListeningPart {
  partNumber: 1 | 2 | 3 | 4
  title: string
  questionRange: [number, number]
  /** Sequential audio tracks for this part */
  audioTracks: string[]
  /** Scanned exam page images (WebP/PNG) for this part */
  pageImages: string[]
  /** Optional native text blocks (used by built-in demo test) */
  nativePrompt?: string
  slots: QuestionSlot[]
}

export interface ReadingPassage {
  passageNumber: 1 | 2 | 3
  title: string
  questionRange: [number, number]
  /** Scanned exam page images (WebP/PNG) for this passage + its questions */
  pageImages: string[]
  /** Optional native text paragraphs (used by built-in demo test) */
  nativeParagraphs?: Array<{ label?: string; text: string }>
  slots: QuestionSlot[]
}

export interface WritingTask {
  taskNumber: 1 | 2
  title: string
  suggestedMinutes: number
  minWords: number
  instruction: string
  /** Scanned task page image (includes chart/diagram & official prompt) */
  pageImage?: string
  /** Optional text prompt (used by built-in demo test or alongside image) */
  promptText?: string
}

export interface SpeakingSection {
  pageImage?: string
  part1: {
    topic: string
    questions: string[]
  }
  part2: {
    topic: string
    bullets: string[]
  }
  part3: {
    themes: Array<{ title: string; questions: string[] }>
  }
}

export interface AnswerKeyEntry {
  questionNumber: number
  accepted: string[]
  displayAnswer: string
  category: string
  /** If set, all questionNumbers in this group share an unordered set of required answers */
  eitherOrderGroupId?: string
  eitherOrderPool?: string[]
}

export interface IeltsTest {
  id: string
  bookId: string
  bookTitle: string
  testNumber: number
  examType: ExamType
  title: string
  isDemo?: boolean
  answerKeyPages?: string[]
  listening: {
    durationMinutes: number
    parts: ListeningPart[]
    answerKey: AnswerKeyEntry[]
  }
  reading: {
    durationMinutes: number
    passages: ReadingPassage[]
    answerKey: AnswerKeyEntry[]
  }
  writing: {
    durationMinutes: number
    tasks: [WritingTask, WritingTask]
  }
  speaking: SpeakingSection
}

export interface IeltsBook {
  id: string
  title: string
  examType: ExamType
  edition: string
  isDemo?: boolean
  tests: IeltsTest[]
}

export interface GradedQuestionResult {
  questionNumber: number
  userAnswer: string
  displayAnswer: string
  isCorrect: boolean
  category: string
  eitherOrderGroupId?: string
}

export interface CategoryBreakdown {
  category: string
  correct: number
  total: number
  accuracy: number
}

export interface SectionResult {
  module: ExamModule
  submittedAt: string
  durationSeconds: number
  rawScore?: number
  totalQuestions?: number
  bandScore?: number
  answers?: Record<number, string>
  gradedItems?: GradedQuestionResult[]
  categoryBreakdown?: CategoryBreakdown[]
  essays?: {
    task1: string
    task2: string
    task1Words: number
    task2Words: number
  }
  speakingNotes?: {
    completedParts: number[]
    selfChecklist: Record<string, boolean>
  }
}

export interface ExamAttempt {
  id: string
  testId: string
  bookTitle: string
  testTitle: string
  module: ExamModule
  result: SectionResult
}
