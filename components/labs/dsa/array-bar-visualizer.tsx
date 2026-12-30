"use client";

import { VizLegend } from "@/components/engine/viz-legend";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/cn";
import type { SortingState } from "@/lib/algorithms/dsa/types";
import type { VizStateKey } from "@/lib/engine/types";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

export interface ArrayBarVisualizerProps {
  state: SortingState;
  label?: string;
  isComplete?: boolean;
  className?: string;
}

interface BarRole {
  vizKey: VizStateKey;
  marker: string;
}

function resolveBarRole(
  idx: number,
  state: SortingState,
  activeSet: ReadonlySet<number>,
  swappedSet: ReadonlySet<number>,
  sortedSet: ReadonlySet<number>,
): BarRole {
  if (activeSet.has(idx)) {
    return { vizKey: "current", marker: "CUR" };
  }
  if (swappedSet.has(idx)) {
    return { vizKey: "conflict", marker: "SWAP" };
  }
  if (sortedSet.has(idx)) {
    return { vizKey: "path", marker: "OK" };
  }
  if (state.pivotIndex === idx) {
    return { vizKey: "start", marker: "PIV" };
  }
  if (state.keyIndex === idx) {
    return { vizKey: "frontier", marker: "KEY" };
  }
  if (
    state.frontierRange &&
    idx >= state.frontierRange[0] &&
    idx <= state.frontierRange[1]
  ) {
    return { vizKey: "frontier", marker: "RNG" };
  }
  return { vizKey: "default", marker: "" };
}

export function ArrayBarVisualizer({
  state,
  label = "Array sorting visualization",
  isComplete = false,
  className,
}: ArrayBarVisualizerProps) {
  const { array, metrics, frontierRange, pivotIndex } = state;
  const activeSet = new Set(state.activeIndices);
  const swappedSet = new Set(state.swappedIndices);
  const sortedSet = new Set(state.sortedIndices);

  if (array.length === 0) {
    return (
      <div
        role="region"
        aria-label={label}
        className={cn(
          "space-y-3 rounded-xl border border-border bg-surface-muted p-6 text-center",
          className,
        )}
      >
        <p className="text-sm font-medium text-foreground">
          Empty array — 0 elements to sort.
        </p>
        <p className="text-xs text-muted">
          Comparisons: <span className="tabular-nums font-mono">{metrics.comparisons}</span>{" "}
          · Writes: <span className="tabular-nums font-mono">{metrics.writes}</span>
        </p>
      </div>
    );
  }

  const maxPositive = Math.max(0, ...array);
  const maxNegative = Math.max(0, ...array.map((value) => -value));
  const hasNegative = maxNegative > 0;
  const positiveScale = Math.max(1, maxPositive);
  const negativeScale = Math.max(1, maxNegative);

  return (
    <div
      role="region"
      aria-label={label}
      className={cn("space-y-4 rounded-xl border border-border bg-surface p-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-foreground-secondary">
          <span>
            Comparisons:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {metrics.comparisons}
            </strong>
          </span>
          <span>
            Writes:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {metrics.writes}
            </strong>
          </span>
          {frontierRange ? (
            <span>
              Range:{" "}
              <strong className="tabular-nums font-mono text-foreground">
                [{frontierRange[0]}..{frontierRange[1]}]
              </strong>
            </span>
          ) : null}
          {pivotIndex !== undefined ? (
            <span>
              Pivot index:{" "}
              <strong className="tabular-nums font-mono text-foreground">
                {pivotIndex}
              </strong>
            </span>
          ) : null}
          {isComplete ? (
            <span className="font-semibold text-success-text">✓ Sorted</span>
          ) : null}
        </div>
        <VizLegend
          compact
          keys={["default", "current", "frontier", "conflict", "start", "path"]}
        />
      </div>

      <ScrollArea label="Array elements" className="pb-1">
        <div
          role="list"
          aria-label="Array elements"
          className="grid min-w-fit gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${array.length}, minmax(2.5rem, 1fr))`,
          }}
        >
          {array.map((value, idx) => {
            const { vizKey, marker } = resolveBarRole(
              idx,
              state,
              activeSet,
              swappedSet,
              sortedSet,
            );
            const meta = VIZ_STATE_META[vizKey];
            const isPositive = value > 0;
            const isNegative = value < 0;
            const posPct = isPositive
              ? Math.max(14, Math.round((value / positiveScale) * 100))
              : 0;
            const negPct = isNegative
              ? Math.max(16, Math.round((Math.abs(value) / negativeScale) * 100))
              : 0;

            return (
              <div
                key={idx}
                role="listitem"
                aria-label={`Index ${idx}, value ${value}${marker ? `, ${meta.label}` : ""}`}
                className="flex flex-col items-center gap-1"
              >
                <div className="flex h-36 w-full flex-col items-center justify-end gap-1">
                  {isPositive || value === 0 ? (
                    <span className="tabular-nums font-mono text-[11px] font-semibold text-foreground">
                      {value}
                    </span>
                  ) : null}
                  {isPositive ? (
                    <div
                      className={cn(
                        "flex w-full items-start justify-center rounded-t-md pt-1 transition-all duration-150",
                        meta.className,
                      )}
                      style={{ height: `${posPct}%` }}
                    >
                      {marker ? (
                        <span className="font-mono text-[9px] font-bold leading-none">
                          {marker}
                        </span>
                      ) : null}
                    </div>
                  ) : value === 0 ? (
                    <div
                      className={cn(
                        "flex h-5 w-full items-center justify-center rounded-sm font-mono text-[9px] font-bold",
                        meta.className,
                      )}
                    >
                      {marker || "0"}
                    </div>
                  ) : null}
                </div>

                <div
                  aria-hidden="true"
                  className={cn(
                    "w-full border-t",
                    hasNegative
                      ? "border-dashed border-border-strong"
                      : "border-border",
                  )}
                />

                {hasNegative ? (
                  <div className="flex h-24 w-full flex-col items-center justify-start gap-1">
                    {isNegative ? (
                      <>
                        <div
                          className={cn(
                            "flex w-full items-end justify-center rounded-b-md pb-1 transition-all duration-150",
                            meta.className,
                          )}
                          style={{ height: `${negPct}%` }}
                        >
                          {marker ? (
                            <span className="font-mono text-[9px] font-bold leading-none">
                              {marker}
                            </span>
                          ) : null}
                        </div>
                        <span className="tabular-nums font-mono text-[11px] font-semibold text-foreground">
                          {value}
                        </span>
                      </>
                    ) : null}
                  </div>
                ) : null}

                <span className="tabular-nums font-mono text-[10px] text-muted">
                  [{idx}]
                </span>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
