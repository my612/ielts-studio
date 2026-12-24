import type { IeltsBook } from '../../../types/ielts'

/**
 * Built-in open-source demo test so the repository works out-of-the-box
 * even before a user ingests their own scanned Cambridge IELTS books.
 */
const demoBook: IeltsBook = {
  id: 'sample-demo',
  title: 'IELTS Studio Starter Demo',
  examType: 'academic',
  edition: 'Open Sample',
  isDemo: true,
  tests: [
    {
      id: 'demo-test-1',
      bookId: 'sample-demo',
      bookTitle: 'IELTS Studio Starter Demo',
      testNumber: 1,
      examType: 'academic',
      title: 'Diagnostic Sample Test',
      isDemo: true,
      listening: {
        durationMinutes: 30,
        parts: [
          {
            partNumber: 1,
            title: 'Sample Listening Section',
            questionRange: [1, 4],
            audioTracks: [],
            pageImages: [],
            nativePrompt:
              'Demo Listening module. Add your own scanned Cambridge IELTS book via scripts/ingest_book.py to unlock full 40-question audio tests.',
            slots: [
              { number: 1, kind: 'text', category: 'Note Completion', groupLabel: 'Q1–2 · Note Completion', wordLimit: 'ONE WORD' },
              { number: 2, kind: 'text', category: 'Note Completion' },
              { number: 3, kind: 'choice', category: 'Multiple Choice', options: ['A', 'B', 'C'], groupLabel: 'Q3–4 · Multiple Choice' },
              { number: 4, kind: 'choice', category: 'Multiple Choice', options: ['A', 'B', 'C'] },
            ],
          },
        ],
        answerKey: [
          { questionNumber: 1, accepted: ['library'], displayAnswer: 'library', category: 'Note Completion' },
          { questionNumber: 2, accepted: ['15', 'fifteen'], displayAnswer: '15 / fifteen', category: 'Note Completion' },
          { questionNumber: 3, accepted: ['B'], displayAnswer: 'B', category: 'Multiple Choice' },
          { questionNumber: 4, accepted: ['A'], displayAnswer: 'A', category: 'Multiple Choice' },
        ],
      },
      reading: {
        durationMinutes: 60,
        passages: [
          {
            passageNumber: 1,
            title: 'Urban Heat Islands and Green Infrastructure',
            questionRange: [1, 4],
            pageImages: [],
            nativeParagraphs: [
              {
                label: 'A',
                text: 'Modern metropolitan areas consistently record higher ambient temperatures than surrounding rural regions, a phenomenon known as the urban heat island effect. Dark asphalt roads, dense concrete structures, and reduced vegetation absorb solar radiation throughout the day and release it slowly after sunset.',
              },
              {
                label: 'B',
                text: 'City planners have increasingly turned to green infrastructure—such as vegetated roofs, street tree canopies, and permeable pavements—to mitigate extreme summer temperatures. Studies across temperate cities show that expanding urban tree cover by even ten percent can lower afternoon street-level temperatures by up to two degrees Celsius.',
              },
            ],
            slots: [
              { number: 1, kind: 'tfng', category: 'True / False / Not Given', groupLabel: 'Q1–2 · True / False / Not Given' },
              { number: 2, kind: 'tfng', category: 'True / False / Not Given' },
              { number: 3, kind: 'text', category: 'Summary Completion', groupLabel: 'Q3–4 · One Word Only', wordLimit: 'ONE WORD ONLY' },
              { number: 4, kind: 'text', category: 'Summary Completion' },
            ],
          },
        ],
        answerKey: [
          { questionNumber: 1, accepted: ['TRUE'], displayAnswer: 'TRUE', category: 'True / False / Not Given' },
          { questionNumber: 2, accepted: ['FALSE'], displayAnswer: 'FALSE', category: 'True / False / Not Given' },
          { questionNumber: 3, accepted: ['asphalt'], displayAnswer: 'asphalt', category: 'Summary Completion' },
          { questionNumber: 4, accepted: ['vegetation'], displayAnswer: 'vegetation', category: 'Summary Completion' },
        ],
      },
      writing: {
        durationMinutes: 60,
        tasks: [
          {
            taskNumber: 1,
            title: 'Writing Task 1',
            suggestedMinutes: 20,
            minWords: 150,
            instruction: 'You should spend about 20 minutes on this task. Write at least 150 words.',
            promptText:
              'Sample Task 1: Summarise the key trends in renewable electricity generation across four regions between 2005 and 2025, making comparisons where relevant.',
          },
          {
            taskNumber: 2,
            title: 'Writing Task 2',
            suggestedMinutes: 40,
            minWords: 250,
            instruction: 'You should spend about 40 minutes on this task. Write at least 250 words.',
            promptText:
              'Some people argue that public libraries are no longer necessary in the digital age. To what extent do you agree or disagree?',
          },
        ],
      },
      speaking: {
        part1: {
          topic: 'Daily Routines',
          questions: [
            'What does a typical weekday morning look like for you?',
            'Do you prefer studying or working in the morning or at night?',
            'Have your daily habits changed much over the last few years?',
          ],
        },
        part2: {
          topic: 'Describe a skill you learned that has been useful in your daily life.',
          bullets: [
            'what the skill is',
            'how and when you learned it',
            'how often you use it',
            'and explain why it has been useful to you.',
          ],
        },
        part3: {
          themes: [
            {
              title: 'Lifelong Learning',
              questions: [
                'Why do some adults find it harder to learn new skills than children?',
                'Should employers provide paid time for workers to learn new skills?',
              ],
            },
          ],
        },
      },
    },
  ],
}

export default demoBook
