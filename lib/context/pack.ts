import manifest from "@/data/corpus/manifest.json";
import { documents } from "@/data/documents";
import { loadCorpus } from "@/lib/documents/load";
import type { ContextDocument, ContextPack } from "./types";

export type { ContextDocument, ContextPack } from "./types";
export { formatCompactNumber, formatNumber } from "./types";

/**
 * Builds the public shape of the context pack from the same manifest and
 * extracted text the server sends to Savant. Nothing here is a separate
 * estimate: pages and characters come from the ingestion manifest.
 */
export async function loadContextPack(): Promise<ContextPack> {
  const corpus = await loadCorpus();
  const manifestById = new Map(
    manifest.documents.map((entry) => [entry.documentId, entry]),
  );
  const textById = new Map(
    corpus.map(({ document, text }) => [document.id, text]),
  );

  const packDocuments: ContextDocument[] = documents.map((document) => {
    const ingestedText = textById.get(document.id) ?? null;
    const record = manifestById.get(document.id);
    return {
      id: document.id,
      title: document.title,
      shortTitle: document.shortTitle,
      institution: document.institution,
      category: document.category,
      dateLabel: document.dateLabel,
      sourceUrl: document.sourceUrl,
      localPdf: document.localPdf,
      licenceNote: document.licenceNote,
      note: document.note,
      pages: record?.pages ?? 0,
      characters: ingestedText?.length ?? record?.characters ?? 0,
      available: Boolean(ingestedText),
    };
  });

  const ingested = packDocuments.filter((document) => document.available);
  const metadataOnly = packDocuments.filter((document) => !document.available);
  const totalCharacters = ingested.reduce(
    (total, document) => total + document.characters,
    0,
  );
  const totalPages = ingested.reduce(
    (total, document) => total + document.pages,
    0,
  );
  const retrievalCharacters = 5 * 2_000;

  return {
    documents: packDocuments,
    ingested,
    metadataOnly,
    totalCharacters,
    totalPages,
    ingestedDocuments: ingested.length,
    estimatedTokens: Math.round(totalCharacters / 4),
    retrievalCharacters,
    retrievalShare:
      totalCharacters > 0 ? retrievalCharacters / totalCharacters : 0,
  };
}
