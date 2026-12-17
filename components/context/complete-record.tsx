"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ContextPack } from "@/lib/context/types";
import { formatCompactNumber, formatNumber } from "@/lib/context/types";
import { cn } from "@/lib/utils";

const DOC_COLORS: Record<string, string> = {
  "constitution-of-india": "#c99a4b",
  "gopalan-1950": "#4f8574",
  "maneka-gandhi-1978": "#cf5a48",
  "puttaswamy-2017": "#6e91b0",
};

function docColor(id: string) {
  return DOC_COLORS[id] ?? "#b78332";
}

export function CompleteRecord({
  pack,
  variant = "hero",
}: {
  pack: ContextPack;
  variant?: "hero" | "compact" | "full";
}) {
  const reduceMotion = useReducedMotion();
  const night = variant === "hero";
  const maxCharacters = Math.max(
    ...pack.ingested.map((document) => document.characters),
    1,
  );

  if (variant === "compact") {
    return (
      <div className="paper-panel p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow eyebrow-saffron">The context pack</p>
            <p className="mt-1.5 font-serif text-xl leading-tight">
              The complete record
            </p>
          </div>
          <span className="seal">1 request</span>
        </div>

        <div className="mt-5 space-y-4">
          {pack.ingested.map((document, index) => (
            <div key={document.id}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 truncate text-xs font-medium text-ink">
                  {document.shortTitle}
                </p>
                <p className="shrink-0 font-mono text-[0.58rem] tracking-[0.08em] text-ink-faint">
                  {formatCompactNumber(document.characters)}
                </p>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-[1px] bg-rule/60">
                <motion.div
                  className="h-full origin-left"
                  style={{
                    backgroundColor: docColor(document.id),
                    width: `${(document.characters / maxCharacters) * 100}%`,
                  }}
                  animate={reduceMotion ? undefined : { scaleX: [0.9, 1] }}
                  transition={{
                    type: "spring",
                    bounce: 0,
                    duration: 0.6,
                    delay: index * 0.07,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-rule pt-3">
          <span className="mono-label">
            {pack.ingestedDocuments} docs · {formatNumber(pack.totalPages)} pp
          </span>
          <span className="font-mono text-[0.62rem] tracking-[0.08em] text-ink">
            {formatCompactNumber(pack.totalCharacters)} chars
          </span>
        </div>
        <p className="mt-2 text-[0.65rem] leading-relaxed text-ink-faint">
          Sent to Savant 1.4 as one request. No retrieval step decides what it
          sees.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden p-6 sm:p-7",
        night ? "night-panel" : "paper-panel",
      )}
    >
      {night ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-40 grid-paper"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(239,230,211,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(239,230,211,0.055) 1px, transparent 1px)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brass/10 blur-3xl"
          />
        </>
      ) : null}

      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p
              className={cn(
                "eyebrow",
                night ? "text-brass" : "eyebrow-saffron",
              )}
            >
              {night ? "The contextmaxxing instrument" : "The context pack"}
            </p>
            <h2
              className={cn(
                "mt-2 font-serif leading-[1.05]",
                night ? "text-night-text" : "text-ink",
                night ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl",
              )}
            >
              The complete record.
            </h2>
            <p
              className={cn(
                "mt-2 max-w-md text-sm leading-relaxed",
                night ? "text-night-muted" : "text-ink-soft",
              )}
            >
              Everything Savant reads for a question, in one request.
            </p>
          </div>
          <span className={cn("seal", night ? "seal-dark" : "seal")}>
            <span
              aria-hidden
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                night ? "bg-brass" : "bg-saffron",
              )}
            />
            1 request
          </span>
        </div>

        <div
          className={cn(
            "mt-7 space-y-5",
            variant === "full" && "mt-8 space-y-6",
          )}
        >
          {pack.ingested.map((document, index) => {
            const width = (document.characters / maxCharacters) * 100;
            return (
              <div key={document.id} className="group">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span
                      className={cn(
                        "font-mono text-[0.58rem] tracking-[0.12em]",
                        night ? "text-night-muted" : "text-ink-faint",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "truncate font-serif text-lg leading-tight",
                          night ? "text-night-text" : "text-ink",
                        )}
                      >
                        {document.shortTitle}
                      </p>
                      <p
                        className={cn(
                          "mono-label mt-0.5 truncate",
                          night && "text-night-muted",
                        )}
                      >
                        {document.dateLabel} · {document.pages} pages
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={cn(
                        "font-mono text-[0.62rem] tracking-[0.08em]",
                        night ? "text-night-text" : "text-ink",
                      )}
                    >
                      {formatCompactNumber(document.characters)}
                    </p>
                    <p
                      className={cn(
                        "mono-label mt-0.5",
                        night && "text-night-muted",
                      )}
                    >
                      chars
                    </p>
                  </div>
                </div>

                <div
                  className={cn(
                    "mt-2 h-2 overflow-hidden rounded-[1px]",
                    night ? "bg-night-rule" : "bg-rule/60",
                  )}
                >
                  <motion.div
                    className="h-full origin-left"
                    style={{
                      backgroundColor: docColor(document.id),
                      width: `${width}%`,
                    }}
                    animate={reduceMotion ? undefined : { scaleX: [0.9, 1] }}
                    transition={{
                      type: "spring",
                      bounce: 0,
                      duration: 0.65,
                      delay: 0.08 + index * 0.08,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {pack.metadataOnly.length > 0 ? (
          <p
            className={cn(
              "mt-5 border-t pt-3 font-mono text-[0.58rem] uppercase tracking-[0.12em]",
              night
                ? "border-night-rule text-night-muted"
                : "border-rule text-ink-faint",
            )}
          >
            + {pack.metadataOnly.length} metadata-only records included as
            context
          </p>
        ) : null}

        <div
          className={cn(
            "mt-5 grid grid-cols-2 gap-3 border-t pt-4 sm:grid-cols-4",
            night ? "border-night-rule" : "border-rule",
          )}
        >
          {[
            { value: String(pack.ingestedDocuments), label: "documents" },
            { value: formatNumber(pack.totalPages), label: "pages" },
            {
              value: formatCompactNumber(pack.totalCharacters),
              label: "characters",
            },
            { value: "1", label: "request" },
          ].map((stat) => (
            <div key={stat.label}>
              <p
                className={cn(
                  "font-serif text-2xl leading-none",
                  night ? "text-night-text" : "text-ink",
                )}
              >
                {stat.value}
              </p>
              <p
                className={cn(
                  "mono-label mt-1",
                  night && "text-night-muted",
                )}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div
          className={cn(
            "mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono text-[0.58rem] uppercase tracking-[0.13em]",
            night
              ? "border-night-rule text-night-muted"
              : "border-rule text-ink-faint",
          )}
        >
          <span>
            {formatNumber(pack.totalCharacters)} characters · ~
            {formatCompactNumber(pack.estimatedTokens)} tokens
          </span>
          <span className={night ? "text-brass" : "text-saffron"}>
            → Savant 1.4
          </span>
        </div>
      </div>
    </div>
  );
}
