# SAMVIDHAN

**The Constitution Time Machine** · One Constitution. Decades of interpretation. One connected story.

An interactive historical exhibit of the Indian Constitution, built around **Article 21** (protection of life and personal liberty). It lets a reader travel through the Article's judicial history, open the landmark judgments, and ask questions that span the entire curated corpus.

Built for the **SubQ Savant Contextmaxxing Competition** to demonstrate long-context reasoning with SubQ Savant 1.4 and its 4M-token window.

A historical exhibit, not legal advice.

<img width="1457" height="1002" alt="FireShot Capture 003 - Article 21 · Protection of life and personal liberty · SAMVIDHAN - localhost" src="https://github.com/user-attachments/assets/1bf6d35d-3234-4a70-88a0-619b3e3ae45e" />
<img width="1457" height="1002" alt="FireShot Capture 004 - SAMVIDHAN — The Constitution Time Machine - localhost" src="https://github.com/user-attachments/assets/4eed25af-6e2c-4a95-99c7-ba385dea6e65" />
<img width="1457" height="1002" alt="FireShot Capture 005 - SAMVIDHAN — The Constitution Time Machine - localhost" src="https://github.com/user-attachments/assets/52a6d4ac-f99f-485f-9fd1-539e5d4c2136" />


---

## Why this exists

Article 21 is one sentence:

> "No person shall be deprived of his life or personal liberty except according to procedure established by law."

The sentence has not changed since 1950. Its meaning has changed repeatedly: from A.K. Gopalan's narrow, compartmental reading, through Kharak Singh's rejection of privacy and Maneka Gandhi's fair-procedure revolution, to Puttaswamy's recognition of privacy as a fundamental right. Most tools show either the text or a search box. This one tries to show the *movement*.

The design constraint was deliberate: **one Article, done well**, with an architecture that can accept more Articles later. The MVP is not an encyclopedia.

---

## What you can do

Three experiences, no account required:

1. **Explore** a vertical timeline with a year scrubber, five milestones and expandable significance notes.
2. **Travel** into a chapter: the dispute, the questions, the holdings, the individual opinions, what changed, later treatment and primary sources.
3. **Ask** across the whole history. Answers are structured, cite the corpus, and highlight the milestones they touch on the timeline.
4. **Map** an answer as a constellation: milestones are nodes, the model's connections are edges, and selecting a node opens its chapter.
5. **Compare** two moments with the Then/Now panel.

Other Fundamental Rights appear as clearly marked upcoming experiences rather than dead links.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript 7 |
| Styling | Tailwind CSS 4, custom editorial design system |
| Motion | Framer Motion |
| Validation | Zod |
| Voice input | Desert Ant Labs Voz (WebAssembly, on-device) |
| Model | SubQ Savant 1.4 (`subq-savant-1.4`) |
| Ingestion | Python 3 (`pypdf` or `pdftotext`) |
| Lint | oxlint |
| Tests | Node's built-in test runner |
| Browser audit | Playwright + axe-core |

No database, auth, payments or user accounts. The corpus and editorial content are typed data modules; that is enough for this MVP and keeps the deployment boring.

---

## Architecture

```mermaid
flowchart TD
    U[Reader] --> P["Next.js App Router"]
    P --> L[Landing]
    P --> J["Article 21 journey"]
    P --> C[Chapter pages]
    P --> D[Document and source records]
    P --> S[Sources and About]

    J --> A[Ask panel]
    J --> T[Timeline]
    J --> N[Then / Now]
    V[Voz voice input] -->|transcript| A
    A -->|structured answer| MAP[Answer map]
    MAP --> T

    A -->|"POST /api/ask"| R[Route handler]
    R --> X[Context assembler]
    X --> CP[(Curated context pack)]
    R --> SC[Savant client]
    SC -->|"one request"| M[SubQ Savant 1.4]
    M -->|"structured JSON"| R
    R --> V[Citation validator]
    V -->|"verified / document-only / dropped"| A

    A -->|"highlights"| T
```

### One question, end to end

```mermaid
sequenceDiagram
    participant U as Reader
    participant UI as Ask panel
    participant API as /api/ask
    participant C as Context assembler
    participant S as Savant
    participant V as Citation validator

    U->>UI: question (optionally a follow-up)
    UI->>API: question + selected milestone + history
    API->>C: assemble the full Article 21 pack
    C-->>API: ~2.9M characters
    API->>S: one chat completion, JSON mode
    S-->>API: answer + context + milestones + connections + citations
    API->>V: validate every citation
    V-->>API: kept, downgraded or dropped
    API-->>UI: AskResponse
    UI-->>U: structured answer + timeline highlights
```

The important architectural choice is that there is **no retrieval step** in the normal path. The whole curated pack goes into one request. A retrieval mode exists only for the evaluation.

### The answer map

When an answer arrives, the journey also renders a constellation above the timeline. Milestones become nodes, the model's `connections` become directed edges, and the centre is Article 21. Selecting a node reveals its relevance note and links into the chapter. The map is a pure projection of the structured answer, not a separate model call.

