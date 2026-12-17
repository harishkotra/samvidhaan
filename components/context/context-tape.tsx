"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ContextDocument } from "@/lib/context/types";
import { formatCompactNumber, formatNumber } from "@/lib/context/types";
import { cn } from "@/lib/utils";

const DOC_COLORS: Record<string, string> = {
  "constitution-of-india": "#b78332",
  "gopalan-1950": "#2f5d50",
  "maneka-gandhi-1978": "#b23a2b",
  "puttaswamy-2017": "#3d5a73",
  "kharak-singh-1962": "#6b7a86",
  "constituent-assembly-debates": "#8a7a60",
  "subsequent-applications": "#8a7a60",
};

export function ContextTape({
  documents,
  mode = "idle",
  compact = false,
  tone = "paper",
  className,
}: {
  documents: ContextDocument[];
  mode?: "idle" | "loading" | "done";
  compact?: boolean;
  tone?: "paper" | "night";
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const ingested = documents.filter(
    (document) => document.available && document.characters > 0,
  );
  const totalCharacters = ingested.reduce(
    (total, document) => total + document.characters,
    0,
  );
  const metadataOnly = documents.length - ingested.length;
  const night = tone === "night";

  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p
            className={cn(
              "eyebrow",
              night ? "text-brass" : "eyebrow-saffron",
            )}
          >
            The complete record
          </p>
          <p
            className={cn(
              "mt-1 font-serif leading-tight",
              compact ? "text-base" : "text-lg sm:text-xl",
              night ? "text-night-text" : "text-ink",
            )}
          >
            {ingested.length} documents, read together.
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p
            className={cn(
              "font-mono text-[0.62rem] tracking-[0.1em]",
              night ? "text-night-text" : "text-ink",
            )}
          >
            {formatNumber(totalCharacters)} chars
          </p>
          <p
            className={cn(
              "mono-label mt-0.5",
              night && "text-night-muted",
            )}
          >
            ~{formatCompactNumber(Math.round(totalCharacters / 4))} tokens
          </p>
        </div>
      </div>

      <div
        className={cn(
          "mt-3 flex w-full gap-[2px] overflow-hidden rounded-[2px]",
          compact ? "h-2.5" : "h-3.5",
          night ? "bg-night-rule" : "bg-rule/60",
        )}
        role="img"
        aria-label={`${ingested.length} ingested documents totaling ${formatNumber(
          totalCharacters,
        )} characters, sent to Savant in one request`}
      >
        {ingested.map((document, index) => {
          const color = DOC_COLORS[document.id] ?? "#8a7a60";
          return (
            <motion.div
              key={document.id}
              className="relative min-w-[5px] origin-left overflow-hidden"
              style={{
                flexGrow: document.characters,
                backgroundColor: color,
              }}
              animate={
                reduceMotion
                  ? undefined
                  : { opacity: [0.78, 1], scaleX: [0.92, 1] }
              }
              transition={{
                type: "spring",
                bounce: 0,
                duration: 0.55,
                delay: index * 0.06,
              }}
              title={`${document.shortTitle}: ${formatNumber(
                document.characters,
              )} characters, ${document.pages} pages`}
            >
              {mode === "loading" ? (
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-1/2 bg-white/35"
                  animate={
                    reduceMotion
                      ? undefined
                      : { x: ["-110%", "230%"], opacity: [0.2, 0.65, 0.2] }
                  }
                  transition={{
                    repeat: Infinity,
                    duration: 1.6,
                    delay: index * 0.16,
                    ease: "easeInOut",
                  }}
                />
              ) : null}
            </motion.div>
          );
        })}
      </div>

      <div
        className={cn(
          "mt-3 grid gap-2",
          compact ? "hidden sm:grid sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-4",
        )}
      >
        {ingested.map((document) => (
          <div
            key={document.id}
            className="min-w-0 border-l-2 pl-2"
            style={{
              borderLeftColor: DOC_COLORS[document.id] ?? "#8a7a60",
            }}
          >
            <p
              className={cn(
                "truncate text-[0.7rem] font-medium",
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
              {document.pages} pp · {formatCompactNumber(document.characters)} chars
            </p>
          </div>
        ))}
      </div>

      <div
        className={cn(
          "mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-2.5",
          night ? "border-night-rule" : "border-rule/80",
        )}
      >
        <span
          className={cn(
            "font-mono text-[0.58rem] uppercase tracking-[0.14em]",
            night ? "text-night-muted" : "text-ink-faint",
          )}
        >
          {metadataOnly > 0
            ? `+ ${metadataOnly} metadata-only records`
            : "Every record ingested"}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.14em]",
            mode === "done"
              ? night
                ? "text-brass"
                : "text-moss"
              : night
                ? "text-brass"
                : "text-saffron",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              mode === "done"
                ? night
                  ? "bg-brass"
                  : "bg-moss"
                : night
                  ? "bg-brass"
                  : "bg-saffron",
              mode === "loading" && !reduceMotion && "animate-pulse",
            )}
          />
          {mode === "loading"
            ? "Reading in one request…"
            : mode === "done"
              ? "1 request complete · 0 retrieval steps"
              : "1 request → Savant 1.4 · no retrieval step"}
        </span>
      </div>
    </div>
  );
}
