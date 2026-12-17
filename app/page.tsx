import Link from "next/link";
import { article21 } from "@/data/article-21";
import { loadContextPack, formatCompactNumber } from "@/lib/context/pack";
import { Reveal } from "@/components/motion/reveal";
import { CompleteRecord } from "@/components/context/complete-record";
import { ContextCompare } from "@/components/context/context-compare";

const otherArticles = [
  { number: "14", title: "Equality before law", status: "Upcoming" },
  {
    number: "19",
    title: "Freedoms of speech, assembly and movement",
    status: "Upcoming",
  },
  {
    number: "21",
    title: "Protection of life and personal liberty",
    status: "Open now",
  },
  {
    number: "22",
    title: "Protection against arrest and detention",
    status: "Upcoming",
  },
  {
    number: "25",
    title: "Freedom of conscience and religion",
    status: "Upcoming",
  },
];

export default async function HomePage() {
  const pack = await loadContextPack();
  const starterQuestions = article21.suggestedQuestions.slice(0, 3);

  return (
    <div className="pb-4">
      <section className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule py-4">
          <span className="eyebrow">The Constitution Time Machine</span>
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-ink-faint">
            26 January 1950 → Present
          </span>
        </div>

        <div className="grid gap-12 py-12 sm:py-16 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
          <div>
            <p className="eyebrow eyebrow-saffron">
              Article 21 · The first journey
            </p>
            <h1 className="display mt-5 text-[3.2rem] sm:text-[4.4rem] lg:text-[5.2rem]">
              One sentence.
              <span className="mt-1 block italic text-saffron">
                Seventy-six years of argument.
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              The text of Article 21 has not changed since 1950. Its meaning
              has. SAMVIDHAN lets you ask across the complete archive — the
              Constitution, three landmark judgments and the curated history —
              in one request.
            </p>

            <form
              action="/article/21#ask-panel"
              method="get"
              className="mt-8 flex max-w-xl flex-col gap-2 border border-rule-strong bg-paper-raised/80 p-2 sm:flex-row"
            >
              <label htmlFor="home-question" className="sr-only">
                Ask a question about Article 21
              </label>
              <input
                id="home-question"
                name="q"
                type="text"
                autoComplete="off"
                maxLength={2000}
                placeholder="Ask across the whole archive…"
                className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint/75"
              />
              <button type="submit" className="btn-primary shrink-0">
                Ask the archive
                <span aria-hidden>→</span>
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-2">
              {starterQuestions.map((question) => (
                <Link
                  key={question}
                  href={`/article/21?q=${encodeURIComponent(question)}#ask-panel`}
                  className="border border-rule bg-paper/45 px-2.5 py-1.5 text-left text-[0.68rem] leading-snug text-ink-soft transition-colors hover:border-saffron hover:text-saffron"
                >
                  {question}
                </Link>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/article/21#ask-panel" className="btn-primary">
                Open the demo
                <span aria-hidden>→</span>
              </Link>
              <Link href="/article/21#timeline" className="btn-secondary">
                Read the timeline
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-4 font-mono text-[0.6rem] uppercase tracking-[0.13em] text-ink-faint">
              <span>
                <strong className="text-ink">{pack.ingestedDocuments}</strong>{" "}
                documents
              </span>
              <span>
                <strong className="text-ink">{pack.totalPages}</strong> pages
              </span>
              <span>
                <strong className="text-ink">
                  {formatCompactNumber(pack.totalCharacters)}
                </strong>{" "}
                characters
              </span>
              <span>
                <strong className="text-saffron">1</strong> request
              </span>
            </div>
          </div>

          <CompleteRecord pack={pack} variant="hero" />
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <div className="border-y border-rule py-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow eyebrow-saffron">The 30-second demo</p>
                <h2 className="mt-2 text-3xl sm:text-4xl">
                  How to see the point.
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-ink-faint">
                Three moves: ask the whole archive, watch the timeline light up,
                then see what a chunked baseline would miss.
              </p>
            </div>

            <div className="mt-7 grid gap-5 md:grid-cols-3">
              {[
                {
                  number: "01",
                  title: "Ask the whole archive",
                  body: `Pick a question on Article 21. Savant 1.4 receives the complete ${formatCompactNumber(
                    pack.totalCharacters,
                  )}-character pack in one request — not a handful of retrieved chunks.`,
                  href: "/article/21#ask-panel",
                  cta: "Open the question box",
                },
                {
                  number: "02",
                  title: "Watch the answer mark the record",
                  body: "The milestones the answer touches light up on the timeline, and the shape of the answer opens as a map of cases, documents and ideas.",
                  href: "/article/21#timeline",
                  cta: "See the timeline",
                },
                {
                  number: "03",
                  title: "See what chunks miss",
                  body: "Toggle the split test: the same question with the whole record versus five 2,000-character excerpts chosen by keyword overlap.",
                  href: "#split-test",
                  cta: "Run the split test",
                },
              ].map((step) => (
                <Link
                  key={step.number}
                  href={step.href}
                  className="group flex flex-col justify-between border border-rule bg-paper-raised/45 p-5 transition-[border-color,background-color,transform] duration-150 hover:border-saffron hover:bg-paper-raised active:scale-[0.99]"
                >
                  <div>
                    <span className="font-mono text-[0.6rem] tracking-[0.12em] text-saffron">
                      {step.number}
                    </span>
                    <h3 className="mt-3 text-xl leading-tight transition-colors group-hover:text-saffron">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-ink-soft">
                      {step.body}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-faint transition-colors group-hover:text-saffron">
                    {step.cta}
                    <span aria-hidden>→</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section
        id="journey"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-5 pt-16 sm:px-8"
      >
        <Reveal>
          <div className="paper-panel overflow-hidden">
            <div className="grid md:grid-cols-[1.05fr_0.95fr]">
              <div className="p-7 sm:p-10 lg:p-12">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="eyebrow eyebrow-saffron">Article 21</span>
                  <span className="h-px w-8 bg-rule-strong" />
                  <span className="eyebrow">Part III · Fundamental Rights</span>
                </div>
                <blockquote className="mt-7 font-serif text-[1.7rem] leading-[1.3] text-ink sm:text-[2.05rem]">
                  &ldquo;No person shall be deprived of his life or personal
                  liberty except according to procedure established by
                  law.&rdquo;
                </blockquote>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft">
                  The text has not changed since 1950. What changed, again and
                  again, is what the words were understood to mean.
                </p>
                <Link
                  href="/article/21"
                  className="mt-8 inline-flex items-center gap-2 border-b border-saffron pb-1 text-sm font-medium text-saffron transition-colors hover:text-ink"
                >
                  Explore the journey
                  <span aria-hidden>→</span>
                </Link>
              </div>

              <div className="border-t border-rule bg-paper-deep/35 p-7 sm:p-10 md:border-l md:border-t-0 lg:p-12">
                <p className="eyebrow mb-5">Five milestones</p>
                <ol>
                  {article21.milestones.map((milestone) => (
                    <li key={milestone.slug}>
                      <Link
                        href={`/article/21/${milestone.slug}`}
                        className="group flex gap-5 border-b border-rule/80 py-3.5 last:border-b-0"
                      >
                        <span className="w-10 shrink-0 pt-1 font-mono text-[0.66rem] tracking-[0.08em] text-ink-faint">
                          {milestone.year}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-serif text-lg leading-snug transition-colors group-hover:text-saffron">
                            {milestone.caseName}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-ink-faint">
                            {milestone.headline}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 pt-16 sm:px-8">
        <Reveal>
          <ContextCompare pack={pack} />
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 pt-16 sm:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-3xl sm:text-4xl">Other fundamental rights</h2>
            <span className="eyebrow">Coming to the exhibit</span>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {otherArticles.map((article) => {
              const isOpen = article.number === "21";
              const content = (
                <>
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-serif text-3xl leading-none text-ink">
                      {article.number}
                    </span>
                    <span
                      className={
                        isOpen
                          ? "h-1.5 w-1.5 rounded-full bg-saffron"
                          : "h-1.5 w-1.5 rounded-full bg-rule-strong"
                      }
                    />
                  </span>
                  <span className="mt-5 block text-xs leading-snug text-ink-soft">
                    {article.title}
                  </span>
                  <span
                    className={`mt-3 block font-mono text-[0.56rem] font-semibold uppercase tracking-[0.14em] ${
                      isOpen ? "text-saffron" : "text-ink-faint"
                    }`}
                  >
                    {article.status}
                  </span>
                </>
              );

              return isOpen ? (
                <Link
                  key={article.number}
                  href="/article/21"
                  className="group border border-rule bg-paper-raised/70 p-4 transition-[border-color,transform] duration-150 hover:border-saffron active:scale-[0.98]"
                >
                  {content}
                </Link>
              ) : (
                <div
                  key={article.number}
                  aria-disabled="true"
                  className="border border-rule/70 bg-paper/40 p-4 opacity-75"
                >
                  {content}
                </div>
              );
            })}
          </div>
          <p className="mt-4 max-w-2xl text-xs leading-relaxed text-ink-faint">
            Only Article 21 is fully researched in this build. The others are
            placeholders, not promises.
          </p>
        </Reveal>
      </section>
    </div>
  );
}
