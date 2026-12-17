import type { DocumentCategory } from "@/data/types";

export type ContextDocument = {
  id: string;
  title: string;
  shortTitle: string;
  institution: string;
  category: DocumentCategory;
  dateLabel: string;
  sourceUrl: string;
  localPdf?: string;
  licenceNote: string;
  note: string;
  pages: number;
  characters: number;
  available: boolean;
};

export type ContextPack = {
  documents: ContextDocument[];
  ingested: ContextDocument[];
  metadataOnly: ContextDocument[];
  totalCharacters: number;
  totalPages: number;
  ingestedDocuments: number;
  estimatedTokens: number;
  retrievalCharacters: number;
  retrievalShare: number;
};

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}
