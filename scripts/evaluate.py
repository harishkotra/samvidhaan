#!/usr/bin/env python3
"""Run the full-context versus retrieval-baseline comparison.

The app must be running, e.g. `npm run dev`. The script asks each question in
both modes through /api/ask, stores the raw responses and writes a Markdown
report with the scoring rubric left for a human.

Usage:
    python3 scripts/evaluate.py --limit 2
    python3 scripts/evaluate.py --modes full      # rerun one arm only
    python3 scripts/evaluate.py --base-url http://localhost:3000
"""

from __future__ import annotations

import argparse
import json
import random
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

QUESTIONS = [
    "Explain Article 21's evolution across all five milestones.",
    "Identify the conflicting judicial opinions on privacy.",
    "Trace how Maneka Gandhi influenced Puttaswamy.",
    "Distinguish the original constitutional text from later judicial interpretation.",
    "Did the reading of personal liberty in 1950 survive the privacy reasoning of 2017? Which document from each era is needed to answer this?",
    "What did privacy mean in 1962, and what changed by 2017?",
]

MODES = ("full", "retrieval")


def ask(base_url: str, question: str, mode: str, timeout: int) -> tuple[dict, float]:
    body = json.dumps({"question": question, "mode": mode}).encode("utf-8")
    request = urllib.request.Request(
        base_url.rstrip("/") + "/api/ask",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    started = time.time()
    with urllib.request.urlopen(request, timeout=timeout) as response:
        payload = json.load(response)
    return payload, time.time() - started


def citation_lines(payload: dict) -> list[str]:
    lines = []
    for citation in payload.get("citations", []):
        title = citation.get("shortTitle") or citation.get("document")
        locator = ""
        if citation.get("paragraph"):
            locator += f", ¶ {citation['paragraph']}"
        if citation.get("page"):
            locator += f", p. {citation['page']}"
        line = f"- {title}{locator} · {citation.get('status')}"
        if citation.get("note"):
            line += f" · {citation['note']}"
        lines.append(line)
    return lines


def answer_lines(payload: dict) -> list[str]:
    answer = payload.get("answer", {})
    lines = [
        f"**Answer.** {answer.get('answer', '')}",
        "",
        f"**Historical context.** {answer.get('historical_context', '')}",
    ]
    for field, label in (
        ("judicial_disagreements", "Judicial disagreements"),
        ("unsettled_questions", "Unsettled"),
    ):
        values = answer.get(field) or []
        if values:
            lines += ["", f"**{label}.**"] + [f"- {value}" for value in values]
    milestones = answer.get("milestones") or []
    if milestones:
        lines += ["", "**Milestones.**"]
        lines += [
            f"- {entry.get('year')} · {entry.get('case')}: {entry.get('relevance')}"
            for entry in milestones
        ]
    connections = answer.get("connections") or []
    if connections:
        lines += ["", "**Connections.**"]
        lines += [
            f"- {entry.get('from')} → {entry.get('to')}: {entry.get('relationship')}"
            for entry in connections
        ]
    citations = citation_lines(payload)
    if citations:
        lines += ["", "**Citations.**"] + citations
    return lines


def build_report(out_dir: Path, base_url: str, questions: list[str]) -> Path:
    report = [
        "# Evaluation run",
        "",
        f"Generated {datetime.now(timezone.utc).isoformat(timespec='seconds')} against {base_url}.",
        "",
        "Scoring follows the rubric in `docs/EVALUATION.md`. Results are not scored automatically.",
        "",
    ]

    for number, question in enumerate(questions, 1):
        report += [f"## {number}. {question}", ""]
        for mode in MODES:
            path = out_dir / f"q{number}-{mode}.json"
            if not path.exists():
                report += [f"### {mode}", "", "Not run.", ""]
                continue
            result = json.loads(path.read_text("utf-8"))
            if result.get("error"):
                report += [f"### {mode}", "", f"Request failed: `{result['error']}`", ""]
                continue
            payload = result["response"]
            served = payload.get("mode")
            seconds = result.get("seconds")
            report += [f"### {mode} (served: {served}, {seconds}s)", ""]
            report += answer_lines(payload)
            report += [""]

        report += [
            "### Scores",
            "",
            "| Arm | Source accuracy | Completeness | Chronology | Attribution |",
            "| --- | --- | --- | --- | --- |",
            "| Full context | | | | |",
            "| Baseline | | | | |",
            "",
        ]

    path = out_dir / "report.md"
    path.write_text("\n".join(report) + "\n", encoding="utf-8")
    return path


def build_blind(out_dir: Path, numbered: list[tuple[int, str]]) -> None:
    """Write a scoring sheet with the arm labels hidden."""
    rng = random.SystemRandom()
    key: dict[str, dict[str, str]] = {}
    lines = [
        "# Blind scoring sheet",
        "",
        "Score each answer with the rubric in `docs/EVALUATION.md`.",
        "Do not open `blind-key.json` until the scores are written down.",
        "",
    ]

    for number, question in numbered:
        entries = []
        for mode in MODES:
            path = out_dir / f"q{number}-{mode}.json"
            if not path.exists():
                continue
            result = json.loads(path.read_text("utf-8"))
            if result.get("error") or not result.get("response"):
                continue
            entries.append((mode, result))
        if len(entries) < 2:
            continue

        rng.shuffle(entries)
        labels = ["A", "B"]
        key[str(number)] = {
            label: mode for label, (mode, _) in zip(labels, entries)
        }
        lines += [
            f"## {number}. {question}",
            "",
            "| Arm | Source accuracy | Completeness | Chronology | Attribution |",
            "| --- | --- | --- | --- | --- |",
            "| A | | | | |",
            "| B | | | | |",
            "",
        ]
        for label, (_, result) in zip(labels, entries):
            payload = result["response"]
            lines += [f"### {label}", ""]
            lines += answer_lines(payload)
            lines += [""]

    (out_dir / "blind.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (out_dir / "blind-key.json").write_text(
        json.dumps(key, indent=2) + "\n", encoding="utf-8"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://localhost:3000")
    parser.add_argument("--out", default="docs/evaluation-results", type=Path)
    parser.add_argument("--limit", type=int, default=0, help="run only the first N questions")
    parser.add_argument("--only", type=int, default=0, help="run a single question by number")
    parser.add_argument("--start", type=int, default=1, help="first question to run")
    parser.add_argument(
        "--modes",
        default="full,retrieval",
        help="comma-separated arms to run: full,retrieval",
    )
    parser.add_argument("--timeout", type=int, default=900)
    parser.add_argument(
        "--blind",
        action="store_true",
        help="write blind.md and blind-key.json for the questions in this run",
    )
    args = parser.parse_args()

    modes = [mode.strip() for mode in args.modes.split(",") if mode.strip()]
    unknown = set(modes) - set(MODES)
    if unknown or not modes:
        parser.error(f"unknown modes: {', '.join(sorted(unknown)) or '(none)'}")

    if args.only:
        if not 1 <= args.only <= len(QUESTIONS):
            parser.error(f"--only must be between 1 and {len(QUESTIONS)}")
        numbered = [(args.only, QUESTIONS[args.only - 1])]
    else:
        start = max(1, args.start)
        selected = QUESTIONS[start - 1 :]
        if args.limit:
            selected = selected[: args.limit]
        numbered = list(enumerate(selected, start))
    args.out.mkdir(parents=True, exist_ok=True)

    for number, question in numbered:
        for mode in modes:
            print(f"[{number}/{len(QUESTIONS)}] {mode}: {question[:70]}…", flush=True)
            path = args.out / f"q{number}-{mode}.json"
            try:
                payload, elapsed = ask(args.base_url, question, mode, args.timeout)
            except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as error:
                print(f"  failed: {error}", flush=True)
                path.write_text(
                    json.dumps({"question": question, "mode": mode, "error": str(error)}, indent=2)
                    + "\n",
                    encoding="utf-8",
                )
                continue

            path.write_text(
                json.dumps(
                    {
                        "question": question,
                        "mode": mode,
                        "seconds": round(elapsed, 1),
                        "response": payload,
                    },
                    indent=2,
                )
                + "\n",
                encoding="utf-8",
            )
            print(
                f"  {payload.get('mode')} in {elapsed:.0f}s · {len(payload.get('citations', []))} citations",
                flush=True,
            )

    report_path = build_report(args.out, args.base_url, QUESTIONS)
    print(f"Wrote {report_path}")
    if args.blind:
        build_blind(args.out, numbered)
        print(f"Wrote {args.out / 'blind.md'} and {args.out / 'blind-key.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
