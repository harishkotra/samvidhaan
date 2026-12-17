import { archivalAnswers, type ArchivalAnswer } from "@/data/archival-answers";
import { article21 } from "@/data/article-21";
import type { AskResponse, SavantAnswer } from "@/lib/savant/schema";

const STOPWORDS = new Set([
  "the", "a", "an", "of", "in", "on", "and", "or", "to", "is", "are", "was",
  "were", "did", "do", "does", "what", "why", "how", "which", "who", "that",
  "this", "it", "for", "with", "about", "article", "21",
]);

function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

export function findArchivalAnswer(question: string): ArchivalAnswer | undefined {
  const asked = new Set(tokens(question));
  if (asked.size === 0) return undefined;

  let best: { entry: ArchivalAnswer; score: number } | undefined;
  for (const entry of archivalAnswers) {
    const candidate = new Set(tokens(entry.question));
    let shared = 0;
    for (const token of asked) if (candidate.has(token)) shared += 1;
    const score = shared / Math.min(asked.size, candidate.size);
    if (!best || score > best.score) best = { entry, score };
  }

  return best && best.score >= 0.5 ? best.entry : undefined;
}

export function milestoneHighlights(answer: SavantAnswer): string[] {
  const slugs = new Set<string>();
  const names = [
    ...answer.milestones.map((m) => ({ year: m.year, name: m.case })),
    ...answer.connections.flatMap((c) => [
      { year: 0, name: c.from },
      { year: 0, name: c.to },
    ]),
  ];

  for (const item of names) {
    const byYear = item.year
      ? article21.milestones.find((m) => m.year === item.year)
      : undefined;
    if (byYear) {
      slugs.add(byYear.slug);
      continue;
    }
    const itemTokens = new Set(tokens(item.name));
    const byName = article21.milestones.find((m) =>
      tokens(m.caseName).some((token) => itemTokens.has(token)),
    );
    if (byName) slugs.add(byName.slug);
  }

  return [...slugs];
}

export function fallbackResponse(options: {
  question: string;
  reason: "not-configured" | "unreachable";
}): AskResponse {
  const archival = findArchivalAnswer(options.question);
  const notice =
    options.reason === "not-configured"
      ? "Savant is not configured in this deployment, so this is a pre-authored archival answer, not model output."
      : "Savant could not be reached, so this is a pre-authored archival answer, not model output.";

  if (archival) {
    return {
      mode: "archival",
      answer: archival.answer,
      citations: archival.answer.citations.map((citation) => ({
        ...citation,
        status: "document-only",
      })),
      highlights: milestoneHighlights(archival.answer),
      archiveMatch: archival.id,
      notice,
    };
  }

  return {
    mode: "offline",
    notice,
    highlights: [],
    citations: [],
    answer: {
      answer:
        "The live research companion is unavailable in this deployment, and this question is not one of the pre-authored archival answers. The historical chapters remain fully readable.",
      historical_context:
        "You can open any milestone in the timeline, or ask one of the suggested questions, which have verified pre-authored answers.",
      milestones: [],
      connections: [],
      judicial_disagreements: [],
      unsettled_questions: [],
      citations: [],
    },
  };
}
