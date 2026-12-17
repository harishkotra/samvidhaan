import { z } from "zod";

export const savantAnswerSchema = z.object({
  answer: z.string().min(1),
  historical_context: z.string().min(1),
  milestones: z
    .array(
      z.object({
        year: z.number().int(),
        case: z.string().min(1),
        relevance: z.string().min(1),
      }),
    )
    .default([]),
  connections: z
    .array(
      z.object({
        from: z.string().min(1),
        to: z.string().min(1),
        relationship: z.string().min(1),
      }),
    )
    .default([]),
  judicial_disagreements: z.array(z.string()).default([]),
  unsettled_questions: z.array(z.string()).default([]),
  citations: z
    .array(
      z.object({
        document: z.string().min(1),
        paragraph: z.string().optional(),
        page: z.number().int().optional(),
      }),
    )
    .default([]),
});

export type SavantAnswer = z.infer<typeof savantAnswerSchema>;

export type RawCitation = SavantAnswer["citations"][number];

export type ValidatedCitation = RawCitation & {
  status: "verified" | "document-only" | "dropped";
  documentId?: string;
  shortTitle?: string;
  sourceUrl?: string;
  localPdf?: string;
  note?: string;
};

export type AskResponse = {
  mode: "savant" | "archival" | "offline";
  answer: SavantAnswer;
  citations: ValidatedCitation[];
  highlights: string[];
  notice?: string;
  archiveMatch?: string;
};