---

## The context pack

| Document | Source | Pages | In the full pack |
| --- | --- | --- | --- |
| Constitution of India (2026 edition) | Government of India, Legislative Department | 402 | Yes |
| A.K. Gopalan v. State of Madras | Supreme Court Reports, 1950 | 247 | Yes (OCR text) |
| Kharak Singh v. State of Uttar Pradesh | Supreme Court of India | — | Metadata only |
| Maneka Gandhi v. Union of India | Supreme Court of India | 154 | Yes |
| K.S. Puttaswamy v. Union of India (privacy) | Supreme Court of India | 547 | Yes |
| Constituent Assembly debates | Parliament Digital Library | — | Metadata only |
| Subsequent applications | Curated | — | Open chapter |

That is roughly **2.9M characters, or ~730k tokens**, leaving most of the 4M window for the judgment corpus to grow.

Every document record keeps its institution, date, source URL, licence note and verification status. The ingestion manifest keeps the original filename, SHA-256, page count and character count.

---

## Savant integration

The key is server-side only. `lib/savant/client.ts` builds one OpenAI-compatible request:

```ts
const payload = {
  model, // subq-savant-1.4
  messages: [
    { role: "system", content: SAVANT_SYSTEM_PROMPT },
    { role: "user", content: context },
  ],
  temperature: 1,
  max_tokens: 16000,
};
```

Two values are not arbitrary. Savant rejects any `temperature` other than `1`, and the token budget has to leave room for reasoning *and* the JSON answer; a smaller budget produced empty responses on large contexts.

`lib/context/assemble.ts` builds the user message from the Article text, all milestone chapters, every document record, ingested text and locator metadata, then appends the question and the answer rules. `app/api/ask/route.ts` validates the response with Zod before anything is rendered:

```ts
const context = await assembleContext({ question, milestoneSlug, mode, history });
const raw = await callSavant(context.text);
const parsed = savantAnswerSchema.safeParse(JSON.parse(extractJson(raw)));
const citations = validateCitations(
  parsed.data.citations,
  documents,
  citationIndex.documents,
);
```

If the key is absent or Savant fails, the route returns a clearly labelled pre-authored archival answer instead of pretending a model answered. The historical chapters keep working without the API.

## Voice input with Voz

