"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { documents } from "@/data/documents";
import type { Milestone } from "@/data/types";
import type { AskResponse } from "@/lib/savant/schema";

const WIDTH = 820;
const HEIGHT = 620;

const PALETTE = [
  "#c99a4b",
  "#4f8574",
  "#cf5a48",
  "#6e91b0",
  "#9b7aa3",
  "#7c9a78",
  "#d2b16a",
  "#8ca36f",
  "#c77c88",
  "#7f8fa8",
];

const STOPWORDS = new Set([
  "the", "of", "in", "and", "v", "vs", "versus", "state", "union", "india",
  "court", "supreme", "madras", "uttar", "pradesh", "case", "judgment",
]);

type NodeKind = "article" | "milestone" | "document" | "theme" | "answer";

type AtlasNode = {
  id: string;
  label: string;
  kind: NodeKind;
  community: string;
  detail: string;
  meta: string[];
  slug?: string;
  x: number;
  y: number;
  degree: number;
};

type AtlasEdge = {
  id: string;
  source: string;
  target: string;
  kind: "member" | "source" | "influence" | "theme" | "focus";
};

function matchTokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

function sameCase(a: string, b: string): boolean {
  const at = matchTokens(a);
  const bt = matchTokens(b);
  return (
    at.some((token) => bt.includes(token)) ||
    bt.some((token) => at.includes(token))
  );
}

function shortCase(name: string): string {
  return name.split(" v. ")[0].replace(/\(.*\)/g, "").trim();
}

function simulate(
  nodes: Array<{ id: string }>,
  edges: AtlasEdge[],
): Map<string, { x: number; y: number }> {
  const positions = new Map<
    string,
    { x: number; y: number; vx: number; vy: number }
  >();
  nodes.forEach((node, index) => {
    const angle = (index / nodes.length) * Math.PI * 2;
    const radius = Math.min(WIDTH, HEIGHT) * 0.3;
    positions.set(node.id, {
      x: WIDTH / 2 + Math.cos(angle) * radius,
      y: HEIGHT / 2 + Math.sin(angle) * radius,
      vx: 0,
      vy: 0,
    });
  });

  const ids = nodes.map((node) => node.id);
  for (let step = 0; step < 340; step += 1) {
    for (let i = 0; i < ids.length; i += 1) {
      for (let j = i + 1; j < ids.length; j += 1) {
        const a = positions.get(ids[i])!;
        const b = positions.get(ids[j])!;
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = 2600 / (distance * distance);
        dx /= distance;
        dy /= distance;
        a.vx += dx * force;
        a.vy += dy * force;
        b.vx -= dx * force;
        b.vy -= dy * force;
      }
    }

    for (const edge of edges) {
      const a = positions.get(edge.source);
      const b = positions.get(edge.target);
      if (!a || !b) continue;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      const distance = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = (distance - 92) * 0.016;
      dx /= distance;
      dy /= distance;
      a.vx += dx * force;
      a.vy += dy * force;
      b.vx -= dx * force;
      b.vy -= dy * force;
    }

    for (const id of ids) {
      const point = positions.get(id)!;
      point.vx += (WIDTH / 2 - point.x) * 0.0022;
      point.vy += (HEIGHT / 2 - point.y) * 0.0022;
      point.vx *= 0.82;
      point.vy *= 0.82;
      point.x = Math.max(26, Math.min(WIDTH - 26, point.x + point.vx));
      point.y = Math.max(26, Math.min(HEIGHT - 26, point.y + point.vy));
    }
  }

  return new Map(
    [...positions.entries()].map(([id, point]) => [
      id,
      { x: point.x, y: point.y },
    ]),
  );
}

type Graph = {
  nodes: AtlasNode[];
  edges: AtlasEdge[];
  communities: Array<{ name: string; count: number; color: string }>;
  colors: Record<string, string>;
};

