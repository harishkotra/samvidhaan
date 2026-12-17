import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { article21, getMilestone } from "@/data/article-21";
import { getDocument } from "@/data/documents";
import { loadContextPack, formatCompactNumber } from "@/lib/context/pack";

export function generateStaticParams() {
  return article21.milestones.map((milestone) => ({ slug: milestone.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const milestone = getMilestone(slug);
  if (!milestone) return {};
  return {
    title: `${milestone.year} · ${milestone.caseName}`,
    description: milestone.summary,
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ number: string; slug: string }>;
}) {
  const { number, slug } = await params;
  if (number !== article21.slug) notFound();

  const milestone = getMilestone(slug);
  if (!milestone) notFound();

  const index = article21.milestones.findIndex((m) => m.slug === slug);
  const previous = article21.milestones[index - 1];
  const next = article21.milestones[index + 1];
  const isOpen = milestone.status === "open";
  const pack = await loadContextPack();
  const packRecords = pack.documents.filter((document) =>
    milestone.documentIds.includes(document.id),
  );
  const chapterQuestion = isOpen
    ? "What parts of Article 21's interpretation are still unsettled?"
    : `How does ${milestone.caseName} change the meaning of Article 21?`;
  const missingDocuments = milestone.documentIds.flatMap((id) => {
    const document = getDocument(id);
    return document && !document.available ? [document] : [];
  });

  const sections = [
    {
      number: "01",
      title: "The dispute",
      body: milestone.background,
    },
    {
      number: "02",
      title: "Questions before the Court",
      list: milestone.questions,
    },
    {
      number: "03",
      title: "What the Court held",
      list: milestone.holdings,
      empty: "No holding is recorded for this chapter yet.",
    },
    {
      number: "04",
      title: "Individual opinions and disagreements",
      list: milestone.opinions,
      prose: true,
    },
  ];

  return (
    <article className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
      <nav className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-faint">
        <Link href="/article/21" className="transition-colors hover:text-saffron">
          Article 21
        </Link>
        <span aria-hidden>/</span>
        <span>{milestone.year}</span>
      </nav>

      <header className="mt-8 grid gap-8 border-b border-rule pb-10 md:grid-cols-[6rem_1fr]">
        <div className="hidden md:block">
          <p className="font-serif text-5xl leading-none text-saffron">
            {milestone.year}
          </p>
          <p className="mt-3 font-mono text-[0.55rem] uppercase leading-relaxed tracking-[0.18em] text-ink-faint">
            {milestone.court}
          </p>
        </div>
        <div>
          <p className="eyebrow eyebrow-saffron">
            {milestone.dateLabel} ·{" "}
            {isOpen ? "Open chapter" : "Landmark judgment"}
          </p>
          <h1 className="mt-3 text-[2.1rem] leading-[1.08] sm:text-[2.9rem]">
            {milestone.caseName}
          </h1>
          <p className="mt-3 font-serif text-xl italic text-saffron sm:text-2xl">
            {milestone.headline}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-faint">
            {milestone.citation ? (
              <span className="font-mono tracking-wide">{milestone.citation}</span>
            ) : null}
            <span>{milestone.court}</span>
          </div>
          <p className="mt-7 max-w-2xl text-base leading-relaxed text-ink-soft">
            {milestone.summary}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/article/21?q=${encodeURIComponent(chapterQuestion)}#ask-panel`}
              className="btn-primary"
            >
              Ask about this chapter
              <span aria-hidden>→</span>
            </Link>
            <span className="mono-label">
              {packRecords.length} record{packRecords.length === 1 ? "" : "s"} in
              the context pack
              {packRecords.length
                ? ` · ${formatCompactNumber(
                    packRecords.reduce(
                      (total, document) => total + document.characters,
                      0,
                    ),
                  )} chars`
                : ""}
            </span>
          </div>
          {isOpen ? (
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-dashed border-rule-strong px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ink-faint">
              Awaiting verified sources
            </p>
          ) : null}
        </div>
      </header>

      <div className="grid gap-12 pt-10 md:grid-cols-[6rem_minmax(0,1fr)]">
        <aside className="hidden md:block">
          <div className="sticky top-28 space-y-6">
            <div>
              <p className="eyebrow">Article 21</p>
              <p className="mt-2 font-serif text-sm leading-relaxed text-ink-soft">
                &ldquo;{article21.text}&rdquo;
              </p>
            </div>
            <div className="h-px w-8 bg-saffron" />
            <p className="text-[0.6rem] leading-relaxed text-ink-faint">
              Holdings and individual opinions are kept separate in this
              chapter.
            </p>
          </div>
        </aside>

        <div className="min-w-0 max-w-3xl">
          <section className="border-b border-rule pb-8">
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-[0.6rem] text-saffron">00</span>
              <h2 className="text-2xl">Why it matters</h2>
            </div>
            <p className="mt-4 font-serif text-lg leading-relaxed text-ink-soft">
              {milestone.whyItMatters}
            </p>
          </section>

          {sections.map((section) => (
            <section key={section.number} className="border-b border-rule py-8">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-[0.6rem] text-saffron">
                  {section.number}
                </span>
                <h2 className="text-2xl">{section.title}</h2>
              </div>

              {section.body ? (
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
                  {section.body.map((paragraph, i) => (
                    <p key={i} className={i === 0 ? "drop-cap" : undefined}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              ) : null}

              {section.list ? (
                <ul className="mt-4 space-y-3">
                  {section.list.map((item, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]"
                    >
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-saffron" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.empty && section.list?.length === 0 ? (
                <p className="mt-4 text-sm italic text-ink-faint">
                  {section.empty}
                </p>
              ) : null}
            </section>
          ))}

          <section className="border-b border-rule py-8">
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-[0.6rem] text-saffron">05</span>
              <h2 className="text-2xl">What changed</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              {milestone.changed}
            </p>
          </section>

          <section className="border-b border-rule py-8">
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-[0.6rem] text-saffron">06</span>
              <h2 className="text-2xl">Later treatment</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              {milestone.laterTreatment}
            </p>
          </section>

          <section className="py-8">
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-[0.6rem] text-saffron">07</span>
              <h2 className="text-2xl">Sources</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {milestone.sources.map((source) => (
                <li key={source.url} className="text-sm">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline font-medium"
                  >
                    {source.label}
                    <span aria-hidden className="ml-1 text-ink-faint">↗</span>
                  </a>
                  <span className="block text-xs text-ink-faint">
                    {source.publisher}
                    {source.documentId ? (
                      <>
                        {" · "}
                        <Link
                          href={`/documents/${source.documentId}`}
                          className="link-underline"
                        >
                          corpus record
                        </Link>
                      </>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 max-w-xl text-[0.65rem] leading-relaxed text-ink-faint">
              Paragraph-level citations are added only after checking a specific
              copy of a document. Where that has not happened, the source is
              cited at document level instead.
            </p>
            {missingDocuments.length ? (
              <div className="mt-5 border border-dashed border-rule-strong p-4">
                <p className="eyebrow">Primary text not in the archive</p>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                  {missingDocuments.map((document) => document.shortTitle).join(", ")}{" "}
                  {missingDocuments.length === 1 ? "is" : "are"} not ingested yet.
                  This chapter is curated from the Court&rsquo;s reasoning as
                  reported in later judgments; it does not quote the missing
                  text.
                </p>
                <p className="mt-2 text-[0.65rem] leading-relaxed text-ink-faint">
                  Paragraph and page references are withheld until the text is
                  available.
                </p>
              </div>
            ) : null}
          </section>

          <nav className="flex flex-wrap items-stretch justify-between gap-4 border-t border-rule pt-6">
            {previous ? (
              <Link
                href={`/article/21/${previous.slug}`}
                className="group max-w-[45%] text-left"
              >
                <span className="eyebrow">← Previous</span>
                <span className="mt-1 block font-serif text-sm leading-snug transition-colors group-hover:text-saffron sm:text-base">
                  {previous.year} · {previous.caseName}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/article/21/${next.slug}`}
                className="group max-w-[45%] text-right"
              >
                <span className="eyebrow">Next →</span>
                <span className="mt-1 block font-serif text-sm leading-snug transition-colors group-hover:text-saffron sm:text-base">
                  {next.year} · {next.caseName}
                </span>
              </Link>
            ) : (
              <Link href="/article/21" className="eyebrow self-end hover:text-saffron">
                Back to the timeline →
              </Link>
            )}
          </nav>
        </div>
      </div>
    </article>
  );
}
