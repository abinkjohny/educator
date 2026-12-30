"use client";

import { VizLegend } from "@/components/engine/viz-legend";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/cn";
import type { KnapsackState } from "@/lib/algorithms/daa/types";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

export interface KnapsackTableVisualizerProps {
  state: KnapsackState;
  className?: string;
}

export function KnapsackTableVisualizer({
  state,
  className,
}: KnapsackTableVisualizerProps) {
  const {
    capacity,
    items,
    table,
    currentCell,
    dependencyCells,
    tracebackCells,
    selectedItemIds,
  } = state;

  const cols = Array.from({ length: capacity + 1 }, (_, w) => w);
  const depSet = new Set(dependencyCells.map((c) => `${c.row}:${c.col}`));
  const traceSet = new Set(tracebackCells.map((c) => `${c.row}:${c.col}`));

  return (
    <div
      role="region"
      aria-label="0/1 Knapsack DP table"
      className={cn("space-y-4 rounded-xl border border-border bg-surface p-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-foreground-secondary">
          <span>
            Capacity W ={" "}
            <strong className="tabular-nums font-mono text-foreground">
              {capacity}
            </strong>
          </span>
          {selectedItemIds.length > 0 ? (
            <span>
              Selected:{" "}
              <strong className="font-mono text-success-text">
                {selectedItemIds.join(", ")}
              </strong>
            </span>
          ) : null}
        </div>
        <VizLegend compact keys={["default", "current", "frontier", "path"]} />
      </div>

      <ScrollArea label="Knapsack table">
        <table className="w-full border-collapse text-center font-mono text-xs">
          <thead>
            <tr>
              <th className="border border-border bg-surface-muted px-2 py-1.5 text-left font-semibold text-foreground">
                i \ w
              </th>
              {cols.map((w) => (
                <th
                  key={w}
                  className="border border-border bg-surface-muted px-2 py-1.5 font-semibold text-muted"
                >
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.map((row, rIdx) => {
              const label =
                rIdx === 0
                  ? "0 (none)"
                  : `${items[rIdx - 1].id} (w=${items[rIdx - 1].weight}, v=${items[rIdx - 1].value})`;
              return (
                <tr key={rIdx}>
                  <th className="whitespace-nowrap border border-border bg-surface-muted px-2 py-1.5 text-left font-medium text-foreground">
                    {label}
                  </th>
                  {row.map((val, cIdx) => {
                    const key = `${rIdx}:${cIdx}`;
                    const isCurrent =
                      currentCell?.row === rIdx && currentCell?.col === cIdx;
                    const isTrace = traceSet.has(key);
                    const isDep = depSet.has(key);
                    const vizKey = isTrace
                      ? "path"
                      : isCurrent
                        ? "current"
                        : isDep
                          ? "frontier"
                          : "default";
                    const meta = VIZ_STATE_META[vizKey];
                    const marker = isTrace
                      ? "✓"
                      : isCurrent
                        ? "CUR"
                        : isDep
                          ? "DEP"
                          : "";
                    return (
                      <td
                        key={cIdx}
                        aria-label={`dp[${rIdx}][${cIdx}] = ${val}${marker ? `, ${marker}` : ""}`}
                        className={cn(
                          "tabular-nums min-w-10 px-2 py-1.5",
                          meta.className,
                        )}
                      >
                        <div className="font-semibold">{val}</div>
                        {marker ? (
                          <div className="text-[9px] leading-none">
                            {marker}
                          </div>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  );
}
