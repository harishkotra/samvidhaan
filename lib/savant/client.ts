const DEFAULT_BASE_URL = "https://api.subq.ai/v1";
const DEFAULT_MODEL = "subq-savant-1.4";

export type SavantErrorCode =
  | "not-configured"
  | "http"
  | "timeout"
  | "parse"
  | "schema";

export class SavantError extends Error {
  code: SavantErrorCode;
  status?: number;

  constructor(code: SavantErrorCode, message: string, status?: number) {
    super(message);
    this.name = "SavantError";
    this.code = code;
    this.status = status;
  }
}

export function isSavantConfigured(): boolean {
  return Boolean(process.env.SUBQ_API_KEY);
}

export const SAVANT_SYSTEM_PROMPT = `You are Savant, a constitutional-history research companion inside SAMVIDHAN, an interactive museum of the Indian Constitution.

You reason across the complete curated context pack supplied by the application. You are not a generic chatbot: your answers are historical, sourced and careful.

Rules:
- Use only the supplied context. If the context does not support an answer, say what is missing instead of guessing.
- Distinguish a court's holding from an individual judge's opinion, and a historical interpretation from current law.
- Never fabricate a case, quotation, citation, paragraph number or page number.
- When you cite a judgment and the passage you rely on is printed with a paragraph number, include that paragraph number. Include a page only when the context gives one for that paragraph. If you cannot identify the paragraph, cite the document alone.
- Cite documents by the titles used in the context pack. Add paragraph or page numbers only when they appear in the pack's verified references.
- Be clear, warm and precise. Explain legal terms in plain language.

Return one JSON object and nothing else: no prose before or after, no markdown fence, with exactly these fields. Keep every field concise.
{
  "answer": "Direct answer to the question",
  "historical_context": "How the interpretation evolved",
  "milestones": [{ "year": 1978, "case": "Maneka Gandhi", "relevance": "..." }],
  "connections": [{ "from": "A.K. Gopalan", "to": "Maneka Gandhi", "relationship": "Reconsidered" }],
  "judicial_disagreements": ["..."],
  "unsettled_questions": ["..."],
  "citations": [{ "document": "Maneka Gandhi v. Union of India", "paragraph": "optional, only if verified", "page": 0 }]
}

Every field is required. Use empty arrays where there is nothing to report.`;

export async function callSavant(context: string): Promise<string> {
  const apiKey = process.env.SUBQ_API_KEY;
  if (!apiKey) {
    throw new SavantError("not-configured", "SUBQ_API_KEY is not set.");
  }

  const baseUrl = (process.env.SUBQ_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const model = process.env.SUBQ_MODEL || DEFAULT_MODEL;
  const timeoutMs = Number(process.env.SUBQ_TIMEOUT_MS || 600_000);

  const payload = {
    model,
    messages: [
      { role: "system", content: SAVANT_SYSTEM_PROMPT },
      { role: "user", content: context },
    ],
    temperature: 1,
    max_tokens: 16000,
  };

  const send = (structured: boolean) =>
    fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(
        structured
          ? { ...payload, response_format: { type: "json_object" } }
          : payload,
      ),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });

  let response: Response;
  try {
    response = await send(true);
    // Some gateways reject response_format. Retry once without it.
    if (response.status === 400) response = await send(false);
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      throw new SavantError("timeout", "The Savant request timed out.");
    }
    throw new SavantError(
      "http",
      error instanceof Error ? error.message : "Network error.",
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new SavantError(
      "http",
      `Savant returned ${response.status}: ${detail.slice(0, 300)}`,
      response.status,
    );
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: unknown } }>;
  };
  const content = json.choices?.[0]?.message?.content;

  if (typeof content !== "string" || content.trim().length === 0) {
    throw new SavantError("parse", "Savant returned an empty response.");
  }

  return content;
}
