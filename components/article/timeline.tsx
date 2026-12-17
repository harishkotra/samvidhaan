"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Milestone } from "@/data/types";
import { cn } from "@/lib/utils";

type TimelineProps = {
  articleSlug: string;
  milestones: Milestone[];
  active: string | null;
  highlights: string[];
  onSelect: (slug: string) => void;
};

const kindLabel: Record<Milestone["kind"], string> = {
  judgment: "Landmark judgment",
  "constitutional-text": "Constitutional text",
  amendment: "Amendment",
  "open-chapter": "Open chapter",
};

export function Timeline({
  articleSlug,
  milestones,
  active,
  highlights,
  onSelect,
}: TimelineProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const activeIndex = useMemo(() => {
    const index = milestones.findIndex((m) => m.slug === active);
    return index === -1 ? 0 : index;
  }, [active, milestones]);

  const progress =
    milestones.length > 1
      ? (activeIndex / (milestones.length - 1)) * 100
      : 0;

  return (
    <div id="timeline" className="scroll-mt-24">
      <div className="sticky top-[57px] z-30 -mx-5 border-b border-rule/70 bg-paper/90 px-5 py-3 backdrop-blur-xl supports-[backdrop-filter]:bg-paper/75 sm:-mx-0 sm:px-0">
        <div className="flex items-baseline justify-between gap-3">
          <span className="eyebrow">The timeline</span>
          <span className="font-mono text-[0.6rem] tracking-[0.12em] text-ink-faint">
            {active ? milestones[activeIndex]?.year : "1950–2026"}
          </span>
        </div>
        <div className="relative mb-4 mt-4">
          <div className="absolute left-0 right-0 top-[5px] h-px bg-rule" />
          <motion.div
            className="absolute left-0 top-[5px] h-px bg-saffron"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", bounce: 0, duration: 0.5 }
            }
          />
          <div className="relative flex justify-between">
            {milestones.map((milestone) => {
              const isActive = active === milestone.slug;
              const isHighlighted = highlights.includes(milestone.slug);
              return (
                <button
                  key={milestone.slug}
                  type="button"
                  onClick={() => onSelect(milestone.slug)}
                  className="group flex min-w-10 flex-col items-center gap-2 py-1"
                  aria-label={`Jump to ${milestone.year}: ${milestone.caseName}`}
                  aria-pressed={isActive}
                >
                  <span
                    className={cn(
                      "block h-[11px] w-[11px] rounded-full border transition-[background-color,border-color,box-shadow,transform] duration-300 group-active:scale-90",
                      isActive
                        ? "border-saffron bg-saffron shadow-[0_0_0_4px_rgba(178,58,43,0.12)]"
                        : isHighlighted
                          ? "border-saffron bg-saffron-wash ring-4 ring-saffron/15"
                          : "border-rule-strong bg-paper group-hover:border-saffron",
                    )}
                  />
                  <span
                    className={cn(
                      "font-mono text-[0.56rem] tracking-[0.08em] transition-colors sm:text-[0.62rem]",
                      isActive || isHighlighted
                        ? "text-saffron"
                        : "text-ink-faint group-hover:text-ink",
                    )}
                  >
                    {milestone.year}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ol className="mt-8">
        {milestones.map((milestone) => {
          const isHighlighted = highlights.includes(milestone.slug);
          const isActive = active === milestone.slug;
          const isOpen = milestone.status === "open";
          const isExpanded = expanded === milestone.slug;

          return (
            <li
              key={milestone.slug}
              id={`milestone-${milestone.slug}`}
              className="grid scroll-mt-40 grid-cols-[2.7rem_1fr] gap-4 sm:grid-cols-[4.5rem_1fr] sm:gap-6"
            >
              <div className="pt-5 text-right font-mono text-[0.62rem] tracking-[0.08em] text-ink-faint sm:text-[0.68rem]">
                {milestone.year}
              </div>

              <div className="relative border-l border-rule pb-10 pl-6 last:pb-4 sm:pl-8">
                <span
                  aria-hidden
                  className={cn(
                    "absolute -left-[5px] top-6 block h-[9px] w-[9px] rounded-full border transition-[background-color,border-color,box-shadow] duration-300",
                    isHighlighted
                      ? "border-saffron bg-saffron shadow-[0_0_0_5px_rgba(178,58,43,0.16)]"
                      : isActive
                        ? "border-saffron bg-saffron"
                        : "border-rule-strong bg-paper",
                  )}
                />

                <motion.article
                  layout={!reduceMotion}
                  className={cn(
                    "-mx-1 border p-4 transition-[border-color,background-color,box-shadow] duration-300 sm:p-5",
                    isHighlighted
                      ? "border-saffron/45 bg-saffron-wash/25 shadow-[0_18px_40px_-36px_rgba(178,58,43,0.55)]"
                      : isActive
                        ? "border-rule-strong bg-paper-raised/75"
                        : "border-transparent bg-transparent hover:border-rule hover:bg-paper-raised/55",
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span
                      className={cn(
                        "eyebrow",
                        isHighlighted && "eyebrow-saffron",
                      )}
                    >
                      {milestone.dateLabel} · {kindLabel[milestone.kind]}
                    </span>
                    {milestone.citation ? (
                      <span className="font-mono text-[0.56rem] tracking-[0.08em] text-ink-faint">
                        {milestone.citation}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2 text-[1.45rem] leading-tight sm:text-2xl">
                    {milestone.caseName}
                  </h3>
                  <p className="mt-1.5 font-serif text-base italic text-saffron sm:text-lg">
                    {milestone.headline}
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
                    {milestone.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                    <Link
                      href={`/article/${articleSlug}/${milestone.slug}`}
                      className="link-underline font-medium text-ink"
                    >
                      Read the chapter
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded(isExpanded ? null : milestone.slug)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 text-ink-faint transition-colors hover:text-saffron"
                    >
                      Why it matters
                      <span
                        aria-hidden
                        className={cn(
                          "font-serif text-base leading-none transition-transform duration-200",
                          isExpanded && "rotate-45",
                        )}
                      >
                        +
                      </span>
                    </button>
                    {isHighlighted ? (
                      <span className="seal">
                        <span className="h-1 w-1 rounded-full bg-saffron" />
                        Cited in this answer
                      </span>
                    ) : null}
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded ? (
                      <motion.div
                        key="content"
                        initial={
                          reduceMotion ? false : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          reduceMotion ? undefined : { height: 0, opacity: 0 }
                        }
                        transition={{
                          type: "spring",
                          bounce: 0,
                          duration: 0.38,
                        }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 border-l-2 border-saffron/40 pl-4 text-sm leading-relaxed text-ink-soft">
                          {milestone.whyItMatters}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>

                  {isOpen ? (
                    <p className="mt-4 inline-flex items-center gap-2 border border-dashed border-rule-strong px-3 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.14em] text-ink-faint">
                      Open chapter · awaiting verified sources
                    </p>
                  ) : null}
                </motion.article>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
