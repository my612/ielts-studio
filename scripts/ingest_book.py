"""
Automated ingestion pipeline for Cambridge IELTS books.
Renders crisp WebP page images via pypdfium2 (works on scanned, vector, and
passwordless-encrypted PDFs) into public/content/<book-id>/pages/page-XXX.webp.

Usage:
  python scripts/ingest_book.py --book ielts-17 --all-tests
  python scripts/ingest_book.py --book ielts-19 --all-tests
  python scripts/ingest_book.py --book ielts-21 --all-tests
"""

from __future__ import annotations

import argparse
from pathlib import Path
import pypdfium2 as pdfium


BOOK_PRESETS = {
    "ielts-17": {
        "pdf_path": Path("raw/ielts-17/cambridge_ielts_17_academic.pdf"),
        "out_dir": Path("public/content/ielts-17"),
        "default_ranges": [(10, 95), (119, 126)],
    },
    "ielts-19": {
        "pdf_path": Path("raw/ielts-19/cambridge_ielts_19_academic.pdf"),
        "out_dir": Path("public/content/ielts-19"),
        "default_ranges": [(9, 98), (115, 128)],
    },
    "ielts-21": {
        "pdf_path": Path("raw/ielts-21/cambridge_ielts_21_academic_students_book.pdf"),
        "out_dir": Path("public/content/ielts-21"),
        "default_ranges": [(11, 97), (118, 125)],
    },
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


def render_pages(pdf_path: Path, pages_out: Path, page_numbers: list[int], scale: float = 2.0) -> int:
    pages_out.mkdir(parents=True, exist_ok=True)
    pdf = pdfium.PdfDocument(str(pdf_path))
    total = len(pdf)
    count = 0

    for pnum in page_numbers:
        if pnum < 1 or pnum > total:
            continue
        out_file = pages_out / f"page-{pnum:03d}.webp"
        if out_file.exists():
            count += 1
            continue
        page = pdf[pnum - 1]
        bitmap = page.render(scale=scale)
        pil_img = bitmap.to_pil()
        if pil_img.width > 1400:
            ratio = 1400 / pil_img.width
            pil_img = pil_img.resize((1400, int(pil_img.height * ratio)))
        pil_img.convert("RGB").save(out_file, format="WEBP", quality=85, method=4)
        page.close()
        count += 1

    pdf.close()
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest a Cambridge IELTS PDF into WebP pages.")
    parser.add_argument("--book", required=True, choices=BOOK_PRESETS.keys())
    parser.add_argument("--pages", help="Comma-separated 1-indexed PDF page ranges")
    parser.add_argument("--all-tests", action="store_true")
    args = parser.parse_args()

    cfg = BOOK_PRESETS[args.book]
    pdf_path: Path = cfg["pdf_path"]
    if not pdf_path.exists():
        raise SystemExit(f"PDF not found: {pdf_path}")

    if args.pages:
        page_nums = parse_page_ranges(args.pages)
    else:
        page_nums = []
        for a, b in cfg["default_ranges"]:
            page_nums.extend(range(a, b + 1))

    n_pages = render_pages(pdf_path, cfg["out_dir"] / "pages", page_nums)
    print(f"[OK] {args.book}: {n_pages} WebP pages ready in {cfg['out_dir'] / 'pages'}")


if __name__ == "__main__":
    main()
