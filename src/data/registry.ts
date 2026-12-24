import type { IeltsBook, IeltsTest } from '../types/ielts'

interface BookModule {
  default: IeltsBook
}

// Automatically discovers every book placed in src/data/books/<book-id>/index.ts
// Local Cambridge books (src/data/books/ielts-*/) are gitignored while sample-demo is tracked.
const discovered = import.meta.glob<BookModule>('./books/*/index.ts', { eager: true })

export const ALL_BOOKS: IeltsBook[] = Object.values(discovered)
  .map((mod) => mod.default)
  .filter(Boolean)
  .sort((a, b) => {
    // Show real local books before the built-in demo
    if (Boolean(a.isDemo) !== Boolean(b.isDemo)) {
      return a.isDemo ? 1 : -1
    }
    return b.title.localeCompare(a.title)
  })

export function getBookById(bookId: string): IeltsBook | undefined {
  return ALL_BOOKS.find((b) => b.id === bookId)
}

export function getTestById(testId: string): IeltsTest | undefined {
  for (const book of ALL_BOOKS) {
    const found = book.tests.find((t) => t.id === testId)
    if (found) return found
  }
  return undefined
}
