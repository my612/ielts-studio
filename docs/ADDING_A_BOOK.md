# Adding a New Cambridge IELTS Book

IELTS Studio automatically discovers any book placed under `src/data/books/<book-id>/index.ts`. All `raw/`, `public/content/ielts-*/`, and `src/data/books/ielts-*/` folders are gitignored so copyrighted source material stays strictly on your local machine.

## 1. Place Raw Files
Put your scanned PDF and companion audio zip inside:
```
raw/<book-id>/
  cambridge_ielts_<num>_academic_students_book.pdf
  cambridge_ielts_<num>_audio.zip
```

## 2. Extract Media & Pages
Add your book's preset to `scripts/ingest_book.py` and run:
```bash
python scripts/ingest_book.py --book ielts-21 --all-tests
```
This automatically:
- Unzips all `.mp3` tracks (skipping `__MACOSX` metadata) into `public/content/<book-id>/audio/`
- Auto-rotates and converts scanned PDF pages into crisp, fast-loading WebP images in `public/content/<book-id>/pages/`

## 3. Register the Book Metadata
Create `src/data/books/<book-id>/index.ts` exporting a default `IeltsBook` object mapping each test's page ranges, audio tracks, question slot types (1–40), and official answer keys. Restart or refresh `npm run dev` — the new book appears automatically in the Exam Library.
