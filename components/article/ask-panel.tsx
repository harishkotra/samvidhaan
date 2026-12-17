"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { Milestone } from "@/data/types";
import type { AskResponse } from "@/lib/savant/schema";
import type { ContextPack } from "@/lib/context/types";
import { formatCompactNumber, formatNumber } from "@/lib/context/types";
import { AnswerView } from "./answer-view";
import { useVoiceInput } from "./use-voice-input";
import { ContextTape } from "@/components/context/context-tape";
import { cn } from "@/lib/utils";

function formatClock(seconds: number): string {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60,
  ).padStart(2, "0")}`;
}

function MicIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v3" />
    </svg>
  );
}

export function AskPanel({
  suggestedQuestions,
  milestones,
  selectedMilestone,
  onHighlights,
  onSelectMilestone,
  pack,
  onResponse,
  onOpenMap,
  initialQuestion,
}: {
  suggestedQuestions: string[];
  milestones: Milestone[];
  selectedMilestone: string | null;
  onHighlights: (slugs: string[]) => void;
  onSelectMilestone: (slug: string) => void;
  pack: ContextPack;
  onResponse?: (response: AskResponse, question: string) => void;
  onOpenMap?: () => void;
  initialQuestion?: string;
}) {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState<AskResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [history, setHistory] = useState<
    Array<{ question: string; answer: string }>
  >([]);
  const reduceMotion = useReducedMotion();
  const responseRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastAutoAsked = useRef<string | null>(null);
  const voice = useVoiceInput((text) =>
    setQuestion((current) =>
      current.trim() ? `${current.trim()} ${text}` : text,
    ),
  );

  const loadingPhases = [
    `Reading the complete ${formatCompactNumber(pack.totalCharacters)}-character record…`,
    `Tracing the argument across ${formatNumber(pack.totalPages)} pages…`,
    "Checking every citation against the corpus…",
    "Composing the answer from the whole history…",
  ];

  const selectedMilestoneRecord = milestones.find(
    (milestone) => milestone.slug === selectedMilestone,
  );

  useEffect(() => {
    if (!loading) return;
    setSeconds(0);
    const started = Date.now();
    const timer = window.setInterval(
      () => setSeconds(Math.round((Date.now() - started) / 1000)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (!response) return;
    responseRef.current?.scrollIntoView({
      block: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [response, reduceMotion]);

  useEffect(() => {
    if (!initialQuestion || lastAutoAsked.current === initialQuestion) return;
    lastAutoAsked.current = initialQuestion;
    void ask(initialQuestion);
    // The question is consumed once per distinct value from the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const phase =
    loadingPhases[Math.floor(seconds / 3) % loadingPhases.length];

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setQuestion(trimmed);
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          milestone: selectedMilestone ?? undefined,
          history,
        }),
      });

      if (!result.ok) {
        const body = (await result.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(body.error ?? "The companion could not answer that.");
      }

      const data = (await result.json()) as AskResponse;
      setResponse(data);
      setQuestion("");
      onHighlights(data.highlights);
      onResponse?.(data, trimmed);
      if (data.answer?.answer) {
        setHistory((turns) => [
          ...turns,
          { question: trimmed, answer: data.answer.answer },
        ]);
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong while asking.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="ask-panel"
      className="paper-panel relative scroll-mt-24 overflow-hidden p-5 sm:p-7"
      aria-label="Ask the archive"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-saffron/10 blur-3xl"
      />

      <div className="relative">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-saffron">
              The contextmaxxing demo
            </p>
            <h2 className="mt-2 text-3xl leading-tight sm:text-4xl">
              Ask the whole archive.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              Savant 1.4 reads every ingested document in one request. No
              retrieval step decides what it gets to see first.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="seal">
              <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
              1 request
            </span>
            <span className="border border-rule px-2.5 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.13em] text-ink-faint">
              {formatCompactNumber(pack.totalCharacters)} chars
            </span>
          </div>
        </header>

        <div className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          <div className="min-w-0">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void ask(question);
              }}
            >
              <label htmlFor="ask-question" className="sr-only">
                Ask a question about Article 21
              </label>
              <div className="relative border border-rule-strong bg-paper-raised/85 transition-[border-color,box-shadow] duration-150 focus-within:border-saffron focus-within:shadow-[0_0_0_3px_rgba(178,58,43,0.08)]">
                <textarea
                  ref={inputRef}
                  id="ask-question"
                  rows={3}
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      (event.metaKey || event.ctrlKey)
                    ) {
                      event.preventDefault();
                      void ask(question);
                    }
                  }}
                  placeholder={
                    history.length
                      ? "Ask a follow-up about the same archive…"
                      : "Ask about Article 21, its history, or what the judges disagreed about…"
                  }
                  className="min-h-[8.25rem] w-full resize-none bg-transparent px-4 pb-14 pt-4 text-[0.95rem] leading-relaxed text-ink outline-none placeholder:text-ink-faint/75"
                  maxLength={2000}
                />

                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={voice.toggle}
                      disabled={
                        !voice.supported ||
                        voice.state === "loading" ||
                        voice.state === "transcribing"
                      }
                      aria-label={
                        voice.state === "recording"
                          ? "Stop voice input"
                          : "Ask by voice"
                      }
                      title={
                        voice.supported
                          ? voice.state === "recording"
                            ? "Stop recording"
                            : "Ask by voice"
                          : "Voice input is not supported in this browser"
                      }
                      className={cn(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-[background-color,border-color,color,transform] duration-150 active:scale-95 disabled:opacity-40",
                        voice.state === "recording"
                          ? "border-saffron bg-saffron text-paper-raised"
                          : "border-rule bg-paper/60 text-ink-faint hover:border-saffron hover:text-saffron",
                      )}
                    >
                      {voice.state === "recording" ? (
                        <span className="h-2.5 w-2.5 rounded-[2px] bg-paper-raised" />
                      ) : voice.state === "loading" ||
                        voice.state === "transcribing" ? (
                        <span className="h-3 w-3 animate-spin rounded-full border border-ink-faint/40 border-t-ink-faint" />
                      ) : (
                        <MicIcon />
                      )}
                    </button>
                    <span
                      className="truncate font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-faint"
                      aria-live="polite"
                    >
                      {voice.state === "recording"
                        ? `● ${formatClock(voice.seconds)} · listening`
                        : voice.state === "transcribing"
                          ? `Transcribing ${Math.round(voice.progress * 100)}%`
                          : voice.state === "loading"
                            ? `Voice model ${Math.round(voice.progress * 100)}%`
                            : voice.supported
                              ? voice.modelReady
                                ? "Voice ready · on device"
                                : "Voice · on device"
                              : "Voice not supported"}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || question.trim().length === 0}
                    className="inline-flex h-9 shrink-0 items-center gap-2 bg-ink px-3.5 text-xs font-semibold text-paper-raised transition-[background-color,transform] duration-150 hover:bg-saffron active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40"
                  >
                    {loading ? "Reading…" : "Ask"}
                    <span aria-hidden>{loading ? "·" : "→"}</span>
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink-faint">
                <span>One request · no retrieval step</span>
                <span>⌘ + Enter to ask</span>
              </div>

              {voice.state === "loading" && !voice.modelReady ? (
                <p className="mt-2 text-[0.65rem] leading-relaxed text-ink-faint">
                  First use downloads the on-device speech model (about 337 MB).
                  Audio never leaves the browser.
                </p>
              ) : null}
              {voice.state === "recording" ? (
                <div className="mt-2 flex items-center gap-2 text-[0.65rem] text-ink-faint">
                  <span>Tap the mic to stop, or</span>
                  <button
                    type="button"
                    onClick={voice.cancel}
                    className="font-semibold uppercase tracking-[0.12em] text-saffron"
                  >
                    cancel
                  </button>
                </div>
              ) : null}
              {voice.error ? (
                <p className="mt-2 text-[0.68rem] leading-relaxed text-saffron">
                  {voice.error}
                </p>
              ) : null}
            </form>

            {!response && !loading && !error ? (
              <div className="mt-6">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="eyebrow">Start with a question</p>
                  <span className="mono-label">Click to ask</span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {suggestedQuestions.map((suggestion, index) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void ask(suggestion)}
                      className="group flex items-start gap-3 border border-rule bg-paper/45 p-3 text-left text-xs leading-relaxed text-ink-soft transition-[border-color,background-color,transform] duration-150 hover:border-saffron hover:bg-paper-raised active:scale-[0.98]"
                    >
                      <span className="shrink-0 font-mono text-[0.58rem] tracking-[0.08em] text-saffron">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 group-hover:text-ink">
                        {suggestion}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {loading ? (
              <div
                className="mt-6 border border-saffron/30 bg-saffron-wash/25 p-4"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-serif text-base italic leading-snug text-ink">
                    {phase}
                  </p>
                  <span className="shrink-0 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint">
                    {seconds}s
                  </span>
                </div>
                <p className="mt-1.5 text-[0.68rem] leading-relaxed text-ink-faint">
                  The full pack goes in one request; this can take a few
                  minutes.
                </p>
                <div className="mt-3 h-1 w-full overflow-hidden bg-rule">
                  <motion.div
                    className="h-full w-1/3 bg-saffron"
                    animate={
                      reduceMotion ? undefined : { x: ["-110%", "330%"] }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: 1.9,
                      ease: "easeInOut",
                    }}
                  />
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="mt-6 border-l-2 border-saffron bg-saffron-wash/25 p-4">
                <p className="text-xs leading-relaxed text-ink-soft">{error}</p>
                <button
                  type="button"
                  onClick={() => void ask(question)}
                  className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-saffron"
                >
                  Try again
                </button>
              </div>
            ) : null}
          </div>

          <div className="min-w-0 border border-rule bg-paper/45 p-4 sm:p-5">
            <ContextTape
              documents={pack.documents}
              mode={loading ? "loading" : response ? "done" : "idle"}
              compact
            />
            {selectedMilestoneRecord ? (
              <div className="mt-4 flex items-center gap-2 border border-rule bg-paper-raised/70 px-3 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
                <span className="mono-label">Focus</span>
                <span className="min-w-0 truncate text-xs text-ink">
                  {selectedMilestoneRecord.year} ·{" "}
                  {selectedMilestoneRecord.caseName}
                </span>
              </div>
            ) : null}
            <p className="mt-4 text-[0.68rem] leading-relaxed text-ink-faint">
              Savant sees every document above at once. The chapter you have
              open is appended to the question, not swapped in for the pack.
            </p>
          </div>
        </div>

        {response ? (
          <div ref={responseRef} className="mt-8 border-t border-rule pt-8">
            <AnswerView
              response={response}
              milestones={milestones}
              onSelectMilestone={onSelectMilestone}
              onOpenMap={onOpenMap}
              question={history[history.length - 1]?.question ?? question}
              pack={pack}
            />
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
              <button
                type="button"
                onClick={() => {
                  setResponse(null);
                  setQuestion("");
                  setHistory([]);
                  onHighlights([]);
                }}
                className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-ink-faint transition-colors hover:text-saffron"
              >
                Start another question
              </button>
              <button
                type="button"
                onClick={() => inputRef.current?.focus()}
                className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-saffron transition-colors hover:text-ink"
              >
                Ask a follow-up →
              </button>
            </div>
          </div>
        ) : null}

        <p className="mt-6 border-t border-rule pt-3 text-[0.62rem] leading-relaxed text-ink-faint">
          Historical explanation, not legal advice. Paragraph numbers appear
          only when verified against the source.
        </p>
      </div>
    </section>
  );
}
