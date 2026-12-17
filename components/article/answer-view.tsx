"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import type { Milestone } from "@/data/types";
import type { AskResponse } from "@/lib/savant/schema";
import type { ContextPack } from "@/lib/context/types";
import { formatCompactNumber } from "@/lib/context/types";
import { cn } from "@/lib/utils";

function slugForCase(
  entry: { year: number; case: string },
  milestones: Milestone[],
): string | undefined {
  const byYear = milestones.find((milestone) => milestone.year === entry.year);
  if (byYear) return byYear.slug;

  const name = entry.case.toLowerCase();
  return milestones.find((milestone) => {
    const full = milestone.caseName.toLowerCase();
    return full.includes(name) || name.includes(full.split(" v. ")[0]);
  })?.slug;
}

function SectionLabel({
  children,
  count,
}: {
  children: ReactNode;
  count?: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="eyebrow">{children}</span>
      <span className="h-px flex-1 bg-rule" aria-hidden />
      {typeof count === "number" ? (
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-ink-faint">
          {count}
        </span>
      ) : null}
    </div>
  );
}

function Disclosure({
  title,
  count,
  children,
  open,
}: {
  title: string;
  count: number;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open} className="group border-t border-rule pt-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <span className="eyebrow">
          {title} · {count}
        </span>
        <span
          aria-hidden
          className="font-serif text-lg leading-none text-ink-faint transition-transform duration-200 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

export function AnswerView({
  response,
  milestones,
  onSelectMilestone,
  onOpenMap,
  question,
  pack,
}: {
  response: AskResponse;
  milestones: Milestone[];
  onSelectMilestone: (slug: string) => void;
  onOpenMap?: () => void;
  question: string;
  pack?: ContextPack;
}) {
  const reduceMotion = useReducedMotion();
  const answer = response.answer;
  const citations = response.citations.filter((c) => c.status !== "dropped");
  const dropped = response.citations.filter((c) => c.status === "dropped").length;
  const verified = citations.filter((c) => c.status === "verified").length;
  const documentOnly = citations.filter(
    (c) => c.status === "document-only",
  ).length;

  const modeLabel =
    response.mode === "savant"
      ? "Savant · full context"
      : response.mode === "archival"
        ? "Archival answer"
        : "Companion offline";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", bounce: 0, duration: 0.5 }}
      className="space-y-7"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          <p className="eyebrow">You asked</p>
          <p className="mt-2 font-serif text-xl leading-snug text-ink sm:text-2xl">
            {question}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[0.56rem] font-semibold uppercase tracking-[0.14em]",
              response.mode === "savant"
                ? "border-saffron/40 bg-saffron-wash/40 text-saffron"
                : "border-rule-strong text-ink-faint",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                response.mode === "savant" ? "bg-saffron" : "bg-rule-strong",
              )}
            />
            {modeLabel}
          </span>
          {citations.length && onOpenMap ? (
            <button
              type="button"
              onClick={onOpenMap}
              className="border border-rule px-2.5 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.14em] text-ink-faint transition-colors hover:border-saffron hover:text-saffron"
            >
              Open map ↑
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-rule py-3">
        <span className="inline-flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-moss">
          <span className="h-1.5 w-1.5 rounded-full bg-moss" />
          1 request
        </span>
        {pack ? (
          <>
            <span className="mono-label">
              {formatCompactNumber(pack.totalCharacters)} chars read
            </span>
            <span className="mono-label">
              {pack.ingestedDocuments} documents
            </span>
            <span className="mono-label">0 retrieval steps</span>
          </>
        ) : null}
        {citations.length ? (
          <a
            href="#answer-sources"
            className="ml-auto font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint transition-colors hover:text-saffron"
          >
            {citations.length} source{citations.length === 1 ? "" : "s"} ↓
          </a>
        ) : null}
      </div>

      {response.notice ? (
        <p className="border-l-2 border-rule-strong pl-3 text-[0.7rem] leading-relaxed text-ink-faint">
          {response.notice}
        </p>
      ) : null}

      <div>
        <SectionLabel>The answer</SectionLabel>
        <p className="mt-3 font-serif text-[1.18rem] leading-[1.7] text-ink sm:text-[1.25rem]">
          {answer.answer}
        </p>
      </div>

      <div>
        <SectionLabel>The thread</SectionLabel>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
          {answer.historical_context}
        </p>
      </div>

      {answer.milestones.length > 0 ? (
        <div>
          <SectionLabel count={answer.milestones.length}>
            On the timeline
          </SectionLabel>
          <div className="mt-3 flex flex-wrap gap-2">
            {answer.milestones.map((entry, index) => {
              const slug = slugForCase(entry, milestones);
              return slug ? (
                <button
                  key={`${entry.year}-${index}`}
                  type="button"
                  onClick={() => onSelectMilestone(slug)}
                  className="inline-flex items-center gap-2 border border-rule bg-paper-raised/75 px-2.5 py-1.5 text-[0.7rem] text-ink-soft transition-[border-color,color,transform] duration-150 hover:border-saffron hover:text-saffron active:scale-[0.98]"
                  title={entry.relevance}
                >
                  <span className="font-mono text-[0.58rem] text-saffron">
                    {entry.year}
                  </span>
                  {entry.case}
                </button>
              ) : (
                <span
                  key={`${entry.year}-${index}`}
                  className="inline-flex items-center gap-2 border border-dashed border-rule px-2.5 py-1.5 text-[0.7rem] text-ink-faint"
                  title={entry.relevance}
                >
                  <span className="font-mono text-[0.58rem]">{entry.year}</span>
                  {entry.case}
                </span>
              );
            })}
          </div>
        </div>
      ) : null}

      {answer.connections.length > 0 ? (
        <Disclosure
          title="Connections"
          count={answer.connections.length}
          open={answer.connections.length <= 2}
        >
          <ul className="space-y-3">
            {answer.connections.map((connection, index) => (
              <li key={index} className="text-xs leading-relaxed sm:text-[0.78rem]">
                <span className="font-medium text-ink">{connection.from}</span>
                <span className="mx-2 text-saffron" aria-hidden>
                  →
                </span>
                <span className="font-medium text-ink">{connection.to}</span>
                <span className="mt-1 block text-ink-faint">
                  {connection.relationship}
                </span>
              </li>
            ))}
          </ul>
        </Disclosure>
      ) : null}

      {answer.judicial_disagreements.length > 0 ? (
        <Disclosure
          title="Judges disagreed"
          count={answer.judicial_disagreements.length}
        >
          <ul className="space-y-2.5">
            {answer.judicial_disagreements.map((item, index) => (
              <li
                key={index}
                className="flex gap-2.5 text-xs leading-relaxed text-ink-soft sm:text-[0.78rem]"
              >
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-saffron" />
                {item}
              </li>
            ))}
          </ul>
        </Disclosure>
      ) : null}

      {answer.unsettled_questions.length > 0 ? (
        <Disclosure
          title="Still unsettled"
          count={answer.unsettled_questions.length}
        >
          <ul className="space-y-2.5">
            {answer.unsettled_questions.map((item, index) => (
              <li
                key={index}
                className="flex gap-2.5 text-xs leading-relaxed text-ink-soft sm:text-[0.78rem]"
              >
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rule-strong" />
                {item}
              </li>
            ))}
          </ul>
        </Disclosure>
      ) : null}

      <section
        id="answer-sources"
        className="scroll-mt-24 border-t border-rule pt-4"
      >
        <SectionLabel count={citations.length}>Sources</SectionLabel>
        {citations.length ? (
          <>
            <p className="mt-2 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-ink-faint">
              {verified} verified · {documentOnly} document-level
              {dropped > 0 ? ` · ${dropped} withheld` : ""}
            </p>
            <ol className="mt-3 space-y-3">
              {citations.map((citation, index) => (
                <li
                  key={index}
                  className="flex gap-3 text-xs leading-relaxed sm:text-[0.78rem]"
                >
                  <span className="mt-0.5 shrink-0 font-mono text-[0.6rem] text-saffron">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    {citation.localPdf || citation.sourceUrl ? (
                      <a
                        href={citation.localPdf ?? citation.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="link-underline font-medium text-ink"
                      >
                        {citation.shortTitle ?? citation.document}
                        {citation.paragraph ? `, ¶ ${citation.paragraph}` : ""}
                        {citation.page ? `, p. ${citation.page}` : ""}
                        <span aria-hidden className="ml-1 text-ink-faint">
                          ↗
                        </span>
                      </a>
                    ) : (
                      <span className="text-ink-soft">{citation.document}</span>
                    )}
                    {citation.status === "verified" ? (
                      <span className="ml-2 border border-moss/30 bg-moss/10 px-1.5 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.12em] text-moss">
                        verified
                      </span>
                    ) : null}
                    {citation.note ? (
                      <span className="mt-1 block text-[0.65rem] text-ink-faint">
                        {citation.note}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="mt-3 text-xs text-ink-faint">
            No source could be attached to this answer.
          </p>
        )}
        {dropped > 0 ? (
          <p className="mt-3 text-[0.65rem] leading-relaxed text-ink-faint">
            {dropped} citation{dropped === 1 ? "" : "s"} withheld because the
            source could not be matched to the corpus.
          </p>
        ) : null}
      </section>
    </motion.div>
  );
}
