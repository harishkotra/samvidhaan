import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { documents, getDocument } from "@/data/documents";
import { article21 } from "@/data/article-21";
import citationIndex from "@/data/corpus/citation-index.json";
import type { CitationIndex } from "@/lib/citations/validate";
import { loadDocumentText } from "@/lib/documents/load";

export function generateStaticParams() {
  return documents.map((document) => ({ id: document.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const document = getDocument(id);
  return document ? { title: document.title } : {};
}

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const document = getDocument(id);
  if (!document) notFound();

  const text = await loadDocumentText(document);
  const indexed = (citationIndex.documents as CitationIndex)[document.id];
  const related = article21.milestones.filter((milestone) =>
    milestone.documentIds.includes(document.id),
  );

  return (
    <article className="mx-auto max-w-4xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
      <nav className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-faint">
        <Link href="/sources" className="transition-colors hover:text-saffron">
          Sources
        </Link>
        <span aria-hidden>/</span>
        <span className="truncate">{document.shortTitle}</span>
      </nav>

      <header className="mt-8 border-b border-rule pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="eyebrow eyebrow-saffron">{document.category}</span>
          <span className="h-px w-8 bg-rule-strong" />
          <span className="eyebrow">{document.dateLabel}</span>
        </div>
        <h1 className="mt-4 text-3xl leading-tight sm:text-4xl">
          {document.title}
        </h1>
        <p className="mt-3 text-sm text-ink-soft">{document.institution}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
          {document.localPdf ? (
            <a
              href={document.localPdf}
              target="_blank"
              rel="noreferrer"
              className="link-underline font-medium"
            >
              Original PDF
              <span aria-hidden className="ml-1 text-ink-faint">↗</span>
            </a>
          ) : null}
          <a
            href={document.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="link-underline font-medium"
          >
            Official source
            <span aria-hidden className="ml-1 text-ink-faint">↗</span>
          </a>
          <span className="text-ink-faint">{document.licenceNote}</span>
          {document.alternateUrl ? (
            <a
              href={document.alternateUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-ink-soft"
            >
              {document.alternateLabel ?? "Alternate source"}
              <span aria-hidden className="ml-1 text-ink-faint">↗</span>
            </a>
          ) : null}
        </div>
      </header>

      <div className="grid gap-10 pt-8 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0">
          <p className="eyebrow">Corpus record</p>
          <dl className="mt-4 divide-y divide-rule border-y border-rule text-sm">
            <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
              <dt className="text-ink-faint">Document ID</dt>
              <dd className="font-mono text-xs text-ink-soft">{document.id}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
              <dt className="text-ink-faint">Institution</dt>
              <dd className="text-ink-soft">{document.institution}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
              <dt className="text-ink-faint">Extracted text</dt>
              <dd className="text-ink-soft">
                {text
                  ? `Ingested · ${text.length.toLocaleString("en-IN")} characters`
                  : "Not ingested"}
              </dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
              <dt className="text-ink-faint">Verified paragraphs</dt>
              <dd className="text-ink-soft">
                {document.verifiedParagraphs.length
                  ? document.verifiedParagraphs.join(", ")
                  : "None yet"}
              </dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
              <dt className="text-ink-faint">Locator index</dt>
              <dd className="text-ink-soft">
                {indexed
                  ? `${Object.keys(indexed.paragraphs).length} distinct references over ${indexed.pages} pages`
                  : "Not indexed"}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-[0.65rem] leading-relaxed text-ink-faint">
            The locator index checks that a paragraph exists in the source, not
            that it says what an answer claims.
          </p>

          <div className="mt-8">
            <p className="eyebrow">Extracted text</p>
            {text ? (
              <div className="mt-3">
                <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap border border-rule bg-paper-raised/60 p-5 font-serif text-[0.9rem] leading-relaxed text-ink-soft">
                  {text.length > 12000 ? text.slice(0, 12000) : text}
                </pre>
                {text.length > 12000 ? (
                  <p className="mt-2 text-[0.65rem] leading-relaxed text-ink-faint">
                    Preview: the first 12,000 of{" "}
                    {text.length.toLocaleString("en-IN")} characters. The full
                    text is read by Savant when it answers a question.
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mt-3 border border-dashed border-rule-strong p-5">
                <p className="text-sm leading-relaxed text-ink-soft">
                  This document has not been ingested yet. {document.note}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-ink-faint">
                  The ingestion pipeline reads the official file, preserves its
                  metadata and page mapping, and never fills a gap from memory.
                  Until then, SAMVIDHAN cites the document at case level.
                </p>
              </div>
            )}
          </div>

          <p className="mt-6 text-xs leading-relaxed text-ink-faint">
            {document.note}
          </p>
        </div>

        <aside>
          <p className="eyebrow">Appears in</p>
          <ul className="mt-3 space-y-3">
            {related.length ? (
              related.map((milestone) => (
                <li key={milestone.slug}>
                  <Link
                    href={`/article/21/${milestone.slug}`}
                    className="group block border-b border-rule pb-3"
                  >
                    <span className="font-mono text-[0.6rem] text-saffron">
                      {milestone.year}
                    </span>
                    <span className="mt-1 block font-serif text-sm leading-snug transition-colors group-hover:text-saffron">
                      {milestone.caseName}
                    </span>
                  </Link>
                </li>
              ))
            ) : (
              <li className="text-xs text-ink-faint">
                Not yet linked to a milestone.
              </li>
            )}
          </ul>

          <div className="mt-8 border-t border-rule pt-4">
            <p className="eyebrow">Provenance</p>
            <p className="mt-2 text-[0.7rem] leading-relaxed text-ink-faint">
              Metadata is recorded by the ingestion pipeline alongside the
              original file. Paragraph and page references are shown only when
              verified.
            </p>
          </div>
        </aside>
      </div>
    </article>
  );
}
