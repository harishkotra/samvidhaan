import { documents } from "@/data/documents";
import citationIndex from "@/data/corpus/citation-index.json";
import { assembleContext } from "@/lib/context/assemble";
import { validateCitations, type CitationIndex } from "@/lib/citations/validate";
import { fallbackResponse, milestoneHighlights } from "@/lib/archival";
import {
  callSavant,
  isSavantConfigured,
  SavantError,
} from "@/lib/savant/client";
import {
  savantAnswerSchema,
  type AskResponse,
} from "@/lib/savant/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: AskResponse, status = 200) {
  return Response.json(body, { status });
}

function stripFence(value: string): string {
  return value
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();
}

/** Tolerates a short preamble or trailing prose around the JSON object. */
function extractJson(value: string): string {
  const cleaned = stripFence(value);
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  return start !== -1 && end > start ? cleaned.slice(start, end + 1) : cleaned;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const record = (body ?? {}) as Record<string, unknown>;
  const question =
    typeof record.question === "string" ? record.question.trim() : "";
  const milestoneSlug =
    typeof record.milestone === "string" ? record.milestone : undefined;
  const mode = record.mode === "retrieval" ? "retrieval" : "full";
  const history = Array.isArray(record.history)
    ? record.history.slice(-6).flatMap((item) => {
        const entry = (item ?? {}) as Record<string, unknown>;
        if (
          typeof entry.question !== "string" ||
          typeof entry.answer !== "string"
        ) {
          return [];
        }
        return [
          {
            question: entry.question.slice(0, 500),
            answer: entry.answer.slice(0, 1500),
          },
        ];
      })
    : [];

  if (!question) {
    return Response.json({ error: "A question is required." }, { status: 400 });
  }
  if (question.length > 2000) {
    return Response.json({ error: "The question is too long." }, { status: 400 });
  }

  if (!isSavantConfigured()) {
    return json(fallbackResponse({ question, reason: "not-configured" }));
  }

  try {
    const context = await assembleContext({
      question,
      milestoneSlug,
      mode,
      history,
    });
    const raw = await callSavant(context.text);

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(extractJson(raw));
    } catch {
      console.error(
        `[ask] unparseable response (${raw.length} chars): ${raw.slice(0, 300)} … ${raw.slice(-200)}`,
      );
      throw new SavantError("parse", "Savant did not return valid JSON.");
    }

    const parsed = savantAnswerSchema.safeParse(parsedJson);
    if (!parsed.success) {
      throw new SavantError(
        "schema",
        `Savant's answer did not match the schema: ${parsed.error.issues
          .map((issue) => issue.path.join("."))
          .join(", ")}`,
      );
    }

    const citations = validateCitations(
      parsed.data.citations,
      documents,
      citationIndex.documents as CitationIndex,
    );

    return json({
      mode: "savant",
      answer: parsed.data,
      citations,
      highlights: milestoneHighlights(parsed.data),
    });
  } catch (error) {
    if (error instanceof SavantError) {
      console.error(`[ask] ${error.code}: ${error.message}`);
    } else {
      console.error("[ask] unexpected", error);
    }
    return json(fallbackResponse({ question, reason: "unreachable" }));
  }
}
