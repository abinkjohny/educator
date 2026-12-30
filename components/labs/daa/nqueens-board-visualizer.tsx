"use client";

import { Crown } from "lucide-react";
import { VizLegend } from "@/components/engine/viz-legend";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/cn";
import type { NQueensState } from "@/lib/algorithms/daa/types";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

export interface NQueensBoardVisualizerProps {
  state: NQueensState;
  totalSolutions: number;
  className?: string;
}

export function NQueensBoardVisualizer({
  state,
  totalSolutions,
  className,
}: NQueensBoardVisualizerProps) {
  const {
    n,
    placements,
    testingCell,
    conflictCells,
    visitedNodes,
    prunedBranches,
    backtracks,
    solved,
    impossible,
  } = state;

  const conflictSet = new Set(conflictCells.map((c) => `${c.row}:${c.col}`));
  const rows = Array.from({ length: n }, (_, r) => r);
  const cols = Array.from({ length: n }, (_, c) => c);

  return (
    <div
      role="region"
      aria-label={`${n}-Queens chessboard visualization`}
      className={cn("space-y-4 rounded-xl border border-border bg-surface p-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-foreground-secondary">
          <span>
            Nodes:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {visitedNodes}
            </strong>
          </span>
          <span>
            Pruned:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {prunedBranches}
            </strong>
          </span>
          <span>
            Backtracks:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {backtracks}
            </strong>
          </span>
          <Badge variant={solved ? "success" : impossible ? "error" : "neutral"}>
            {solved
              ? `Solved (${totalSolutions} total)`
              : impossible
                ? "0 solutions exist"
                : `${totalSolutions} total for n=${n}`}
          </Badge>
        </div>
        <VizLegend compact keys={["start", "current", "conflict", "path"]} />
      </div>

      <ScrollArea label={`${n} by ${n} N-Queens board`} className="flex py-1">
        <div
          role="table"
          aria-label={`${n} by ${n} N-Queens board`}
          className="mx-auto inline-grid min-w-min overflow-hidden rounded-lg border-2 border-border-strong"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(2.75rem, 3.5rem))` }}
        >
          {rows.map((r) => (
            <div key={r} role="row" className="contents">
              {cols.map((c) => {
                const hasQueen = placements[r] === c;
                const isTesting = testingCell?.row === r && testingCell?.col === c;
                const isConflictSource = conflictSet.has(`${r}:${c}`);
                const isDarkSquare = (r + c) % 2 === 1;

                const vizKey = hasQueen
                  ? solved
                    ? "path"
                    : isConflictSource
                      ? "conflict"
                      : "start"
                  : isTesting && conflictCells.length > 0
                    ? "conflict"
                    : isTesting
                      ? "current"
                      : null;

                const cellClass = vizKey
                  ? VIZ_STATE_META[vizKey].className
                  : isDarkSquare
                    ? "border border-border bg-surface-muted text-muted"
                    : "border border-border bg-surface text-muted";

                const label = hasQueen
                  ? isConflictSource
                    ? "Q, queen, attacks the tested square"
                    : "Q, queen"
                  : isTesting && conflictCells.length > 0
                    ? "!, conflict, pruned"
                    : isTesting
                      ? "?, testing"
                      : `${r},${c}, empty`;

                return (
                  <div
                    key={`${r}:${c}`}
                    role="cell"
                    aria-label={`${label}, row ${r}, column ${c}`}
                    className={cn(
                      "flex aspect-square flex-col items-center justify-center text-xs font-mono transition-colors",
                      cellClass,
                    )}
                  >
                    {hasQueen ? (
                      <>
                        <Crown className="h-4 w-4" aria-hidden="true" />
                        <span className="text-[9px] font-bold leading-none">
                          Q
                        </span>
                      </>
                    ) : isTesting && conflictCells.length > 0 ? (
                      <span className="font-bold">!</span>
                    ) : isTesting ? (
                      <span className="font-bold">?</span>
                    ) : (
                      <span className="text-[9px]">
                        {r},{c}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
