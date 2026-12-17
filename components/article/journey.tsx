"use client";

import { useState } from "react";
import type { Article } from "@/data/types";
import type { AskResponse } from "@/lib/savant/schema";
import type { ContextPack } from "@/lib/context/types";
import { formatCompactNumber, formatNumber } from "@/lib/context/types";
import { Timeline } from "./timeline";
import { AskPanel } from "./ask-panel";
import { AnswerMap } from "./answer-map";
import { ThenNow } from "./then-now";
import { ContextTape } from "@/components/context/context-tape";
import { CompleteRecord } from "@/components/context/complete-record";
import { ContextCompare } from "@/components/context/context-compare";

export function Journey({
  article,
  pack,
  initialQuestion,
}: {
  article: Article;
  pack: ContextPack;
  initialQuestion?: string;
}) {
  const [highlights, setHighlights] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [map, setMap] = useState<{
    response: AskResponse;
    question: string;
  } | null>(null);

  function scrollBehavior(): ScrollBehavior {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
  }

  function openMap() {
    document
      .getElementById("answer-map")
      ?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  }

  function goToMilestone(slug: string) {
    setActive(slug);
    document
      .getElementById(`milestone-${slug}`)
      ?.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
  }

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-10 sm:px-8">
      <header className="pt-10 sm:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="eyebrow">Article 21 · Featured journey</span>
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-ink-faint">
            1950 → 2026
          </span>
        </div>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <div className="flex items-start gap-4 sm:gap-6">
              <span
                aria-hidden
                className="font-serif text-[4.6rem] leading-[0.78] text-saffron sm:text-[6rem]"
              >
                21
              </span>
              <h1 className="mt-1 max-w-2xl text-[2.25rem] leading-[1.04] sm:text-5xl">
                Protection of life and personal liberty
              </h1>
            </div>
            <p className="editorial mt-7 max-w-2xl">{article.intro}</p>
          </div>

          <blockquote className="border-l-2 border-saffron/40 pl-5">
            <p className="eyebrow">The text · unchanged since 1950</p>
            <p className="mt-3 font-serif text-xl leading-snug text-ink">
              &ldquo;{article.text}&rdquo;
            </p>
            <p className="mt-3 text-xs leading-relaxed text-ink-faint">
              {article.textNote}
            </p>
          </blockquote>
        </div>

        <div className="mt-10 border border-rule bg-paper-raised/55 p-5 sm:p-6">
          <ContextTape documents={pack.documents} />
          <div className="mt-4 grid gap-3 border-t border-rule pt-4 sm:grid-cols-4">
            {[
              { value: String(pack.ingestedDocuments), label: "documents read" },
              { value: formatNumber(pack.totalPages), label: "pages" },
              { value: formatCompactNumber(pack.totalCharacters), label: "characters" },
              { value: "0", label: "retrieval steps" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-2xl leading-none text-ink">
                  {stat.value}
                </p>
                <p className="mono-label mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-12">
        <AskPanel
          suggestedQuestions={article.suggestedQuestions}
          milestones={article.milestones}
          selectedMilestone={active}
          onHighlights={setHighlights}
          onSelectMilestone={goToMilestone}
          pack={pack}
          onResponse={(response, question) => setMap({ response, question })}
          onOpenMap={openMap}
          initialQuestion={initialQuestion}
        />
      </div>

      {map ? (
        <AnswerMap
          response={map.response}
          question={map.question}
          milestones={article.milestones}
          onSelectMilestone={goToMilestone}
          onDismiss={() => setMap(null)}
        />
      ) : null}

      <section className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
        <Timeline
          articleSlug={article.slug}
          milestones={article.milestones}
          active={active}
          highlights={highlights}
          onSelect={goToMilestone}
        />

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <CompleteRecord pack={pack} variant="compact" />
          <div className="border border-rule bg-paper/45 p-5">
            <p className="eyebrow">How to read this page</p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Ask a question above. The milestones it touches will light up
              here, and the answer map will show the connections the model drew
              between them.
            </p>
            <a
              href="#ask-panel"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-saffron transition-colors hover:text-ink"
            >
              Back to the question
              <span aria-hidden>↑</span>
            </a>
          </div>
        </aside>
      </section>

      <ThenNow milestones={article.milestones} />

      <div className="mt-16">
        <ContextCompare pack={pack} />
      </div>
    </div>
  );
}
