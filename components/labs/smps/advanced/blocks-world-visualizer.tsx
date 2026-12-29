"use client";

import { Badge } from "@/components/ui/badge";
import { formatAction } from "@/lib/algorithms/smps/advanced/planning/blocks-world";
import type { GoalStackState } from "@/lib/algorithms/smps/advanced/planning/types";

function extractTowers(blocks: readonly string[], worldState: readonly string[]): {
  towers: string[][];
  holding: string | null;
} {
  const world = new Set(worldState);
  let holding: string | null = null;
  const onMap = new Map<string, string>();
  const baseBlocks: string[] = [];

  for (const b of blocks) {
    if (world.has(`HOLDING(${b})`)) {
      holding = b;
      continue;
    }
    if (world.has(`ONTABLE(${b})`)) {
      baseBlocks.push(b);
    }
    for (const fact of world) {
      const m = new RegExp(`^ON\\(([A-Z]),${b}\\)$`).exec(fact);
      if (m) onMap.set(b, m[1]);
    }
  }

  const towers: string[][] = baseBlocks.sort().map((base) => {
    const stack: string[] = [base];
    let cur = base;
    for (let i = 0; i < blocks.length; i += 1) {
      const above = onMap.get(cur);
      if (!above) break;
      stack.push(above);
      cur = above;
    }
    return stack;
  });

  return { towers, holding };
}

export interface BlocksWorldVisualizerProps {
  blocks: readonly string[];
  state: GoalStackState;
}

export function BlocksWorldVisualizer({ blocks, state }: BlocksWorldVisualizerProps) {
  const { towers, holding } = extractTowers(blocks, state.worldState);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
      {/* Blocks World SVG */}
      <div className="space-y-2 md:col-span-7">
        <div className="overflow-hidden rounded-xl border border-border bg-surface-muted p-2">
          <svg
            viewBox="0 0 360 190"
            role="img"
            aria-label={`Blocks World state. Holding: ${holding ?? "nothing"}. Towers: ${towers.map((t) => t.join("-")).join(", ")}.`}
            className="w-full rounded-lg border border-border"
            style={{ backgroundColor: "var(--ed-viz-default-bg)" }}
          >
            {/* Robot arm */}
            <line
              x1="180"
              y1="0"
              x2="180"
              y2="24"
              stroke="var(--ed-border-strong)"
              strokeWidth="3"
            />
            <rect
              x="156"
              y="22"
              width="48"
              height="10"
              rx="3"
              fill="var(--ed-viz-wall-bg)"
            />
            {holding ? (
              <g>
                <rect
                  x="160"
                  y="34"
                  width="40"
                  height="32"
                  rx="5"
                  fill="var(--ed-viz-frontier-bg)"
                  stroke="var(--ed-viz-frontier-border)"
                  strokeWidth="2"
                />
                <text
                  x="180"
                  y="55"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill="var(--ed-viz-frontier-fg)"
                >
                  {holding}
                </text>
                <text
                  x="212"
                  y="54"
                  fontSize="10"
                  fill="var(--ed-muted)"
                >
                  HOLDING({holding})
                </text>
              </g>
            ) : (
              <text x="212" y="31" fontSize="10" fill="var(--ed-muted)">
                ARMEMPTY
              </text>
            )}

            {/* Table */}
            <rect
              x="24"
              y="162"
              width="312"
              height="10"
              rx="3"
              fill="var(--ed-viz-wall-bg)"
            />
            <text x="180" y="185" textAnchor="middle" fontSize="10" fill="var(--ed-muted)">
              TABLE
            </text>

            {/* Towers */}
            {towers.map((tower, tIdx) => {
              const x = 68 + tIdx * 92;
              return (
                <g key={tower[0]}>
                  {tower.map((block, bIdx) => {
                    const y = 162 - (bIdx + 1) * 34;
                    return (
                      <g key={block}>
                        <rect
                          x={x}
                          y={y}
                          width="48"
                          height="32"
                          rx="5"
                          fill="var(--ed-viz-visited-bg)"
                          stroke="var(--ed-viz-visited-border)"
                          strokeWidth="1.8"
                        />
                        <text
                          x={x + 24}
                          y={y + 21}
                          textAnchor="middle"
                          fontSize="16"
                          fontWeight="700"
                          fill="var(--ed-viz-visited-fg)"
                        >
                          {block}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-1 rounded-lg border border-border bg-surface-muted p-3 text-xs">
          <p className="font-semibold text-foreground">
            Emitted Plan ({state.plan.length} actions)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {state.plan.length === 0 ? (
              <span className="text-muted">No actions executed yet.</span>
            ) : (
              state.plan.map((act, i) => (
                <Badge key={`${i}-${act.name}-${act.a}`} variant="success">
                  {i + 1}. {formatAction(act)}
                </Badge>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Goal Stack LIFO */}
      <div
        aria-label="Goal stack LIFO"
        className="space-y-2 rounded-xl border border-border bg-surface-muted p-3 md:col-span-5"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-foreground">
          Goal Stack (Top First)
        </p>
        {state.stack.length === 0 ? (
          <p className="text-xs text-muted">Stack empty — planning complete!</p>
        ) : (
          <ul className="space-y-1.5">
            {[...state.stack].reverse().map((item, idx) => (
              <li
                key={`${idx}-${item}`}
                className="rounded-md border px-2.5 py-1.5 font-mono text-xs"
                style={{
                  backgroundColor:
                    idx === 0 ? "var(--ed-viz-current-bg)" : "var(--ed-viz-default-bg)",
                  color:
                    idx === 0 ? "var(--ed-viz-current-fg)" : "var(--ed-viz-default-fg)",
                  borderColor:
                    idx === 0
                      ? "var(--ed-viz-current-border)"
                      : "var(--ed-viz-default-border)",
                }}
              >
                {idx === 0 ? "TOP → " : ""}
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
