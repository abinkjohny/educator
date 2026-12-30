"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import type {
  AdversarialState,
  GameNode,
} from "@/lib/algorithms/smps/advanced/adversarial/types";

interface LayoutNode {
  readonly node: GameNode;
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly parentX?: number;
  readonly parentY?: number;
  readonly parentId?: string;
}

function layoutTree(root: GameNode): LayoutNode[] {
  const result: LayoutNode[] = [];
  const leafCount = (n: GameNode): number =>
    !n.children || n.children.length === 0
      ? 1
      : n.children.reduce((acc, c) => acc + leafCount(c), 0);

  const totalLeaves = leafCount(root);
  let leafCursor = 0;

  function place(
    node: GameNode,
    depth: number,
    parent?: { x: number; y: number; id: string },
  ): number {
    const y = depth === 0 ? 44 : depth === 1 ? 132 : 226;
    let x = 0;
    if (!node.children || node.children.length === 0) {
      x = 46 + ((leafCursor + 0.5) / totalLeaves) * 588;
      leafCursor += 1;
    } else {
      const childXs = node.children.map((c) => place(c, depth + 1, undefined));
      // Re-place with real parent coordinate inside second pass below
      x = childXs.reduce((a, b) => a + b, 0) / childXs.length;
    }
    result.push({
      node,
      x,
      y,
      depth,
      parentX: parent?.x,
      parentY: parent?.y,
      parentId: parent?.id,
    });
    return x;
  }

  place(root, 0);
  const byId = new Map(result.map((r) => [r.node.id, r]));
  const edgesAttached: LayoutNode[] = [];
  function attach(node: GameNode, parentId?: string) {
    const cur = byId.get(node.id)!;
    const par = parentId ? byId.get(parentId) : undefined;
    edgesAttached.push({
      ...cur,
      parentX: par?.x,
      parentY: par?.y,
      parentId,
    });
    for (const c of node.children ?? []) attach(c, node.id);
  }
  attach(root);
  return edgesAttached;
}

function fmtBound(v: number): string {
  return v === -Infinity ? "-∞" : v === Infinity ? "+∞" : String(v);
}

export interface GameTreeVisualizerProps {
  root: GameNode;
  state: AdversarialState;
  showBounds: boolean;
}