The Ask panel accepts dictated questions through [Desert Ant Labs' Voz](https://desertant.com/models/voz/), which runs on the device in a Web Worker. The model is lazy-loaded on first use, and only the final transcript reaches Savant.

```ts
const { Voz } = await import("@desert-ant-labs/voz");
const voz = await Voz.load({ assetsUrl: "/ant-web/", onProgress });
const result = await voz.transcribe(recordedBlob, { onProgress });
setQuestion((current) => `${current} ${result.text}`.trim());
```

- The Ant Kernels ship inside `node_modules`, so `app/ant-web/[...path]/route.ts` streams them instead of committing 327 MB to the repository.
- The speech model downloads from Hugging Face on first use and is cached by the browser. The panel warns before that first download.
- Audio never leaves the browser. Answers are not spoken back; voice is input only.
- Supported in Chrome/Edge 91+, Firefox 114+ and Safari 16.4+ (WebAssembly SIMD and module workers).
- Without cross-origin isolation the kernels run single-threaded, which is fine for a question-length clip.

---

## Citation integrity

The app never renders a paragraph or page number it cannot locate in the source. `scripts/index_citations.py` builds a structural locator index from the ingested text: which paragraph numbers actually occur, and on which pages. The validator then decides:

```ts
const paragraphKey = canonicalParagraph(paragraph, document);
const indexedPages = paragraphKey
  ? citationIndex[document.id]?.paragraphs[paragraphKey]
  : undefined;
const verified = staticallyVerified || Boolean(indexedPages?.length);

if (!verified) {
  notes.push("Paragraph reference withheld: not verified against the source.");
  paragraph = undefined;
}
```

A page survives only when it is one of the indexed pages for that paragraph. Old reports that do not number paragraphs (Maneka, Gopalan) stay at document level. Unmatched documents are dropped entirely.

This is a locator check, not a semantic one: it proves a reference exists, not that the paragraph says what the answer claims. The UI states that distinction.

---

## Document ingestion

```bash
# put PDFs (plus optional <file>.meta.json sidecars) in data/corpus/raw/
python3 scripts/ingest.py --input data/corpus/raw --out data/corpus
npm run index-citations
```

The pipeline preserves page boundaries as form feeds, refuses to write an empty extraction, and records provenance in `data/corpus/manifest.json`. Nothing is filled in from memory.

---

## Evaluation: does long context actually help?

`docs/EVALUATION.md` defines a six-question comparison between the full pack and a retrieval baseline (same milestones and prompt, five top-scoring 2,000-character excerpts).

| | Full context | Retrieval baseline |
| --- | --- | --- |
| Total (of 72) | **72** | **69** |
| Questions won | 3 | 0 |
| Questions tied | 3 | 3 |

Full context won on the detail-heavy questions: Puttaswamy's disagreements, text versus drafting history, and the 1962 Kharak Singh account. The baseline was strong on broad narrative questions because both arms receive the curated milestone chapters. Scores were agent-assigned, with questions 3–6 scored blind.

The honest lesson: long context buys depth on cross-document detail. It does not automatically beat good retrieval, and it costs more latency.

---

## Running locally

```bash
npm install
cp .env.example .env      # add SUBQ_API_KEY
npm run dev
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `SUBQ_API_KEY` | — | Server-side only |
| `SUBQ_BASE_URL` | `https://api.subq.ai/v1` | API endpoint |
| `SUBQ_MODEL` | `subq-savant-1.4` | Model |
| `SUBQ_TIMEOUT_MS` | `600000` | Full-context requests are slow |

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build && npm start` | Production |
| `npm run typecheck` | TypeScript |
| `npm run lint` | oxlint |
| `npm test` | Citation-validator tests |
| `npm run ingest` | PDF/text → corpus |
| `npm run index-citations` | Rebuild the locator index |
| `npm run evaluate` | Full-context vs retrieval |
| `npm run audit:browser` | Playwright + axe checks (app must be running) |

---

## Project structure

```text
app/
  api/ask/route.ts              # context → Savant → validation
  ant-web/[...path]/route.ts    # streams Voz's WASM kernels from node_modules
  article/[number]/             # journey
  article/[number]/[slug]/      # chapters
  documents/[id]/               # corpus records + PDF
  sources/  about/  icon.svg
components/
  article/                      # journey, timeline, ask panel, answer, answer map, then/now
  ui/                           # shadcn-style primitives
data/
  article-21.ts                 # editorial milestones
  documents.ts                  # corpus manifest
  archival-answers.ts           # offline fallback
  corpus/                       # ingested text + citation index + manifest
lib/
  savant/{client,schema}.ts
  context/assemble.ts
  citations/validate.ts
  documents/load.ts
  archival.ts
scripts/
  ingest.py  index_citations.py  evaluate.py  browser-audit.mjs
tests/citations.test.ts
docs/                           # evaluation protocol, browser audit
public/sources/                 # original judgment PDFs
```

---

## Fork and contribute

1. Fork the repository and clone your fork.
2. `npm install`
3. `cp .env.example .env` and add your Savant key.
4. Create a branch: `git checkout -b feature/hindi-article-text`.
5. Make the change and run the gates:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

6. Open a pull request describing what changed and which sources support it.

### Ground rules

- Never invent a case, quotation, judge, date, paragraph or page.
- A document enters the corpus through the ingestion pipeline, never by pasting remembered text.
- Update `data/documents.ts` and rerun `npm run index-citations` after adding a document.
- Keep API keys server-side. Nothing under `app/`, `components/` or `public/` may contain one.
- Distinguish a Court holding from an individual opinion.

### Good next features

- **Kharak Singh full text**: the 1962 chapter is currently editorial-only.
- **Constituent Assembly debates**: ingest the relevant debate pages and add a "framers" layer to the timeline.
- **Bilingual Article text**: a language toggle using a Unicode-clean official translation. The legacy-font diglot PDF is not suitable.
- **More Articles**: Article 14, 19, 22 and 25 reuse the same `Article` and `Milestone` types.
- **Paragraph-level citation UI**: click a citation to scroll and highlight the passage in the source viewer.
- **Streaming answers**: the current full-context request can take minutes; streaming would make that humane.
- **Export**: save a journey or an answer with its citations as a PDF.
- **Timeline filters**: show only judgments, only text changes, or only open questions.
- **Automated legal-claim checking**: require a short supporting quote per citation and verify it against the source.

---

## Known limitations

- Kharak Singh's full judgment is not in the corpus, so its chapter cites at case level.
- Paragraph citations are validated when emitted, but the model still prefers document-level citations.
- Full-context answers take 30–235 seconds and can hit the 600-second timeout on a slow day.
- Gopalan's text comes from OCR and is used for context, not verbatim quotation.
- Voice input downloads a large speech model on first use and runs single-threaded without cross-origin isolation.
- The 2025–26 chapter is deliberately open until verified judgments are ingested.
- Evaluation scores were assigned by the building agent, not an independent reviewer.
- No licence has been chosen yet; add one before redistributing.

---

## Built by

[Harish Kotra](https://harishkotra.me) · [Checkout my other builds](https://dailybuild.xyz)

## License

MITNC-1.1: MIT-style terms plus a No Capture clause.

Use, copy, modify, merge, publish, distribute and sell this freely, commercial use included.

It is not OSI open source. A lab that trains on public knowledge and then restricts public
research, or VIP-gates frontier models to a hand-picked few, is excluded from the license
until that conduct has been cured publicly for 30 consecutive days.

See [LICENSE](LICENSE) for the full text.
