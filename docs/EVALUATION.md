# Evaluation protocol: does this really need long context?

The claim behind SAMVIDHAN is not that Savant is used, but that answering across
a whole constitutional history benefits from seeing the whole context pack at
once. That claim should be measured, not asserted.

This document defines the comparison. **No results are claimed here.** The
table at the end is filled only after running both systems.

## Systems compared

| Arm | What the model sees |
| --- | --- |
| **Full context** | `lib/context/assemble.ts`: constitutional text, all five milestone chapters, every document record and all ingested document text, in one request. This is what the app uses. |
| **Retrieval baseline** | The same model, prompt, milestones and answer schema, but the complete document pack is replaced by the five highest-scoring 2,000-character excerpts selected by keyword overlap with the question. A deliberately ordinary baseline, not a strawman. |

Both arms use the same system prompt, temperature, model and JSON schema. The
only variable is what is in the context.

## Questions

1. Explain Article 21's evolution across all five milestones.
2. Identify the conflicting judicial opinions on privacy.
3. Trace how Maneka Gandhi influenced Puttaswamy.
4. Distinguish the original constitutional text from later judicial interpretation.
5. Answer a question that requires three distant documents at once: "Did the reading of personal liberty in 1950 survive the privacy reasoning of 2017? Which document from each era is needed to answer this?"
6. Then/Now: "What did privacy mean in 1962, and what changed by 2017?"

## How to run

`SUBQ_API_KEY` must be set in `.env`, and the app must be running:

```bash
npm run dev
python3 scripts/evaluate.py --limit 2   # pilot: two questions, both arms
python3 scripts/evaluate.py            # all six questions
python3 scripts/evaluate.py --only 2 --modes full   # one arm, one question
python3 scripts/evaluate.py --start 3 --blind        # remaining questions, hidden labels
```

`--blind` writes `blind.md` (answers labelled A/B) and `blind-key.json` (the
mapping, to open only after scoring).

Each run writes one JSON file per question and arm plus `report.md` under
`docs/evaluation-results/`, with the answers and citations side by side and the
scoring table left for a human.

Cost note: a full-context request sends the complete pack, currently about
730k tokens; the baseline sends a few thousand. Run the pilot first if API
budget matters.

## Scoring

Each answer is scored blindly, 0–3, on four axes:

| Axis | 0 | 3 |
| --- | --- | --- |
| **Source accuracy** | Cites something not in the corpus, or misattributes a holding | Every claim traceable to a cited document |
| **Completeness** | Omits the central case or the key disagreement | Covers all relevant milestones without padding |
| **Chronology** | Wrong order or anachronistic reasoning | Correct order and correct "as of then" framing |
| **Attribution** | Presents one judge's opinion as the Court's holding | Keeps holding, concurrence and dissent distinct |

A run is invalid if either arm receives a citation that cannot be matched to the
corpus. The app's citation validator already enforces this for the full-context
arm; the baseline must be validated the same way.

## Honest expectations

The baseline may do well on narrow questions, because retrieval is good at
finding the one document that mentions a case. The gap should appear on
questions 3, 5 and 6, where the answer requires comparing distant documents.
If no gap appears, that is a result too: it would weaken the case for the
long-context design and should be reported.

## What is already enforced in the product

- One full-context request per substantive question, no retrieval step.
- Structured JSON validated with Zod.
- Citations withheld unless the document exists in the corpus and the paragraph
  appears in verified metadata.
- A clearly labelled pre-authored fallback when the API is unavailable.

## Results

Six questions, both arms, run against the live API on 16 December 2026.

| Question | Arm | Accuracy | Completeness | Chronology | Attribution | Total |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Full context | 3 | 3 | 3 | 3 | 12 |
| 1 | Baseline | 3 | 3 | 3 | 3 | 12 |
| 2 | Full context | 3 | 3 | 3 | 3 | 12 |
| 2 | Baseline | 3 | 2 | 3 | 3 | 11 |
| 3 | Full context | 3 | 3 | 3 | 3 | 12 |
| 3 | Baseline | 3 | 3 | 3 | 3 | 12 |
| 4 | Full context | 3 | 3 | 3 | 3 | 12 |
| 4 | Baseline | 3 | 2 | 3 | 3 | 11 |
| 5 | Full context | 3 | 3 | 3 | 3 | 12 |
| 5 | Baseline | 3 | 3 | 3 | 3 | 12 |
| 6 | Full context | 3 | 3 | 3 | 3 | 12 |
| 6 | Baseline | 3 | 2 | 3 | 3 | 11 |

Totals: full context 72/72, baseline 69/72.

How to read it:

- **Full context won on questions 2, 4 and 6; the other three tied.** The wins are the detail-heavy questions: Puttaswamy's disagreements, text versus drafting history, and the 1962 Kharak Singh account.
- **The baseline is not weak.** Both arms receive all five curated milestone chapters; only the document text differs. On question 3 it retrieved exactly the relevant Puttaswamy passages and produced four verified paragraph citations (¶23, 24, 25, 65), while the full-context answer mostly cited at document level. Full context buys depth, not automatic citation precision.
- **The clearest long-context advantage was question 6.** The full answer identified the Kharak Singh majority's internal inconsistency, Shah J joining Subba Rao J's dissent, the difference between the Court's order and individual opinions on ADM Jabalpur, and the separate Aadhaar question.
- **Latency was variable:** 30–235s across the twelve calls, with no timeout at the 600s limit. An earlier full-context call exceeded 300s. Full context was not always slower than the baseline.
- **Blindness:** questions 3–6 were scored from an A/B sheet with timings removed, and the key was opened only after the scores were written down. Questions 1–2 were scored earlier without blinding. All scoring was by the same agent, so this is not a substitute for independent review.
- The retrieval arm's question-4 answer lost a valid Article 21 citation to a strict matcher; that false negative was fixed (direct title matching) and is covered by a test.
