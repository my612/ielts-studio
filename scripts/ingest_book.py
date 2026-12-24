"""
Automated ingestion pipeline for scanned Cambridge IELTS books.
Extracts properly oriented high-res page images from a scanned PDF and all
Listening MP3 audio tracks from the companion zip archive into:
  public/content/<book-id>/pages/page-XXX.png
  public/content/<book-id>/audio/*.mp3

Usage:
  python scripts/ingest_book.py --book ielts-21 --pages 11-32,118-119
  python scripts/ingest_book.py --book ielts-21 --all-tests
"""

from __future__ import annotations

import argparse
import io
import zipfile
from pathlib import Path
from PIL import Image
from pypdf import PdfReader


BOOK_PRESETS = {
    "ielts-21": {
        "raw_dir": Path("raw/ielts-21"),
        "pdf_name": "cambridge_ielts_21_academic_students_book.pdf",
        "audio_zip": "cambridge_ielts_21_audio.zip",
        "out_dir": Path("public/content/ielts-21"),
        # Test 1..4 exam pages + answer key pages (1-indexed PDF pages)
        "default_ranges": [(11, 32), (33, 54), (55, 75), (76, 97), (118, 125)],
    }
}


def parse_page_ranges(spec: str) -> list[int]:
    pages: list[int] = []
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-", 1)
            pages.extend(range(int(a), int(b) + 1))
        else:
            pages.append(int(part))
    return sorted(set(pages))


def extract_audio(zip_path: Path, audio_out: Path) -> int:
    audio_out.mkdir(parents=True, exist_ok=True)
    count = 0
    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            name = info.filename
            if info.is_dir() or "__MACOSX" in name or Path(name).name.startswith("._"):
                continue
            if not name.lower().endswith(".mp3"):
                continue
            target = audio_out / Path(name).name
            if not target.exists():
                with zf.open(info) as src, open(target, "wb") as dst:
                    dst.write(src.read())
            count += 1
    return count


def extract_pages(pdf_path: Path, pages_out: Path, page_numbers: list[int], max_width: int = 1400) -> int:
    pages_out.mkdir(parents=True, exist_ok=True)
    reader = PdfReader(str(pdf_path))
    total_pdf_pages = len(reader.pages)
    count = 0

    for pnum in page_numbers:
        if pnum < 1 or pnum > total_pdf_pages:
            print(f"[SKIP] Page {pnum} out of bounds (1..{total_pdf_pages})")
            continue
        out_file = pages_out / f"page-{pnum:03d}.webp"
        if out_file.exists():
            count += 1
            continue
        page = reader.pages[pnum - 1]
        if not page.images:
            print(f"[WARN] No embedded image on PDF page {pnum}")
            continue
        best_img = max(page.images, key=lambda im: len(im.data))
        pil_img = Image.open(io.BytesIO(best_img.data))

        # Respect PDF /Rotate or fix sideways scan orientation
        rotation = int(page.get("/Rotate", 0) or 0) % 360
        if rotation:
            pil_img = pil_img.rotate(-rotation, expand=True)
        elif pil_img.width > pil_img.height:
            pil_img = pil_img.rotate(-90, expand=True)

        # Resize gracefully for fast, crisp web rendering
        if pil_img.width > max_width:
            ratio = max_width / pil_img.width
            pil_img = pil_img.resize((max_width, int(pil_img.height * ratio)), Image.Resampling.LANCZOS)

        pil_img.convert("RGB").save(out_file, format="WEBP", quality=86, method=4)
        count += 1
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest a scanned Cambridge IELTS book into IELTS Studio.")
    parser.add_argument("--book", required=True, choices=BOOK_PRESETS.keys())
    parser.add_argument("--pages", help="Comma-separated 1-indexed PDF page ranges, e.g. 11-32,118-119")
    parser.add_argument("--all-tests", action="store_true", help="Extract all 4 tests and answer key pages")
    args = parser.parse_args()

    cfg = BOOK_PRESETS[args.book]
    raw_dir: Path = cfg["raw_dir"]
    out_dir: Path = cfg["out_dir"]

    zip_path = raw_dir / cfg["audio_zip"]
    if zip_path.exists():
        n_audio = extract_audio(zip_path, out_dir / "audio")
        print(f"[OK] Audio ready: {n_audio} MP3 tracks in {out_dir / 'audio'}")

    pdf_path = raw_dir / cfg["pdf_name"]
    if not pdf_path.exists():
        raise SystemExit(f"PDF not found: {pdf_path}")

    if args.pages:
        page_nums = parse_page_ranges(args.pages)
    else:
        page_nums = []
        for a, b in cfg["default_ranges"]:
            page_nums.extend(range(a, b + 1))

    n_pages = extract_pages(pdf_path, out_dir / "pages", page_nums)
    print(f"[OK] Extracted {n_pages} WebP pages to {out_dir / 'pages'}")


if __name__ == "__main__":
    main()
