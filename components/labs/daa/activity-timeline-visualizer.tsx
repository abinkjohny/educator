"use client";

import { VizLegend } from "@/components/engine/viz-legend";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/cn";
import type { ActivitySelectionState } from "@/lib/algorithms/daa/types";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

export interface ActivityTimelineVisualizerProps {
  state: ActivitySelectionState;
  className?: string;
}

export function ActivityTimelineVisualizer({
  state,
  className,
}: ActivityTimelineVisualizerProps) {
  const { activities, statuses, lastFinish, selectedIds } = state;

  if (activities.length === 0) {
    return (
      <div
        role="region"
        aria-label="Activity Selection timeline"
        className={cn(
          "rounded-xl border border-border bg-surface-muted p-6 text-center text-sm text-foreground-secondary",
          className,
        )}
      >
        No activities provided — 0 meetings selected.
      </div>
    );
  }

  const maxTime = Math.max(1, ...activities.map((a) => a.finish));
  const ticks = Array.from({ length: maxTime + 1 }, (_, t) => t);

  return (
    <div
      role="region"
      aria-label="Activity Selection timeline"
      className={cn("space-y-4 rounded-xl border border-border bg-surface p-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-foreground-secondary">
          <span>
            Selected:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {selectedIds.length}
            </strong>{" "}
            {selectedIds.length > 0 ? `(${selectedIds.join(", ")})` : ""}
          </span>
          <span>
            Last finish:{" "}
            <strong className="tabular-nums font-mono text-foreground">
              {lastFinish ?? "—"}
            </strong>
          </span>
        </div>
        <VizLegend compact keys={["default", "current", "path", "conflict"]} />
      </div>

      <ScrollArea label="Activity timeline" className="pb-1">
        {/* The padding keeps the last tick label, centred on the edge, inside. */}
        <div className="min-w-[460px] space-y-2 pr-2">
          <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-end gap-2 text-[10px] font-mono text-muted">
            <span>Activity</span>
            <div className="relative h-4">
              {ticks
                .filter((t) => maxTime <= 12 || t % 2 === 0 || t === maxTime)
                .map((t) => (
                  <span
                    key={t}
                    className="absolute -translate-x-1/2"
                    style={{ left: `${(t / maxTime) * 100}%` }}
                  >
                    {t}
                  </span>
                ))}
            </div>
          </div>

          <div className="relative space-y-1.5">
            {activities.map((act, idx) => {
              const status = statuses[idx];
              const vizKey =
                status === "selected"
                  ? "path"
                  : status === "rejected"
                    ? "conflict"
                    : status === "active"
                      ? "current"
                      : "default";
              const meta = VIZ_STATE_META[vizKey];
              const marker =
                status === "selected"
                  ? "KEEP"
                  : status === "rejected"
                    ? "SKIP"
                    : status === "active"
                      ? "CUR"
                      : "";
              const leftPct = (act.start / maxTime) * 100;
              const widthPct = Math.max(4, ((act.finish - act.start) / maxTime) * 100);

              return (
                <div
                  key={act.id}
                  className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-2"
                >
                  <span className="truncate font-mono text-xs text-foreground">
                    {act.id}{" "}
                    <span className="text-muted">
                      [{act.start},{act.finish}]
                    </span>
                  </span>
                  <div className="relative h-7 rounded bg-surface-muted">
                    {lastFinish !== null ? (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-dashed border-primary"
                        style={{ left: `${(lastFinish / maxTime) * 100}%` }}
                      />
                    ) : null}
                    <div
                      aria-label={`${act.id} from ${act.start} to ${act.finish}, ${status}`}
                      className={cn(
                        "absolute top-0.5 bottom-0.5 flex items-center justify-center rounded px-1.5 font-mono text-[10px] font-bold transition-colors",
                        meta.className,
                      )}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    >
                      {marker || `${act.start}–${act.finish}`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
