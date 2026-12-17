"use client";

import { useState } from "react";
import type { Milestone } from "@/data/types";

export function ThenNow({ milestones }: { milestones: Milestone[] }) {
  const options = milestones.filter((milestone) => milestone.status !== "open");
  const [left, setLeft] = useState(
    options.find((m) => m.slug === "kharak-singh")?.slug ?? options[0]?.slug,
  );
  const [right, setRight] = useState(
    options.find((m) => m.slug === "puttaswamy")?.slug ??
      options[options.length - 1]?.slug,
  );

  const leftMilestone = milestones.find((m) => m.slug === left);
  const rightMilestone = milestones.find((m) => m.slug === right);

  if (!leftMilestone || !rightMilestone) return null;

  function swap() {
    setLeft(right);
    setRight(left);
  }

  return (
    <section className="mt-16 scroll-mt-24" id="then-now">
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-rule pt-8">
        <div>
          <p className="eyebrow eyebrow-saffron">Then / Now</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">
            The same question, two moments.
          </h2>
        </div>
        <p className="max-w-xs text-xs leading-relaxed text-ink-faint">
          Choose two milestones to see how the constitutional question looked
          before and after the interpretation moved.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {[
          { label: "Then", slug: left, set: setLeft, milestone: leftMilestone },
          { label: "Now", slug: right, set: setRight, milestone: rightMilestone },
        ].map(({ label, slug, set, milestone }) => (
          <article
            key={label}
            className="relative border border-rule bg-paper-raised/55 p-6 transition-colors hover:border-rule-strong"
          >
            <span
              aria-hidden
              className="absolute right-5 top-4 font-serif text-[3.4rem] leading-none text-rule-strong/45"
            >
              {label === "Then" ? "I" : "II"}
            </span>
            <p className="eyebrow">{label}</p>
            <label className="mt-4 block">
              <span className="sr-only">Choose a milestone for {label}</span>
              <select
                value={slug}
                onChange={(event) => set(event.target.value)}
                className="w-full border-b border-rule-strong bg-transparent pb-2 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-ink-soft outline-none transition-colors hover:border-saffron focus:border-saffron"
              >
                {options.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.year} · {option.caseName}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-6 font-serif text-5xl leading-none text-saffron">
              {milestone.year}
            </p>
            <h3 className="mt-2 text-xl leading-tight">
              {milestone.caseName}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {milestone.summary}
            </p>
            <p className="mt-4 border-l-2 border-saffron/40 pl-3 text-xs leading-relaxed text-ink-faint">
              {milestone.changed}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={swap}
          className="inline-flex items-center gap-2 border border-rule bg-paper-raised/60 px-3 py-2 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-ink-faint transition-[border-color,color,transform] duration-150 hover:border-saffron hover:text-saffron active:scale-[0.97]"
        >
          <span aria-hidden>⇄</span>
          Swap then and now
        </button>
      </div>
    </section>
  );
}
