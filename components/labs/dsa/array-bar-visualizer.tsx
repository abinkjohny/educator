"use client";

import type { ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/cn";
import type { HeldValues, SortingState } from "@/lib/algorithms/dsa/types";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

/** Dashed and without a fill, for values that no longer count. */
const OUTDATED = "border border-dashed border-border-strong bg-surface text-muted";

const BAR_MARKS = {
  CUR: { label: "Current", className: VIZ_STATE_META.current.className },
  SWAP: { label: "Swapped", className: VIZ_STATE_META.conflict.className },
  NEW: { label: "Just written", className: VIZ_STATE_META.success.className },
  OLD: { label: "Old value", className: OUTDATED },
  OK: { label: "Sorted", className: VIZ_STATE_META.path.className },
  PIV: { label: "Pivot", className: VIZ_STATE_META.start.className },
  RNG: { label: "Current range", className: VIZ_STATE_META.frontier.className },
} as const;

export type BarMark = keyof typeof BAR_MARKS;

export interface ArrayBarVisualizerProps {
  state: SortingState;
  /** The marks this sort uses, explained in the legend. */
  legend: readonly BarMark[];
  /** Explains the boxes below the bars. */
  note?: ReactNode;
  label?: string;
  isComplete?: boolean;
  className?: string;
}

function markOf(index: number, state: SortingState): BarMark | null {
  if (state.activeIndices.includes(index)) return "CUR";
  // Sorts that hold values outside the array copy them back. They never swap.
  if (state.swappedIndices.includes(index)) return state.held ? "NEW" : "SWAP";
  if (state.staleIndices?.includes(index)) return "OLD";
  if (state.sortedIndices.includes(index)) return "OK";
  if (state.pivotIndex === index) return "PIV";
  const [low, high] = state.frontierRange ?? [0, -1];
  return index >= low && index <= high ? "RNG" : null;
}

function Legend({ marks }: { marks: readonly BarMark[] }) {
  return (
    <ul aria-label="Marks on the bars" className="flex flex-wrap items-center gap-2">
      {marks.map((mark) => (
        <li key={mark} className="inline-flex items-center gap-1.5 text-foreground-secondary">
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-4 items-center justify-center rounded px-1 font-mono text-[10px] font-semibold",
              BAR_MARKS[mark].className,
            )}
          >
            {mark}
          </span>
          {BAR_MARKS[mark].label}
        </li>
      ))}
    </ul>
  );
}

/** Values outside the array, each below the slot it came from or is going to. */
function HeldRow({ held, columns }: { held: readonly HeldValues[]; columns: string }) {
  return (
    // As tall when empty, so the controls below stay in place.
    <div className="grid min-h-14 gap-1.5" style={{ gridTemplateColumns: columns }}>
      {held.length === 0 ? (
        <p className="col-span-full self-center text-xs text-muted">
          No values are held outside the array now.
        </p>
      ) : null}
      {held.map(({ name, values, startIndex, used, comparing }) => (
        <div
          key={name}
          className="space-y-1"
          style={{ gridColumn: `${startIndex + 1} / span ${values.length}` }}
        >
          <p className="text-[11px] font-semibold leading-none text-foreground-secondary">{name}</p>
          <ul
            aria-label={name}
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))` }}
          >
            {values.map((value, index) => {
              const status =
                index < used
                  ? "back in the array"
                  : index === used && comparing
                    ? "current"
                    : "waiting";
              return (
                <li
                  key={index}
                  aria-label={`${value}, ${status}`}
                  className={cn(
                    "flex h-10 flex-col items-center justify-center rounded-md font-mono",
                    status === "current"
                      ? BAR_MARKS.CUR.className
                      : status === "waiting"
                        ? VIZ_STATE_META.default.className
                        : OUTDATED,
                  )}
                >
                  <span className="tabular-nums text-xs font-semibold leading-tight">{value}</span>
                  {status === "waiting" ? null : (
                    <span className="text-[9px] font-bold leading-none">
                      {status === "current" ? "CUR" : "USED"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ArrayBarVisualizer({
  state,
  legend,
  note,
  label = "Array sorting visualization",
  isComplete = false,
  className,
}: ArrayBarVisualizerProps) {
  const { array, metrics, frontierRange, pivotIndex } = state;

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
  const columns = `repeat(${array.length}, minmax(2.5rem, 1fr))`;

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
        <Legend marks={legend} />
      </div>

      <ScrollArea label="Array elements" className="pb-1">
        <div className="min-w-fit space-y-2">
          <div
            role="list"
            aria-label="Array elements"
            className="grid gap-1.5"
            style={{ gridTemplateColumns: columns }}
          >
            {array.map((value, idx) => {
              const mark = markOf(idx, state);
              const barClass = mark
                ? BAR_MARKS[mark].className
                : VIZ_STATE_META.default.className;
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
                  aria-label={`Index ${idx}, value ${value}${mark ? `, ${BAR_MARKS[mark].label}` : ""}`}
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
                          barClass,
                        )}
                        style={{ height: `${posPct}%` }}
                      >
                        {mark ? (
                          <span className="font-mono text-[9px] font-bold leading-none">
                            {mark}
                          </span>
                        ) : null}
                      </div>
                    ) : value === 0 ? (
                      <div
                        className={cn(
                          "flex h-5 w-full items-center justify-center rounded-sm font-mono text-[9px] font-bold",
                          barClass,
                        )}
                      >
                        {mark ?? "0"}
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
                              barClass,
                            )}
                            style={{ height: `${negPct}%` }}
                          >
                            {mark ? (
                              <span className="font-mono text-[9px] font-bold leading-none">
                                {mark}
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
          {state.held ? <HeldRow held={state.held} columns={columns} /> : null}
        </div>
      </ScrollArea>
      {note ? <p className="text-xs text-foreground-secondary">{note}</p> : null}
    </div>
  );
}
