import { article21 } from "@/data/article-21";
import citationIndex from "@/data/corpus/citation-index.json";
import { loadCorpus } from "@/lib/documents/load";

export type ContextMode = "full" | "retrieval";

export type AssembledContext = {
  text: string;
  mode: ContextMode;
  documents: Array<{ id: string; title: string; included: boolean; chars: number }>;
  characters: number;
};

const RETRIEVAL_STOPWORDS = new Set([
  "the", "a", "an", "of", "in", "on", "and", "or", "to", "is", "are", "was",
  "were", "did", "do", "does", "what", "why", "how", "which", "who", "that",
  "this", "it", "for", "with", "about", "by", "as", "at", "from", "under",
]);

function retrievalTokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !RETRIEVAL_STOPWORDS.has(token));
}

/** Keyword overlap, damped by length so a long passage does not win by bulk. */
function score(questionTokens: Set<string>, text: string): number {
  const tokens = retrievalTokens(text);
  if (tokens.length === 0) return 0;
  let shared = 0;
  for (const token of tokens) if (questionTokens.has(token)) shared += 1;
  return shared / Math.sqrt(tokens.length + 1);
}

function chunks(text: string, size = 2000): string[] {
  const result: string[] = [];
  for (let offset = 0; offset < text.length; offset += size) {
    result.push(text.slice(offset, offset + size));
  }
  return result;
}

/**
 * Assembles the complete curated Article 21 context pack for one request.
 * The point of the exercise is that Savant sees the whole pack at once, not a
 * handful of retrieved chunks.
 *
 * `retrieval` exists only for the evaluation in docs/EVALUATION.md: it keeps
 * the same milestones and prompt but replaces the full document pack with the
 * top-scoring excerpts, producing a fair retrieval baseline.
 */
export async function assembleContext(options: {
  question: string;
  milestoneSlug?: string;
  mode?: ContextMode;
  history?: Array<{ question: string; answer: string }>;
}): Promise<AssembledContext> {
  const { question, milestoneSlug, mode = "full", history = [] } = options;
  const corpus = await loadCorpus();
  const selected = article21.milestones.find((m) => m.slug === milestoneSlug);
  const questionTokens = new Set(retrievalTokens(question));

  const sections: string[] = [];

  sections.push(
    `You are being given the curated historical context pack for Article ${article21.number} of the Constitution of India.`,
    `Article ${article21.number} — ${article21.title}`,
    `Constitutional text: "${article21.text}"`,
    `Editorial note: ${article21.textNote}`,
  );

  sections.push(
    "CHRONOLOGY OF MILESTONES",
    ...article21.milestones.map((milestone) =>
      [
        `--- ${milestone.year} · ${milestone.caseName}${milestone.citation ? ` (${milestone.citation})` : ""}`,
        `Court: ${milestone.court}`,
        `Headline: ${milestone.headline}`,
        `Summary: ${milestone.summary}`,
        `Why it matters: ${milestone.whyItMatters}`,
        `Background: ${milestone.background.join(" ")}`,
        `Questions: ${milestone.questions.join(" | ")}`,
        `Holdings: ${milestone.holdings.join(" | ")}`,
        `Individual opinions and disagreements: ${milestone.opinions.join(" | ")}`,
        `What changed: ${milestone.changed}`,
        `Later treatment: ${milestone.laterTreatment}`,
        `Status: ${milestone.status ?? "published"}`,
      ].join("\n"),
    ),
  );

  if (mode === "retrieval") {
    const scored = corpus
      .flatMap(({ document, text }) =>
        text
          ? chunks(text).map((chunk, index) => ({
              document,
              chunk,
              index,
              score: score(questionTokens, chunk),
            }))
          : [],
      )
      .filter((candidate) => candidate.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    sections.push(
      "RETRIEVED DOCUMENT EXCERPTS (RETRIEVAL BASELINE)",
      "The application normally supplies the complete document pack. This request is limited to the five highest-scoring 2,000-character excerpts.",
      ...(scored.length
        ? scored.map(
            (candidate, position) =>
              `--- excerpt ${position + 1} · ${candidate.document.title} · ${candidate.document.institution}\nSource URL: ${candidate.document.sourceUrl}\n${candidate.chunk}`,
          )
        : ["No excerpt scored above zero; answer from the milestones alone."]),
    );
  } else {
    const locatorIndex = citationIndex.documents as Record<
      string,
      { pages: number; paragraphs: Record<string, number[]> }
    >;
    sections.push(
      "DOCUMENTS IN THE CONTEXT PACK",
      ...corpus.map(({ document, text }) => {
        const locator = locatorIndex[document.id];
        return [
          `--- ${document.id}: ${document.title}`,
          `Institution: ${document.institution}`,
          `Category: ${document.category} · Date: ${document.dateLabel}`,
          `Source URL: ${document.sourceUrl}`,
          `Verified paragraph references: ${
            document.verifiedParagraphs.length
              ? document.verifiedParagraphs.join(", ")
              : "none"
          }`,
          `Locator index: ${
            locator
              ? `${locator.pages} pages; ${Object.keys(locator.paragraphs).length} distinct paragraph or Article references indexed. Cite only references that appear in the text.`
              : "not indexed."
          }`,
          text
            ? `Ingested text:\n${text}`
            : `Ingested text: not available. Curator note: ${document.note}`,
        ].join("\n");
      }),
    );
  }

  if (selected) {
    sections.push(
      `CURRENTLY SELECTED MILESTONE: ${selected.year} · ${selected.caseName}. ${selected.summary}`,
    );
  }

  if (history.length) {
    sections.push(
      "EARLIER IN THIS CONVERSATION",
      ...history.map(
        (turn, index) =>
          `Q${index + 1}: ${turn.question}\nA${index + 1}: ${turn.answer}`,
      ),
    );
  }

  sections.push(
    "THE USER'S QUESTION",
    question,
    "ANSWER REQUIREMENTS",
    "- Answer only from the context above. If the context does not support a claim, say so plainly.",
    "- Distinguish a court's holding from an individual judge's opinion, and historical interpretation from current law.",
    "- Never invent a case, a quotation, a paragraph number or a page number.",
    "- For citations, name documents that exist in the context pack. Omit paragraph and page numbers unless they appear in the verified references above.",
  );

  const text = sections.join("\n\n");

  return {
    text,
    mode,
    characters: text.length,
    documents: corpus.map(({ document, text: docText }) => ({
      id: document.id,
      title: document.title,
      included: mode === "full" ? Boolean(docText) : text.includes(document.title),
      chars: docText?.length ?? 0,
    })),
  };
}