function buildGraph(
  response: AskResponse,
  question: string,
  milestones: Milestone[],
): Graph {
  const nodes: AtlasNode[] = [];
  const edges: AtlasEdge[] = [];
  const communityOrder: string[] = [];

  function addNode(node: Omit<AtlasNode, "x" | "y" | "degree">) {
    if (nodes.some((existing) => existing.id === node.id)) return;
    nodes.push({ ...node, x: 0, y: 0, degree: 0 });
    if (!communityOrder.includes(node.community)) {
      communityOrder.push(node.community);
    }
  }

  function addEdge(
    source: string,
    target: string,
    kind: AtlasEdge["kind"],
  ) {
    if (source === target) return;
    const id = `${source}->${target}:${kind}`;
    if (edges.some((edge) => edge.id === id)) return;
    edges.push({ id, source, target, kind });
  }

  const seen = new Set<string>();
  const resolved = response.answer.milestones
    .map((entry) => {
      const record =
        milestones.find((candidate) => candidate.year === entry.year) ??
        milestones.find((candidate) => sameCase(candidate.caseName, entry.case));
      return { entry, record };
    })
    .filter((item) => {
      const key = item.record?.slug ?? `${item.entry.year}:${shortCase(item.entry.case)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  addNode({
    id: "article-21",
    label: "Article 21",
    kind: "article",
    community: "Article 21",
    detail:
      "Protection of life and personal liberty. The text is unchanged since 1950; the interpretation is not.",
    meta: ["1950 → 2026", "Part III"],
  });

  for (const { entry, record } of resolved) {
    addNode({
      id: `m:${record?.slug ?? entry.year}`,
      label: record?.caseName ?? entry.case,
      kind: "milestone",
      community: shortCase(entry.case),
      detail: entry.relevance || record?.summary || "",
      meta: [String(entry.year), record?.citation ?? ""].filter(Boolean),
      slug: record?.slug,
    });
  }

  const citedDocumentIds = new Set(
    response.citations
      .map((citation) => citation.documentId)
      .filter((id): id is string => Boolean(id)),
  );
  for (const { record } of resolved) {
    for (const id of record?.documentIds ?? []) citedDocumentIds.add(id);
  }
  for (const document of documents) {
    if (!citedDocumentIds.has(document.id)) continue;
    addNode({
      id: `d:${document.id}`,
      label: document.shortTitle,
      kind: "document",
      community: "Primary documents",
      detail: document.note,
      meta: [document.institution, document.dateLabel],
    });
  }

  for (const { record } of resolved) {
    for (const theme of record?.themes ?? []) {
      addNode({
        id: `t:${theme}`,
        label: theme,
        kind: "theme",
        community: "Constitutional ideas",
        detail:
          "A recurring idea across the milestones. Inspect its neighbours to see where it appears.",
        meta: [],
      });
    }
  }

  addNode({
    id: "q:question",
    label: "Your question",
    kind: "answer",
    community: "This answer",
    detail: question,
    meta: [],
  });

  const disagreementHub =
    response.answer.judicial_disagreements.length > 0
      ? "a:disagreements"
      : null;
  if (disagreementHub) {
    addNode({
      id: disagreementHub,
      label: "Judges disagreed",
      kind: "answer",
      community: "This answer",
      detail: response.answer.judicial_disagreements.join("\n\n"),
      meta: [
        `${response.answer.judicial_disagreements.length} point${
          response.answer.judicial_disagreements.length === 1 ? "" : "s"
        }`,
      ],
    });
  }

  const unsettledHub =
    response.answer.unsettled_questions.length > 0 ? "a:unsettled" : null;
  if (unsettledHub) {
    addNode({
      id: unsettledHub,
      label: "Still unsettled",
      kind: "answer",
      community: "This answer",
      detail: response.answer.unsettled_questions.join("\n\n"),
      meta: [
        `${response.answer.unsettled_questions.length} open question${
          response.answer.unsettled_questions.length === 1 ? "" : "s"
        }`,
      ],
    });
  }

  for (const { entry, record } of resolved) {
    const id = `m:${record?.slug ?? entry.year}`;
    addEdge("article-21", id, "member");
    addEdge("q:question", id, "focus");
    for (const documentId of record?.documentIds ?? []) {
      addEdge(id, `d:${documentId}`, "source");
    }
    for (const theme of record?.themes ?? []) {
      addEdge(id, `t:${theme}`, "theme");
    }
  }

  for (const connection of response.answer.connections) {
    const from = nodes.find(
      (node) => node.kind === "milestone" && sameCase(node.label, connection.from),
    );
    const to = nodes.find(
      (node) => node.kind === "milestone" && sameCase(node.label, connection.to),
    );
    if (from && to) addEdge(from.id, to.id, "influence");
  }

  for (const [hub, texts] of [
    [disagreementHub, response.answer.judicial_disagreements],
    [unsettledHub, response.answer.unsettled_questions],
  ] as const) {
    if (!hub) continue;
    const targets = new Set<string>();
    for (const text of texts) {
      for (const { entry, record } of resolved) {
        if (sameCase(record?.caseName ?? entry.case, text)) {
          targets.add(`m:${record?.slug ?? entry.year}`);
        }
      }
    }
    if (!targets.size) {
      for (const { entry, record } of resolved) {
        targets.add(`m:${record?.slug ?? entry.year}`);
      }
    }
    for (const target of targets) addEdge(hub, target, "member");
  }

  for (const edge of edges) {
    const source = nodes.find((node) => node.id === edge.source);
    const target = nodes.find((node) => node.id === edge.target);
    if (source) source.degree += 1;
    if (target) target.degree += 1;
  }

  const positions = simulate(nodes, edges);
  const laidOut = nodes.map((node) => ({
    ...node,
    ...(positions.get(node.id) ?? { x: WIDTH / 2, y: HEIGHT / 2 }),
  }));

  const colors: Record<string, string> = {};
  communityOrder.forEach((community, index) => {
    colors[community] = PALETTE[index % PALETTE.length];
  });
  const communities = communityOrder.map((name) => ({
    name,
    color: colors[name],
    count: laidOut.filter((node) => node.community === name).length,
  }));

  return { nodes: laidOut, edges, communities, colors };
}

export function AnswerMap({
  response,
  question,
  milestones,
  onSelectMilestone,
  onDismiss,
}: {
  response: AskResponse;
  question: string;
  milestones: Milestone[];
  onSelectMilestone: (slug: string) => void;
  onDismiss: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const graph = useMemo(
    () => buildGraph(response, question, milestones),
    [response, question, milestones],
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(1);

  const focus = hovered ?? selected;
  const neighbours = useMemo(() => {
    if (!focus) return new Set<string>();
    const set = new Set<string>([focus]);
    for (const edge of graph.edges) {
      if (edge.source === focus) set.add(edge.target);
      if (edge.target === focus) set.add(edge.source);
    }
    return set;
  }, [focus, graph.edges]);

  const matches = query.trim()
    ? graph.nodes.filter((node) =>
        node.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : [];
  const matchingIds = new Set(matches.map((node) => node.id));

  const active =
    graph.nodes.find((node) => node.id === selected) ??
    graph.nodes.reduce((best, node) =>
      node.degree > best.degree ? node : best,
    );

  const neighbourNodes = active
    ? graph.edges
        .flatMap((edge) => {
          if (edge.source === active.id) return [edge.target];
          if (edge.target === active.id) return [edge.source];
          return [];
        })
        .map((id) => graph.nodes.find((node) => node.id === id))
        .filter((node): node is AtlasNode => Boolean(node))
    : [];

  function selectNode(id: string) {
    setSelected(id);
  }

  return (
    <section
      id="answer-map"
      className="night-panel -mx-5 mt-12 scroll-mt-24 overflow-hidden px-5 py-7 sm:-mx-8 sm:px-8"
      aria-labelledby="answer-map-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-brass">The shape of the answer</p>
          <h2
            id="answer-map-title"
            className="mt-2 max-w-3xl font-serif text-xl leading-snug text-night-text sm:text-2xl"
          >
            {question}
          </h2>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close the answer map"
          className="grid h-8 w-8 shrink-0 place-items-center border border-night-rule text-night-muted transition-colors hover:border-brass hover:text-brass"
        >
          ×
        </button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="relative min-w-0 overflow-x-auto border border-night-rule bg-[#0a1014]">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="block h-full w-full min-w-[620px]"
            role="group"
            aria-label="Network map of the answer: Article 21, the milestones it touches, the documents behind them, and the connections between them."
          >
            <g
              transform={`translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${zoom}) translate(${-WIDTH / 2} ${-HEIGHT / 2})`}
            >
              {graph.edges.map((edge, index) => {
                const source = graph.nodes.find((node) => node.id === edge.source);
                const target = graph.nodes.find((node) => node.id === edge.target);
                if (!source || !target) return null;
                const lit =
                  !focus ||
                  (neighbours.has(source.id) && neighbours.has(target.id));
                const strong =
                  focus && (source.id === focus || target.id === focus);
                return (
                  <motion.line
                    key={edge.id}
                    x1={source.x}
                    y1={source.y}
                    x2={target.x}
                    y2={target.y}
                    stroke={
                      strong
                        ? "#c99a4b"
                        : graph.colors[source.community] ?? "#8a7a60"
                    }
                    strokeWidth={
                      strong ? 1.5 : edge.kind === "influence" ? 1.05 : 0.65
                    }
                    strokeDasharray={
                      edge.kind === "member"
                        ? "2 4"
                        : edge.kind === "theme"
                          ? "1 3"
                          : undefined
                    }
                    opacity={lit ? (strong ? 0.95 : 0.42) : 0.08}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: lit ? (strong ? 0.95 : 0.42) : 0.08 }}
                    transition={{ duration: 0.5, delay: 0.1 + index * 0.012 }}
                  />
                );
              })}

              {graph.nodes.map((node, index) => {
                const color = graph.colors[node.community] ?? "#c99a4b";
                const dim = focus ? !neighbours.has(node.id) : false;
                const searchDim = query.trim() && !matchingIds.has(node.id);
                const radius = 4 + Math.min(node.degree, 9) * 0.78;
                const isSelected = selected === node.id;
                return (
                  <motion.g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.label}. ${node.kind}. ${node.detail}`}
                    className="cursor-pointer outline-none"
                    onMouseEnter={() => setHovered(node.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(node.id)}
                    onBlur={() => setHovered(null)}
                    onClick={() => selectNode(node.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        selectNode(node.id);
                      }
                    }}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{
                      opacity: dim || searchDim ? 0.18 : 1,
                    }}
                    transition={{ duration: 0.4, delay: 0.15 + index * 0.02 }}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={radius + 9}
                      fill="transparent"
                    />
                    <motion.circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? radius + 2.5 : radius}
                      fill={color}
                      stroke={isSelected ? "#efe6d3" : "#0a1014"}
                      strokeWidth={isSelected ? 1.5 : 1}
                      animate={
                        reduceMotion
                          ? undefined
                          : {
                              r: isSelected ? radius + 2.5 : radius,
                            }
                      }
                      transition={{
                        type: "spring",
                        bounce: 0.15,
                        duration: 0.35,
                      }}
                    />
                  </motion.g>
                );
              })}

              {graph.nodes
                .filter(
                  (node) =>
                    node.kind === "article" || node.kind === "milestone",
                )
                .map((node) => {
                  const radius = 4 + Math.min(node.degree, 9) * 0.78;
                  const dim = focus ? !neighbours.has(node.id) : false;
                  const label =
                    node.kind === "article"
                      ? "Article 21"
                      : `${node.meta[0] ?? ""} ${shortCase(node.label)}`;
                  return (
                    <text
                      key={`label-${node.id}`}
                      x={node.x}
                      y={node.y - radius - 8}
                      textAnchor="middle"
                      className="pointer-events-none select-none"
                      style={{
                        fill: dim ? "rgba(168,160,142,0.3)" : "#efe6d3",
                        fontSize: 9,
                        fontWeight: 600,
                        letterSpacing: "0.04em",
                      }}
                    >
                      {label}
                    </text>
                  );
                })}
            </g>
          </svg>

          <div className="pointer-events-none absolute left-3 top-3 max-w-[70%] font-mono text-[0.56rem] uppercase tracking-[0.12em] text-night-muted">
            {hovered
              ? graph.nodes.find((node) => node.id === hovered)?.label
              : "Hover or focus a node · click to inspect"}
          </div>

          <div className="absolute bottom-3 left-3 flex items-center gap-1">
            {[
              {
                label: "Zoom in",
                value: "+",
                action: () => setZoom((z) => Math.min(2.2, z + 0.25)),
              },
              {
                label: "Zoom out",
                value: "−",
                action: () => setZoom((z) => Math.max(0.6, z - 0.25)),
              },
              {
                label: "Reset zoom",
                value: "◎",
                action: () => setZoom(1),
              },
            ].map((control) => (
              <button
                key={control.label}
                type="button"
                onClick={control.action}
                aria-label={control.label}
                className="grid h-7 w-7 place-items-center border border-night-rule bg-night/85 font-mono text-xs text-night-muted transition-colors hover:border-brass hover:text-brass"
              >
                {control.value}
              </button>
            ))}
          </div>
        </div>

        <aside className="flex min-h-[22rem] min-w-0 flex-col border border-night-rule bg-night-raised">
          <div className="border-b border-night-rule p-3">
            <label htmlFor="atlas-search" className="sr-only">
              Search nodes
            </label>
            <input
              id="atlas-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search nodes…"
              className="w-full border border-night-rule bg-night px-2.5 py-2 text-xs text-night-text outline-none placeholder:text-night-muted/70 focus:border-brass"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {query.trim() ? (
              <div>
                <p className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-night-muted">
                  Matches · {matches.length}
                </p>
                <ul className="mt-2 space-y-1">
                  {matches.map((node) => (
                    <li key={node.id}>
                      <button
                        type="button"
                        onClick={() => selectNode(node.id)}
                        className="flex w-full items-center gap-2 py-1 text-left text-xs text-night-text/85 hover:text-brass"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: graph.colors[node.community] }}
                        />
                        {node.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div>
                <p className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-night-muted">
                  Node info
                </p>
                {active ? (
                  <div className="mt-2">
                    <p className="font-serif text-base leading-snug text-night-text">
                      {active.label}
                    </p>
                    <dl className="mt-3 space-y-1.5 text-[0.7rem] text-night-muted">
                      <div className="flex justify-between gap-3">
                        <dt>Type</dt>
                        <dd className="text-night-text/85">{active.kind}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt>Community</dt>
                        <dd className="text-night-text/85">{active.community}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt>Degree</dt>
                        <dd className="text-night-text/85">{active.degree}</dd>
                      </div>
                      {active.meta.map((item) => (
                        <div key={item} className="flex justify-between gap-3">
                          <dt>Source</dt>
                          <dd className="text-right text-night-text/85">{item}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 max-h-36 overflow-y-auto whitespace-pre-line text-[0.72rem] leading-relaxed text-night-muted">
                      {active.detail}
                    </p>
                    {active.slug ? (
                      <button
                        type="button"
                        onClick={() => onSelectMilestone(active.slug!)}
                        className="mt-3 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-brass hover:text-night-text"
                      >
                        Open chapter →
                      </button>
                    ) : null}
                    {neighbourNodes.length ? (
                      <div className="mt-4 border-t border-night-rule pt-3">
                        <p className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-night-muted">
                          Neighbours · {neighbourNodes.length}
                        </p>
                        <ul className="mt-2 space-y-1">
                          {neighbourNodes.map((node) => (
                            <li key={node.id}>
                              <button
                                type="button"
                                onClick={() => selectNode(node.id)}
                                className="flex w-full items-center gap-2 py-0.5 text-left text-[0.7rem] text-night-text/85 hover:text-brass"
                              >
                                <span
                                  className="h-1 w-1 rounded-full"
                                  style={{
                                    background: graph.colors[node.community],
                                  }}
                                />
                                {node.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-night-muted">
                    Select a node in the graph to inspect it.
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 border-t border-night-rule pt-3">
              <p className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-night-muted">
                Communities
              </p>
              <ul className="mt-2 space-y-1.5">
                {graph.communities.map((community) => (
                  <li
                    key={community.name}
                    className="flex items-center justify-between gap-3 text-[0.7rem] text-night-text/85"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: community.color }}
                      />
                      <span className="truncate">{community.name}</span>
                    </span>
                    <span className="font-mono text-[0.58rem] text-night-muted">
                      {community.count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-night-muted">
        <span>
          {graph.nodes.length} nodes · {graph.edges.length} edges ·{" "}
          {graph.communities.length} communities
        </span>
        <span>Article 21 · 1950–2026</span>
      </div>
    </section>
  );
}
