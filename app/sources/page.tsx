import type { Metadata } from "next";
import Link from "next/link";
import { loadContextPack, formatCompactNumber, formatNumber } from "@/lib/context/pack";
import { CompleteRecord } from "@/components/context/complete-record";
import { ContextCompare } from "@/components/context/context-compare";

export const metadata: Metadata = {
  title: "The context pack",
  description:
    "Every document in the Article 21 context pack, with its source, size and verification status.",
};

export default async function SourcesPage() {
  const pack = await loadContextPack();

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
      <p className="eyebrow eyebrow-saffron">The archive behind the exhibit</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">
        What Savant reads in one request.
      </h1>
      <p className="editorial mt-6 max-w-2xl">
        SAMVIDHAN is built from a small, curated set of documents rather than a
        crawl of the web. The complete pack goes into one request. Each record
        keeps its institution, date, source URL and verification status.
      </p>

      <div className="mt-8 grid gap-4 border-y border-rule py-5 sm:grid-cols-4">
        {[
          {
            value: String(pack.ingestedDocuments),
            label: "documents ingested",
          },
          { value: formatNumber(pack.totalPages), label: "pages" },
          {
            value: formatCompactNumber(pack.totalCharacters),
            label: "characters",
          },
          { value: "1", label: "request to Savant" },
        ].map((stat) => (
          <div key={stat.label}>
            <p className="font-serif text-4xl leading-none text-ink">
              {stat.value}
            </p>
            <p className="mono-label mt-2">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="eyebrow">The complete record</p>
            <span className="mono-label">
              ~{formatCompactNumber(pack.estimatedTokens)} tokens
            </span>
          </div>
          <CompleteRecord pack={pack} variant="full" />
        </div>

        <aside className="space-y-5">
          <div className="border border-rule bg-paper/45 p-5">
            <p className="eyebrow eyebrow-saffron">How it is sent</p>
            <ol className="mt-3 space-y-3 text-xs leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span className="font-mono text-[0.58rem] text-saffron">01</span>
                <span>
                  The curated milestone chapters, document records and all
                  ingested text are assembled into one message.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-[0.58rem] text-saffron">02</span>
                <span>
                  Savant 1.4 reads the whole pack in a single chat completion.
                  There is no retrieval step in the normal path.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-[0.58rem] text-saffron">03</span>
                <span>
                  Every citation is checked against the corpus before it
                  renders. Paragraph numbers are withheld unless verified.
                </span>
              </li>
            </ol>
          </div>

          <div className="border border-rule bg-paper/45 p-5">
            <p className="eyebrow">What is never done</p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-soft">
              <li>· A quotation is never reconstructed from memory.</li>
              <li>· A paragraph number is never guessed.</li>
              <li>· An AI explanation is never labelled a judicial holding.</li>
            </ul>
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-rule pt-8">
          <div>
            <p className="eyebrow eyebrow-saffron">Document records</p>
            <h2 className="mt-2 text-3xl">Provenance, record by record.</h2>
          </div>
          <Link
            href="/article/21#ask-panel"
            className="btn-secondary"
          >
            Ask the archive
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="mt-6 border-t border-rule">
          {pack.documents.map((document) => (
            <div
              key={document.id}
              className="grid gap-3 border-b border-rule py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="eyebrow">{document.category}</span>
                  <span className="mono-label">{document.dateLabel}</span>
                </div>
                <Link
                  href={`/documents/${document.id}`}
                  className="link-underline mt-1.5 inline-block font-serif text-lg leading-snug"
                >
                  {document.title}
                </Link>
                <p className="mt-1 text-xs text-ink-faint">
                  {document.institution}
                </p>
                <p className="mt-2 max-w-2xl text-[0.68rem] leading-relaxed text-ink-faint">
                  {document.note}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[0.58rem] font-semibold uppercase tracking-[0.13em] sm:justify-end">
                {document.available ? (
                  <span className="text-moss">
                    {formatCompactNumber(document.characters)} chars ·{" "}
                    {document.pages} pp
                  </span>
                ) : (
                  <span className="text-ink-faint">Metadata only</span>
                )}
                <a
                  href={document.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-faint transition-colors hover:text-saffron"
                >
                  Source ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-14">
        <ContextCompare pack={pack} />
      </div>
    </div>
  );
}
