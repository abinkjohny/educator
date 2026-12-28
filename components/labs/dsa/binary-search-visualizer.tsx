"use client";

import { VizLegend } from "@/components/engine/viz-legend";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { BinarySearchState } from "@/lib/algorithms/dsa/binary-search";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

export interface BinarySearchVisualizerProps {
  values: readonly number[];
  target: number;
  state: BinarySearchState;
  onSortAscending?: () => void;
  className?: string;
}

export function BinarySearchVisualizer({
  values,
  target,
  state,
  onSortAscending,
  className,
}: BinarySearchVisualizerProps) {
  const outcomeMeta =
    state.outcome === "found"
      ? { label: `Found at index ${state.mid}`, variant: "success" as const }
      : state.outcome === "not_found"
        ? { label: "Not found (-1)", variant: "error" as const }
        : state.outcome === "invalid_unsorted"
          ? { label: "Unsorted input rejected", variant: "error" as const }
          : { label: `Searching [${state.low}..${state.high}]`, variant: "primary" as const };

  return (
    <div
      role="region"
      aria-label="Binary Search visualization"
      className={cn("space-y-4 rounded-xl border border-border bg-surface p-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={outcomeMeta.variant}>{outcomeMeta.label}</Badge>
          <span className="text-foreground-secondary">
            Target:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {target}
            </strong>
          </span>
        </div>
        <VizLegend
          compact
          keys={["default", "current", "visited", "path", "failure"]}
        />
      </div>

      {state.outcome === "invalid_unsorted" ? (
        <div
          role="alert"
          className="space-y-2 rounded-lg border border-error bg-error-subtle p-4 text-sm text-error-text"
        >
          <p className="font-semibold">
            Binary Search requires ascending sorted input.
          </p>
          <p className="text-xs leading-relaxed">
            The current array is out of order, so halving the search window could
            discard the target. Sort the array ascending or switch to a sorting lab.
          </p>
          {onSortAscending ? (
            <button
              type="button"
              onClick={onSortAscending}
              className="cursor-pointer rounded-md border border-error bg-surface px-3 py-1.5 text-xs font-semibold text-error-text transition-colors hover:bg-surface-muted"
            >
              Sort input ascending
            </button>
          ) : null}
        </div>
      ) : null}

      {values.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface-muted p-6 text-center text-sm text-foreground-secondary">
          Empty sorted array — target{" "}
          <span className="tabular-nums font-mono font-semibold text-foreground">
            {target}
          </span>{" "}
          cannot be found (returns <span className="font-mono">-1</span>).
        </div>
      ) : (
        <div
          role="list"
          aria-label="Binary Search array cells"
          className="flex flex-wrap gap-2"
        >
          {values.map((value, idx) => {
            const isEliminated =
              state.outcome !== "invalid_unsorted" &&
              (idx < state.low || idx > state.high);
            const isMid = state.mid === idx;
            const isFound = isMid && state.outcome === "found";
            const vizKey =
              state.outcome === "invalid_unsorted"
                ? "failure"
                : isFound
                  ? "path"
                  : isMid
                    ? "current"
                    : isEliminated
                      ? "visited"
                      : "default";
            const meta = VIZ_STATE_META[vizKey];

            const pointers: string[] = [];
            if (state.outcome !== "invalid_unsorted") {
              if (idx === state.low) pointers.push("LO");
              if (idx === state.mid) pointers.push("MID");
              if (idx === state.high) pointers.push("HI");
            }

            return (
              <div
                key={idx}
                role="listitem"
                aria-label={`Index ${idx}, value ${value}${pointers.length ? `, pointers ${pointers.join(" ")}` : ""}${isEliminated ? ", eliminated" : ""}`}
                className="flex min-w-14 flex-col items-center gap-1"
              >
                <div
                  className={cn(
                    "flex w-full flex-col items-center justify-center rounded-lg px-2.5 py-2.5 text-center transition-colors",
                    meta.className,
                    isEliminated && "opacity-65",
                  )}
                >
                  <span className="tabular-nums font-mono text-sm font-semibold">
                    {value}
                  </span>
                  <span className="font-mono text-[10px] leading-tight opacity-85">
                    {isFound ? "✓" : meta.marker || `[${idx}]`}
                  </span>
                </div>
                <span className="tabular-nums font-mono text-[10px] text-muted">
                  [{idx}]
                </span>
                <div className="flex min-h-4 flex-wrap items-center justify-center gap-1">
                  {pointers.map((pointer) => (
                    <span
                      key={pointer}
                      className="rounded border border-primary bg-primary-subtle px-1 py-0.5 font-mono text-[9px] font-bold leading-none text-primary-text"
                    >
                      {pointer}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
