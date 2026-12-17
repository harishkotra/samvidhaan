#!/usr/bin/env python3
"""Ingest source documents into the SAMVIDHAN corpus.

Usage:
    python3 scripts/ingest.py --input data/corpus/raw --out data/corpus

For each PDF (or .txt) it writes <document-id>.txt and records provenance in
manifest.json: original filename, sha256, page count, character count and any
sidecar metadata. Page boundaries from pdftotext are preserved as form feeds.

A sidecar file next to the source, <filename>.meta.json, may contain:
    { "documentId": "maneka-gandhi-1978", "title": "...", "institution": "...",
      "sourceUrl": "...", "dateLabel": "1978", "category": "judgment" }

Nothing is inferred about a document's contents. If text cannot be extracted,
the script fails loudly instead of writing an empty file.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "document"


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def pdf_pages(path: Path) -> int | None:
    if shutil.which("pdfinfo"):
        try:
            output = subprocess.run(
                ["pdfinfo", str(path)], capture_output=True, text=True, check=True
            ).stdout
            match = re.search(r"^Pages:\s+(\d+)", output, re.MULTILINE)
            if match:
                return int(match.group(1))
        except (subprocess.CalledProcessError, OSError):
            pass

    try:
        from pypdf import PdfReader  # type: ignore

        return len(PdfReader(str(path)).pages)
    except Exception:
        return None


def extract_pdf(path: Path) -> str:
    if shutil.which("pdftotext"):
        result = subprocess.run(
            ["pdftotext", "-layout", str(path), "-"],
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            raise RuntimeError(result.stderr.strip() or "pdftotext failed")
        return result.stdout

    try:
        from pypdf import PdfReader  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "No PDF extractor found. Install poppler (pdftotext) or `pip install pypdf`."
        ) from exc

    reader = PdfReader(str(path))
    pages = []
    for page in reader.pages:
        pages.append(page.extract_text() or "")
    return "\f".join(pages)


def read_meta(source: Path) -> dict:
    sidecar = source.with_suffix(source.suffix + ".meta.json")
    if sidecar.exists():
        return json.loads(sidecar.read_text(encoding="utf-8"))
    return {}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", default="data/corpus/raw", type=Path)
    parser.add_argument("--out", default="data/corpus", type=Path)
    args = parser.parse_args()

    if not args.input.exists():
        print(f"No input directory: {args.input}", file=sys.stderr)
        return 1

    args.out.mkdir(parents=True, exist_ok=True)
    manifest_path = args.out / "manifest.json"
    manifest = {"documents": []}
    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    by_id = {entry["documentId"]: entry for entry in manifest.get("documents", [])}
    sources = sorted(
        p
        for p in args.input.iterdir()
        if p.is_file() and p.suffix.lower() in {".pdf", ".txt"} and not p.name.startswith(".")
    )

    if not sources:
        print(f"Nothing to ingest in {args.input}", file=sys.stderr)
        return 1

    for source in sources:
        meta = read_meta(source)
        document_id = meta.get("documentId") or slugify(source.stem)

        if source.suffix.lower() == ".pdf":
            text = extract_pdf(source)
            pages = pdf_pages(source)
        else:
            text = source.read_text(encoding="utf-8", errors="replace")
            pages = None

        if not text.strip():
            print(f"Refusing to write an empty extraction for {source.name}", file=sys.stderr)
            return 1

        destination = args.out / f"{document_id}.txt"
        destination.write_text(text, encoding="utf-8")

        by_id[document_id] = {
            "documentId": document_id,
            "originalFilename": source.name,
            "sha256": sha256(source),
            "characters": len(text),
            "pages": pages,
            "ingestedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "textPath": str(destination.relative_to(args.out.parent)),
            "title": meta.get("title"),
            "institution": meta.get("institution"),
            "sourceUrl": meta.get("sourceUrl"),
            "dateLabel": meta.get("dateLabel"),
            "category": meta.get("category"),
        }
        print(f"Ingested {source.name} -> {destination} ({len(text):,} chars)")

    manifest["documents"] = sorted(by_id.values(), key=lambda entry: entry["documentId"])
    manifest["generatedAt"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Manifest: {manifest_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
