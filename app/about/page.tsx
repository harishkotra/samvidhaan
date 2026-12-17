import type { Metadata } from "next";
import Link from "next/link";
import { loadContextPack, formatCompactNumber } from "@/lib/context/pack";
import { ContextCompare } from "@/components/context/context-compare";

export const metadata: Metadata = {
  title: "The method",
  description:
    "Why SAMVIDHAN sends the complete Article 21 context pack to Savant in one request, and how that compares with a retrieval baseline.",
};

export default async function AboutPage() {
  const pack = await loadContextPack();

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
      <p className="eyebrow eyebrow-saffron">The method</p>
      <h1 className="mt-3 max-w-4xl text-4xl sm:text-5xl">
        One request, not a retrieval pipeline.
      </h1>

      <div className="editorial mt-8 max-w-3xl space-y-5">
        <p className="drop-cap">
          Most RAG systems decide what the model is allowed to see before it
          sees the question. A chunker splits the archive, a retriever picks a
          handful of passages, and the model answers from what happened to
          match. That works for finding a sentence. It is a poor way to notice
          that a 1950 holding and a 2017 opinion are talking about the same
          idea from opposite sides of a 500-page record.
        </p>
        <p>
          SAMVIDHAN makes the opposite bet. The curated Article 21 pack —{" "}
          {formatCompactNumber(pack.totalCharacters)} characters across{" "}
          {pack.ingestedDocuments} documents and {pack.totalPages} pages — goes
          to Savant 1.4 in one request. The model sees the whole record at
          once. The interface makes that visible, instead of hiding it behind a
          chat box.
        </p>
      </div>

      <div className="mt-12">
        <ContextCompare pack={pack} />
      </div>

      <section className="mt-14 grid gap-8 border-t border-rule pt-8 md:grid-cols-2">
        <div>
          <p className="eyebrow eyebrow-saffron">How answers are made</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Savant reads the complete curated context pack in a single request:
            constitutional text, milestone chapters, document metadata and all
            ingested document text. No retrieval pipeline decides what it is
            allowed to see first. The answer comes back as structured data, and
            every citation is checked against the corpus before it is rendered.
          </p>
        </div>
        <div>
          <p className="eyebrow eyebrow-saffron">What it refuses to do</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            It does not invent judgments, quotations or paragraph numbers. Where
            the corpus has no text, the interface says so and links to the
            official source at document level. When Savant is unavailable, the
            fallback is clearly labelled as pre-authored, not model output.
          </p>
        </div>
      </section>

      <section className="mt-12 border-t border-rule pt-8">
        <p className="eyebrow eyebrow-saffron">The evaluation</p>
        <h2 className="mt-2 text-3xl">
          Does whole context actually help?
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-soft">
          Six questions, both arms, same model and prompt. The baseline gets
          five top-scoring 2,000-character excerpts instead of the full
          document pack. Scoring covers source accuracy, completeness,
          chronology and attribution.
        </p>

        <div className="mt-7 overflow-x-auto border border-rule bg-paper-raised/55">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule">
                <th className="px-4 py-3 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.13em] text-ink-faint">
                  Question
                </th>
                <th className="px-4 py-3 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.13em] text-ink-faint">
                  Full context
                </th>
                <th className="px-4 py-3 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.13em] text-ink-faint">
                  Retrieval
                </th>
                <th className="px-4 py-3 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.13em] text-ink-faint">
                  Result
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Evolution across all milestones", "12", "12", "Tie"],
                ["Conflicting opinions on privacy", "12", "11", "Full"],
                ["Maneka Gandhi → Puttaswamy", "12", "12", "Tie"],
                ["Text vs. later interpretation", "12", "11", "Full"],
                ["Three distant documents at once", "12", "12", "Tie"],
                ["Then / Now: privacy in 1962 vs. 2017", "12", "11", "Full"],
              ].map(([question, full, baseline, result]) => (
                <tr key={question} className="border-b border-rule last:border-b-0">
                  <td className="px-4 py-3 text-ink-soft">{question}</td>
                  <td className="px-4 py-3 font-mono text-xs text-ink">{full}</td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-soft">
                    {baseline}
                  </td>
                  <td
                    className={`px-4 py-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] ${
                      result === "Full" ? "text-saffron" : "text-ink-faint"
                    }`}
                  >
                    {result}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-rule-strong bg-paper/40">
                <td className="px-4 py-3 font-semibold text-ink">Total</td>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">
                  72 / 72
                </td>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-ink-soft">
                  69 / 72
                </td>
                <td className="px-4 py-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-saffron">
                  3 wins · 3 ties
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <p className="mt-4 max-w-3xl text-[0.68rem] leading-relaxed text-ink-faint">
          The baseline is not weak: both arms receive all five curated milestone
          chapters; only the document text differs. Whole context buys depth on
          detail-heavy questions, not automatic citation precision. Full
          results are in <span className="font-mono text-[0.65rem] text-ink-soft">docs/EVALUATION.md</span> in the repository.
        </p>
      </section>

      <section className="mt-12 border-t border-rule pt-8">
        <p className="eyebrow eyebrow-saffron">The stack</p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
          Next.js and TypeScript, Tailwind CSS, Framer Motion, a server-side
          Savant integration, and typed data modules for the corpus. The API key
          never reaches the browser. Voice input runs on-device through Voz; only
          the final transcript reaches Savant.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link href="/article/21#ask-panel" className="btn-primary">
            Ask the archive
            <span aria-hidden>→</span>
          </Link>
          <Link href="/sources" className="btn-secondary">
            Inspect the context pack
          </Link>
        </div>
      </section>
    </div>
  );
}
