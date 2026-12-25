import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { LibraryPage } from './pages/LibraryPage'
import { ObjectiveExamPage } from './pages/ObjectiveExamPage'
import { ResultsPage } from './pages/ResultsPage'
import { SpeakingExamPage } from './pages/SpeakingExamPage'
import { WritingExamPage } from './pages/WritingExamPage'
import { BooksProvider } from './store/booksContext'

export function App() {
  return (
    <BooksProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/exam/:testId/listening" element={<ObjectiveExamPage module="listening" />} />
          <Route path="/exam/:testId/reading" element={<ObjectiveExamPage module="reading" />} />
          <Route path="/exam/:testId/writing" element={<WritingExamPage />} />
          <Route path="/exam/:testId/speaking" element={<SpeakingExamPage />} />
          <Route path="/results/:attemptId" element={<ResultsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </BooksProvider>
  )
}

export default App