export function GameTreeVisualizer({
  root,
  state,
  showBounds,
}: GameTreeVisualizerProps) {
  const layout = layoutTree(root);
  const prunedSet = new Set(state.prunedNodes);
  const evalLeafSet = new Set(state.evaluatedLeaves);
  const pvSet = new Set(state.principalVariation);
  const cutoffSet = new Set(state.cutoffNodes);

  return (
    <div className="space-y-2">
      <ScrollArea
        label="Game tree"
        className="rounded-xl border border-border bg-surface-muted p-2"
      >
        <svg
          viewBox="0 0 680 280"
          role="img"
          aria-label={`Adversarial game tree. Active node ${state.activeNodeId ?? "none"}. Evaluated ${state.evaluatedLeaves.length} leaves, pruned ${state.prunedLeaves.length}.`}
          className="min-w-[540px] w-full rounded-lg border border-border"
          style={{ backgroundColor: "var(--ed-viz-default-bg)" }}
        >
          {/* Edges */}
          {layout.map((item) => {
            if (item.parentX === undefined || item.parentY === undefined) return null;
            const isPruned = prunedSet.has(item.node.id);
            const isPv = pvSet.has(item.node.id) && pvSet.has(item.parentId ?? "");
            return (
              <g key={`edge-${item.node.id}`}>
                <line
                  x1={item.parentX}
                  y1={item.parentY + 18}
                  x2={item.x}
                  y2={item.y - 18}
                  stroke={
                    isPruned
                      ? "var(--ed-viz-conflict-border)"
                      : isPv
                        ? "var(--ed-viz-path-border)"
                        : "var(--ed-border-strong)"
                  }
                  strokeWidth={isPv ? 3 : isPruned ? 2 : 1.5}
                  strokeDasharray={isPruned ? "5 4" : undefined}
                />
                {isPruned ? (
                  <text
                    x={(item.parentX + item.x) / 2}
                    y={(item.parentY + item.y) / 2}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="var(--ed-viz-conflict-border)"
                  >
                    ✕
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Nodes */}
          {layout.map((item) => {
            const { node, x, y, depth } = item;
            const isLeaf = !node.children || node.children.length === 0;
            const isCurrent = node.id === state.activeNodeId;
            const isPruned = prunedSet.has(node.id);
            const isPv = pvSet.has(node.id);
            const isEval = evalLeafSet.has(node.id);
            const isCutoff = cutoffSet.has(node.id);
            const val = state.nodeValues[node.id];
            const bounds = state.nodeBounds[node.id];

            const fill = isCurrent
              ? "var(--ed-viz-current-bg)"
              : isPruned
                ? "var(--ed-viz-conflict-bg)"
                : isPv && state.outcome === "complete"
                  ? "var(--ed-viz-path-bg)"
                  : isEval
                    ? "var(--ed-viz-visited-bg)"
                    : "var(--ed-viz-default-bg)";
            const fg = isCurrent
              ? "var(--ed-viz-current-fg)"
              : isPruned
                ? "var(--ed-viz-conflict-fg)"
                : isPv && state.outcome === "complete"
                  ? "var(--ed-viz-path-fg)"
                  : isEval
                    ? "var(--ed-viz-visited-fg)"
                    : "var(--ed-viz-default-fg)";
            const stroke = isPruned
              ? "var(--ed-viz-conflict-border)"
              : isCutoff
                ? "var(--ed-viz-frontier-border)"
                : isCurrent
                  ? "var(--ed-viz-current-border)"
                  : isPv
                    ? "var(--ed-viz-path-border)"
                    : "var(--ed-viz-default-fg)";

            return (
              <g key={node.id}>
                {isLeaf ? (
                  <rect
                    x={x - 20}
                    y={y - 16}
                    width={40}
                    height={32}
                    rx={6}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isCurrent || isPv ? 2.4 : 1.5}
                    strokeDasharray={isPruned ? "4 2" : undefined}
                  />
                ) : node.role === "MAX" ? (
                  <polygon
                    points={`${x},${y - 22} ${x + 26},${y + 18} ${x - 26},${y + 18}`}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isCurrent || isPv ? 2.5 : 1.6}
                  />
                ) : (
                  <polygon
                    points={`${x - 26},${y - 18} ${x + 26},${y - 18} ${x},${y + 22}`}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isCurrent || isPv ? 2.5 : 1.6}
                  />
                )}

                <text
                  x={x}
                  y={isLeaf ? y + 4 : node.role === "MAX" ? y + 8 : y - 2}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={fg}
                >
                  {isLeaf
                    ? String(node.value ?? 0)
                    : val !== undefined
                      ? String(val)
                      : node.label}
                </text>

                {!isLeaf ? (
                  <text
                    x={x + 30}
                    y={y + 4}
                    fontSize="9"
                    fontWeight="600"
                    fill="var(--ed-muted)"
                  >
                    {node.label} ({node.role})
                  </text>
                ) : (
                  <text
                    x={x}
                    y={y + 29}
                    textAnchor="middle"
                    fontSize="9"
                    fill={isPruned ? "var(--ed-viz-conflict-border)" : "var(--ed-muted)"}
                  >
                    {isPruned ? "PRUNED" : node.label}
                  </text>
                )}

                {showBounds && bounds && !isLeaf ? (
                  <text
                    x={x}
                    y={depth === 0 ? y - 27 : y + 32}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="monospace"
                    fill="var(--ed-foreground-secondary)"
                  >
                    α={fmtBound(bounds.alpha)} β={fmtBound(bounds.beta)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </ScrollArea>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
        <span>▲ MAX node</span>
        <span>▼ MIN node</span>
        <span>■ Terminal leaf</span>
        <span className="font-mono">✕ Dashed = PRUNED</span>
        <span>Bold edge = Principal variation</span>
      </div>
    </div>
  );
}
