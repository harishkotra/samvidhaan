#!/usr/bin/env python3
"""Build a structural paragraph/page index from ingested corpus texts.

This is a locator index, not a semantic check. It records which paragraph
numbers actually appear in a document and on which pages, so the citation
validator can refuse references that do not exist. It cannot prove that a
paragraph says what an answer claims.

Usage:
    python3 scripts/index_citations.py
"""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path

CORPUS = Path("data/corpus")
OUTPUT = CORPUS / "citation-index.json"

# A marker is a line that starts with 1-3 digits, a full stop and text.
PARAGRAPH_MARKER = re.compile(r"(?m)^\s*(\d{1,3})\.\s+\S")

# Only modern, paragraph-numbered judgments get a numeric index. Old reports
# number statutes and pages, not paragraphs, so indexing them would validate
# bogus references.
NUMERIC_PARAGRAPHS = {"puttaswamy-2017"}


def index_document(document_id: str, text: str) -> dict:
    pages = text.split("\f")
    paragraphs: dict[str, list[int]] = {}
    markers = 0

    if document_id in NUMERIC_PARAGRAPHS:
        for page_number, page in enumerate(pages, 1):
            for match in PARAGRAPH_MARKER.finditer(page):
                markers += 1
                key = str(int(match.group(1)))
                pages_for_key = paragraphs.setdefault(key, [])
                if page_number not in pages_for_key:
                    pages_for_key.append(page_number)

    entry: dict = {
        "pages": len(pages),
        "markers": markers,
        "paragraphs": {
            key: value
            for key, value in sorted(paragraphs.items(), key=lambda item: int(item[0]))
        },
    }

    # Article references are structural, so they can be indexed exactly.
    if document_id == "constitution-of-india":
        article_pages = [
            page_number
            for page_number, page in enumerate(pages, 1)
            if re.search(r"\b21\.\s*Protection of life and personal liberty", page)
        ]
        if article_pages:
            entry["paragraphs"]["Article 21"] = article_pages

    return entry


def main() -> int:
    documents: dict[str, dict] = {}
    for path in sorted(CORPUS.glob("*.txt")):
        if path.stem in {
            "constitution-of-india",
            "gopalan-1950",
            "kharak-singh-1962",
            "maneka-gandhi-1978",
            "puttaswamy-2017",
        }:
            documents[path.stem] = index_document(path.stem, path.read_text("utf-8"))

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "note": "Structural locator index only. A listed paragraph exists in the source; it is not a check of meaning.",
        "documents": documents,
    }
    OUTPUT.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    for document_id, entry in documents.items():
        print(
            f"{document_id}: {entry['pages']} pages, "
            f"{len(entry['paragraphs'])} distinct references, {entry['markers']} markers"
        )
    print(f"Wrote {OUTPUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
