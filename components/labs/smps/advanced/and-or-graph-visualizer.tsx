"use client";

import type {
  AndOrGraphPreset,
  AoStarState,
} from "@/lib/algorithms/smps/advanced/planning/types";

export interface AndOrGraphVisualizerProps {
  preset: AndOrGraphPreset;
  state: AoStarState;
}

export function AndOrGraphVisualizer({ preset, state }: AndOrGraphVisualizerProps) {
  const byId = new Map(preset.nodes.map((n) => [n.id, n]));
  const solvedSet = new Set(state.solved);
  const solNodeSet = new Set(state.solutionNodes);
  const solEdgeKeys = new Set(
    state.solutionEdges.map((e) => `${e.from}->${e.to}:${e.connectorId}`),
  );

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-xl border border-border bg-surface-muted p-2">
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-label={`AND-OR graph ${preset.name}. Root cost ${state.rootCost}.`}
          className="aspect-[16/10] max-h-[360px] w-full rounded-lg border border-border"
          style={{ backgroundColor: "var(--ed-viz-default-bg)" }}
        >
          {/* Edges & AND hyperarcs */}
          {preset.nodes.map((node) =>
            node.connectors.map((conn) => {
              const isMarked = state.markedConnector[node.id] === conn.id;
              const isAnd = conn.targets.length > 1;
              const pts = conn.targets
                .map((t) => byId.get(t))
                .filter((x): x is NonNullable<typeof x> => Boolean(x));

              return (
                <g key={conn.id}>
                  {pts.map((target) => {
                    const active = solEdgeKeys.has(`${node.id}->${target.id}:${conn.id}`);
                    return (
                      <line
                        key={`${conn.id}-${target.id}`}
                        x1={node.x}
                        y1={node.y + 5.5}
                        x2={target.x}
                        y2={target.y - 5.5}
                        stroke={
                          active
                            ? "var(--ed-viz-path-border)"
                            : isMarked
                              ? "var(--ed-viz-current-border)"
                              : "var(--ed-border-strong)"
                        }
                        strokeWidth={active ? 1.5 : 0.7}
                        strokeDasharray={active ? undefined : "2 1.5"}
                      />
                    );
                  })}

                  {/* AND arc bracket linking paired subgoal lines */}
                  {isAnd && pts.length >= 2 ? (
                    <>
                      <path
                        d={`M ${(node.x + pts[0].x) / 2} ${(node.y + pts[0].y) / 2} Q ${node.x + 12} ${node.y + 16} ${(node.x + pts[pts.length - 1].x) / 2} ${(node.y + pts[pts.length - 1].y) / 2}`}
                        fill="none"
                        stroke={
                          isMarked
                            ? "var(--ed-viz-path-border)"
                            : "var(--ed-viz-frontier-border)"
                        }
                        strokeWidth="0.9"
                      />
                      <text
                        x={(pts[0].x + pts[pts.length - 1].x) / 2 - 4}
                        y={node.y + 17}
                        textAnchor="middle"
                        fontSize="3.1"
                        fontWeight="700"
                        fill="var(--ed-viz-path-border)"
                      >
                        AND (+{conn.cost})
                      </text>
                    </>
                  ) : pts[0] ? (
                    <text
                      x={(node.x + pts[0].x) / 2 - 4}
                      y={(node.y + pts[0].y) / 2}
                      textAnchor="middle"
                      fontSize="2.9"
                      fill="var(--ed-muted)"
                    >
                      +{conn.cost}
                    </text>
                  ) : null}
                </g>
              );
            }),
          )}

          {/* Nodes */}
          {preset.nodes.map((node) => {
            const isCurrent = node.id === state.activeNodeId;
            const isSolved = solvedSet.has(node.id);
            const inSol = solNodeSet.has(node.id);
            const cost = state.costs[node.id] ?? node.heuristic;

            return (
              <g key={node.id}>
                <rect
                  x={node.x - 8}
                  y={node.y - 6}
                  width={16}
                  height={12}
                  rx={3}
                  fill={
                    isCurrent
                      ? "var(--ed-viz-current-bg)"
                      : isSolved && inSol
                        ? "var(--ed-viz-path-bg)"
                        : isSolved
                          ? "var(--ed-viz-visited-bg)"
                          : "var(--ed-viz-default-bg)"
                  }
                  stroke={
                    inSol
                      ? "var(--ed-viz-path-border)"
                      : isCurrent
                        ? "var(--ed-viz-current-border)"
                        : "var(--ed-viz-default-fg)"
                  }
                  strokeWidth={inSol || isCurrent ? 1.1 : 0.6}
                />
                <text
                  x={node.x}
                  y={node.y - 0.5}
                  textAnchor="middle"
                  fontSize="4"
                  fontWeight="700"
                  fill={
                    isCurrent
                      ? "var(--ed-viz-current-fg)"
                      : isSolved && inSol
                        ? "var(--ed-viz-path-fg)"
                        : isSolved
                          ? "var(--ed-viz-visited-fg)"
                          : "var(--ed-viz-default-fg)"
                  }
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fontSize="2.7"
                  fill={
                    isCurrent
                      ? "var(--ed-viz-current-fg)"
                      : isSolved && inSol
                        ? "var(--ed-viz-path-fg)"
                        : "var(--ed-muted)"
                  }
                >
                  f={cost}{isSolved ? " ✓" : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
        <span>Solid bold = marked optimal solution subgraph</span>
        <span>Curved arc = AND conjunction</span>
        <span>✓ = SOLVED</span>
      </div>
    </div>
  );
}
