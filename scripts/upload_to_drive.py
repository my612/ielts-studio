"""
Uploads a local IELTS Studio book bundle (public/content/<book-id>/) to
Google Drive under `IELTS Studio/<book-id>/` using the `gdrive` CLI.
Resumable: skips files that already exist in the target Drive folder.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import subprocess
from pathlib import Path


def run_gdrive(args: list[str]) -> str:
    res = subprocess.run(["gdrive", *args], capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"gdrive {' '.join(args)} failed:\n{res.stderr or res.stdout}")
    return res.stdout.strip()


def find_or_create_folder(name: str, parent_id: str | None = None) -> str:
    def _find() -> str | None:
        if parent_id:
            raw = run_gdrive(["readonly", "ls", parent_id, "--json"])
            items = json.loads(raw or "[]")
            for item in items:
                if item.get("name") == name and item.get("mimeType") == "application/vnd.google-apps.folder":
                    return item["id"]
            return None
        raw = run_gdrive(["readonly", "search", "--name-exact", name, "--json"])
        items = json.loads(raw or "[]")
        for item in items:
            if item.get("mimeType") == "application/vnd.google-apps.folder":
                return item["id"]
        return None

    found = _find()
    if found:
        return found

    if parent_id:
        run_gdrive(["mutate", "mkdir", name, "--parent", parent_id])
    else:
        run_gdrive(["mutate", "mkdir", name])

    found = _find()
    if not found:
        raise RuntimeError(f"Created folder '{name}' but could not locate its ID.")
    return found


def list_existing_names(folder_id: str) -> dict[str, str]:
    raw = run_gdrive(["readonly", "ls", folder_id, "--json"])
    items = json.loads(raw or "[]")
    return {item["name"]: item["id"] for item in items}


def upload_directory(local_dir: Path, parent_id: str) -> int:
    import time

    existing = list_existing_names(parent_id)
    files = sorted([f for f in local_dir.iterdir() if f.is_file()])
    to_upload = [f for f in files if f.name not in existing]
    if not to_upload:
        print(f"  [SKIP] {local_dir.name}: all {len(files)} files already on Drive")
        return 0

    done = 0
    for path in to_upload:
        for attempt in range(3):
            try:
                run_gdrive(["mutate", "upload", str(path), "--parent", parent_id])
                break
            except RuntimeError:
                if attempt == 2:
                    raise
                time.sleep(1.5)
        done += 1
        if done % 15 == 0 or done == len(to_upload):
            print(f"  [UP] {local_dir.name}: {done}/{len(to_upload)} uploaded", flush=True)
    return done


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload a book bundle to Google Drive / IELTS Studio.")
    parser.add_argument("--book", required=True, help="Book folder under public/content/, e.g. ielts-21")
    args = parser.parse_args()

    local_book = Path("public/content") / args.book
    if not local_book.exists():
        raise SystemExit(f"Local book folder not found: {local_book}")

    root_id = find_or_create_folder("IELTS Studio")
    book_id = find_or_create_folder(args.book, root_id)
    print(f"[DRIVE] Target folder: IELTS Studio/{args.book} (id={book_id})")

    # Upload book.json if not already present
    manifest = local_book / "book.json"
    if manifest.exists():
        existing_root = list_existing_names(book_id)
        if "book.json" in existing_root:
            print("  [SKIP] book.json already on Drive")
        else:
            run_gdrive(["mutate", "upload", str(manifest), "--parent", book_id])
            print("  [UP] book.json uploaded to Drive")

    for sub in ("pages", "audio"):
        sub_path = local_book / sub
        if sub_path.exists():
            sub_id = find_or_create_folder(sub, book_id)
            upload_directory(sub_path, sub_id)

    print(f"[DONE] {args.book} synced to Google Drive!")


if __name__ == "__main__":
    main()
