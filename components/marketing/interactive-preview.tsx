"use client";

import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { VizLegend } from "@/components/engine/viz-legend";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";
import { binarySearchDefinition } from "@/lib/preview/binary-search";

const SAMPLE_ARRAY = [4, 11, 18, 25, 34, 42, 57, 68, 79] as const;
const TARGET_OPTIONS = [57, 18, 42, 31] as const;

export function InteractivePreview() {
  const [target, setTarget] = useState<number>(57);

  const trace = useMemo(
    () => binarySearchDefinition.run({ values: SAMPLE_ARRAY, target }),
    [target],
  );
  const playback = useTracePlayback(trace.steps);
  const current = playback.currentStep?.state ?? trace.steps[0].state;

  return (
    <div
      aria-label="Interactive Binary Search preview"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-foreground">
            Live Preview · Binary Search
          </p>
          <p className="text-xs text-muted">
            Powered by M3 engine · Target:{" "}
            <strong className="font-mono text-foreground">{target}</strong>
          </p>
        </div>
        <LearningModeSwitcher compact />
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted">Find:</span>
            {TARGET_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setTarget(value)}
                aria-pressed={target === value}
                className={[
                  "cursor-pointer rounded-md border px-2 py-1 font-mono font-medium transition-colors",
                  target === value
                    ? "border-primary bg-primary-subtle text-primary-text"
                    : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted",
                ].join(" ")}
              >
                {value}
              </button>
            ))}
          </div>
          <VizLegend compact keys={["current", "visited", "path"]} />
        </div>

        <div
          className="grid grid-cols-9 gap-1.5"
          role="list"
          aria-label="Sorted array cells"
        >
          {SAMPLE_ARRAY.map((value, idx) => {
            const isEliminated = idx < current.low || idx > current.high;
            const isMid = current.mid === idx;
            const isFound = isMid && current.outcome === "found";

            const vizKey = isFound
              ? "path"
              : isMid
                ? "current"
                : isEliminated
                  ? "visited"
                  : "default";
            const meta = VIZ_STATE_META[vizKey];

            return (
              <div
                key={value}
                role="listitem"
                className={`flex flex-col items-center justify-center rounded-lg px-1 py-2 text-center transition-colors ${meta.className} ${isEliminated ? "opacity-65" : ""}`}
              >
                <span className="tabular-nums font-mono text-xs font-semibold sm:text-sm">
                  {value}
                </span>
                <span className="text-[10px] leading-tight opacity-85">
                  {meta.marker || `[${idx}]`}
                </span>
              </div>
            );
          })}
        </div>

        <PlaybackControls
          playback={playback}
          ariaLabel="Binary Search preview playback"
          compact
          showSpeed={false}
          className="border-t border-border pt-3"
        />
      </div>
    </div>
  );
}
