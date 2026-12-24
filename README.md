# IELTS Studio

A sustainable, local-first **Computer-Delivered IELTS Practice Platform** built with React, TypeScript, Vite, and Tailwind CSS. Designed for serious preparation using your own scanned Cambridge IELTS books and official audio tracks.

## Key Features

- **Real Exam Conditions (Zero Spoilers):** No instant feedback while taking an exam. Grading, official Band Scores, and mistake diagnostics are revealed **only after you finish and submit**.
- **All 4 IELTS Modules:**
  - **Listening:** Split-pane exam viewer + sequential multi-track audio player (handles `.1`/`.2` tracks automatically, speed control, optional strict Exam Lock) + interactive 1–40 answer console.
  - **Reading:** Split-pane zoomable booklet viewer + keyboard-friendly answer sheet (`Enter` advances inputs, quick-click `A–I`, `TRUE/FALSE/NOT GIVEN`, `YES/NO/NOT GIVEN` pills, question flagging).
  - **Writing:** Split-pane Task 1 & Task 2 studio with live word counters (`150+` / `250+` targets), local draft auto-save, 60-minute timer, and one-click AI Examiner grading prompt export.
  - **Speaking:** Official prompt viewer + Part 2 automated **1-minute prep → 2-minute speaking** countdown timer + browser microphone recording and playback.
- **Official Post-Exam Grading & Analytics:**
  - Smart IELTS answer normalization (case-insensitive, diacritics, accepted variants like `10 / ten` or `metal(s)`, and `IN EITHER ORDER` multi-select groups).
  - Official Listening & Reading raw-to-Band conversion.
  - Mistake breakdown by question type (`True / False / Not Given`, `Matching`, `Note Completion`, etc.) persisted locally with JSON backup export/import.
- **Copyright-Safe & Sustainable Architecture:**
  - Local Cambridge PDFs, MP3s, extracted page images (`public/content/ielts-*/`), and book definitions (`src/data/books/ielts-*/`) are strictly `.gitignore`d and never pushed to GitHub.
  - Books are auto-discovered via `import.meta.glob` in `src/data/registry.ts` — drop in any new book and it appears immediately with zero app code changes.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. A built-in open sample test is included out of the box.

## Adding Your Own Scanned Cambridge Books

See [docs/ADDING_A_BOOK.md](docs/ADDING_A_BOOK.md) for the repeatable ingestion workflow using `scripts/ingest_book.py`.
