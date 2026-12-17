import fs from "node:fs/promises";
import path from "node:path";
import type { DocumentRecord } from "@/data/types";
import { documents } from "@/data/documents";

const cache = new Map<string, string | null>();

/**
 * Reads the extracted text for a document from data/corpus/.
 * Returns null when the text has not been ingested yet. We never substitute
 * an invented excerpt for a missing source.
 */
export async function loadDocumentText(
  document: DocumentRecord,
): Promise<string | null> {
  if (cache.has(document.id)) return cache.get(document.id) ?? null;

  // Keep the path statically scoped to data/corpus. Manifest values are
  // reduced to a basename so a record cannot point outside the corpus.
  const relative = document.extractedTextPath ?? `${document.id}.txt`;
  const file = path.join(process.cwd(), "data", "corpus", path.basename(relative));

  try {
    const text = await fs.readFile(file, "utf8");
    const trimmed = text.trim();
    cache.set(document.id, trimmed.length > 0 ? trimmed : null);
    return trimmed.length > 0 ? trimmed : null;
  } catch {
    cache.set(document.id, null);
    return null;
  }
}

export async function loadCorpus(): Promise<
  Array<{ document: DocumentRecord; text: string | null }>
> {
  return Promise.all(
    documents.map(async (document) => ({
      document,
      text: await loadDocumentText(document),
    })),
  );
}
