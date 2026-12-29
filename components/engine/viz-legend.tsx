import { cn } from "@/lib/cn";
import { ALL_VIZ_STATE_KEYS, type VizStateKey } from "@/lib/engine/types";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

export interface VizLegendProps {
  keys?: readonly VizStateKey[];
  compact?: boolean;
  className?: string;
}

export function VizLegend({
  keys = ALL_VIZ_STATE_KEYS,
  compact = false,
  className,
}: VizLegendProps) {
  return (
    <ul
      aria-label="Visualization state legend"
      className={cn(
        compact
          ? "flex flex-wrap items-center gap-2 text-xs"
          : "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {keys.map((key) => {
        const meta = VIZ_STATE_META[key];
        if (compact) {
          return (
            <li
              key={key}
              className="inline-flex items-center gap-1.5 text-foreground-secondary"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex h-4 min-w-4 items-center justify-center rounded px-1 font-mono text-[10px] font-semibold",
                  meta.className,
                )}
              >
                {meta.marker || "·"}
              </span>
              <span>{meta.label}</span>
            </li>
          );
        }
        return (
          <li key={key} className={cn("rounded-lg p-2.5", meta.className)}>
            <div className="text-xs font-semibold">{meta.label}</div>
            <div className="text-[11px] opacity-90">{meta.cue}</div>
          </li>
        );
      })}
    </ul>
  );
}
