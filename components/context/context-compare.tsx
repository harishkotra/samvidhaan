"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ContextPack } from "@/lib/context/types";
import { formatCompactNumber, formatNumber } from "@/lib/context/types";
import { cn } from "@/lib/utils";

type Mode = "full" | "retrieval";

export function ContextCompare({
  pack,
  compact = false,
}: {
  pack: ContextPack;
  compact?: boolean;
}) {
  const [mode, setMode] = useState<Mode>("full");
  const reduceMotion = useReducedMotion();
  const full = mode === "full";
  const characters = full ? pack.totalCharacters : pack.retrievalCharacters;
  const share = full
    ? 100
    : Math.max(pack.retrievalShare * 100, 0.35);

  const stats = full
    ? [
        { value: String(pack.ingestedDocuments), label: "documents" },
        { value: formatNumber(pack.totalPages), label: "pages" },
        { value: formatCompactNumber(pack.totalCharacters), label: "characters" },
        { value: "1", label: "request" },
      ]
    : [
        { value: "5", label: "excerpts" },
        { value: "2,000", label: "chars each" },
        { value: "0.35%", label: "of the pack" },
        { value: "0", label: "whole documents" },
      ];

  return (
    <section
      id="split-test"
      className={cn(
        "scroll-mt-24",
        compact ? "paper-panel p-5 sm:p-6" : "border-y border-rule py-10",
      )}
      aria-labelledby="split-test-title"
    >
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="eyebrow eyebrow-saffron">The split test</p>
          <h2
            id="split-test-title"
            className={cn(
              "mt-2",
              compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl",
            )}
          >
            What a chunk cannot see.
          </h2>
          {!compact ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              A retrieval baseline sees five 2,000-character excerpts chosen by
              keyword overlap. SAMVIDHAN sends the whole curated record in one
              request, so distant documents can contradict each other in the
              same room.
            </p>
          ) : null}
        </div>

        <div
          className="relative grid grid-cols-2 border border-rule bg-paper-raised/70 p-1"
          role="group"
          aria-label="Choose what the model sees"
        >
          {(
            [
              { id: "full", label: "Whole context" },
              { id: "retrieval", label: "5 excerpts" },
            ] as const
          ).map((option) => {
            const active = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(option.id)}
                className={cn(
                  "relative z-10 min-h-9 px-3.5 text-xs font-semibold transition-colors duration-150",
                  active ? "text-paper-raised" : "text-ink-soft hover:text-ink",
                )}
              >
                {active && !reduceMotion ? (
                  <motion.span
                    layoutId="context-compare-pill"
                    className="absolute inset-0 -z-10 bg-ink"
                    transition={{ type: "spring", bounce: 0, duration: 0.32 }}
                  />
                ) : active ? (
                  <span className="absolute inset-0 -z-10 bg-ink" />
                ) : null}
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={cn("mt-7 grid gap-5", !compact && "lg:grid-cols-[1.15fr_0.85fr]")}>
        <div className="border border-rule bg-paper-raised/60 p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-4">
            <p className="eyebrow">
              {full ? "One request" : "Retrieval baseline"}
            </p>
            <p className="font-mono text-[0.65rem] tracking-[0.08em] text-ink">
              {formatNumber(characters)} chars
            </p>
          </div>

          <div className="mt-4 h-14 overflow-hidden rounded-[2px] border border-rule bg-paper-deep/70">
            <motion.div
              className={cn(
                "h-full",
                full ? "bg-ink" : "bg-saffron",
              )}
              initial={false}
              animate={{ width: `${share}%` }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", bounce: 0, duration: 0.5 }
              }
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-4 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint">
            <span>
              {full
                ? "The complete curated record"
                : `${pack.retrievalCharacters.toLocaleString("en-IN")} chars = 0.35% of the pack`}
            </span>
            <span>{full ? "100%" : "0.35%"}</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-rule pt-4 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-2xl leading-none text-ink">
                  {stat.value}
                </p>
                <p className="mono-label mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between border border-rule bg-paper/50 p-4 sm:p-5">
          <div>
            <p className="eyebrow">
              {full ? "What that makes possible" : "What that costs"}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={mode}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                className="mt-3 font-serif text-lg leading-relaxed text-ink sm:text-xl"
              >
                {full
                  ? "The model can put Kharak Singh's 1962 majority beside Puttaswamy's 2017 opinions — and see which one overruled the other."
                  : "Five excerpts can find a passage that mentions the question. They cannot guarantee that the passage which contradicts it is in the room."}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mt-5 border-t border-rule pt-3">
            <p className="text-[0.68rem] leading-relaxed text-ink-faint">
              {full
                ? "One request, no retrieval step. Every citation is still checked against the corpus before it renders."
                : "The baseline gets the same milestones and prompt. Only the document text is replaced by five excerpts."}
            </p>
          </div>
        </div>
      </div>

      {!compact ? (
        <div className="mt-7 grid gap-4 border-t border-rule pt-5 sm:grid-cols-3">
          <div>
            <p className="font-serif text-3xl leading-none text-ink">72 / 72</p>
            <p className="mono-label mt-1.5">Full context score</p>
          </div>
          <div>
            <p className="font-serif text-3xl leading-none text-ink">69 / 72</p>
            <p className="mono-label mt-1.5">Retrieval baseline</p>
          </div>
          <div>
            <p className="font-serif text-3xl leading-none text-saffron">
              3 wins · 3 ties
            </p>
            <p className="mono-label mt-1.5">Across six questions</p>
          </div>
        </div>
      ) : null}

      <p className="mt-4 max-w-3xl text-[0.68rem] leading-relaxed text-ink-faint">
        Measured on six questions, scored on accuracy, completeness, chronology
        and attribution. The baseline is strong; whole context buys depth on
        detail-heavy questions, not automatic citation precision.
      </p>
    </section>
  );
}
