"use client";

import type { TspConvergencePoint } from "@/lib/algorithms/smps/optimization/tsp/types";

export interface ConvergenceChartProps {
  history: readonly TspConvergencePoint[];
  exactCost?: number | null;
  label?: string;
}

export function ConvergenceChart({
  history,
  exactCost = null,
  label = "Tour length convergence",
}: ConvergenceChartProps) {
  if (history.length < 2) {
    return (
      <div className="rounded-lg border border-border bg-surface-muted px-3 py-4 text-xs text-muted">
        Advance playback to inspect convergence across iterations.
      </div>
    );
  }

  const width = 360;
  const height = 140;
  const padL = 42;
  const padR = 12;
  const padT = 12;
  const padB = 22;

  const allValues = history.flatMap((pt) =>
    [pt.currentCost, pt.bestCost, exactCost ?? null].filter(
      (v): v is number => typeof v === "number" && Number.isFinite(v),
    ),
  );
  const minVal = Math.min(...allValues) * 0.94;
  const maxVal = Math.max(...allValues) * 1.04;
  const range = Math.max(1, maxVal - minVal);
  const maxStep = Math.max(1, history[history.length - 1].step);

  const sx = (step: number) => padL + (step / maxStep) * (width - padL - padR);
  const sy = (val: number) =>
    padT + (1 - (val - minVal) / range) * (height - padT - padB);

  const bestPath = history
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${sx(pt.step).toFixed(1)} ${sy(pt.bestCost).toFixed(1)}`)
    .join(" ");
  const currentPath = history
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${sx(pt.step).toFixed(1)} ${sy(pt.currentCost).toFixed(1)}`)
    .join(" ");

  return (
    <div className="space-y-1.5 rounded-lg border border-border bg-surface-muted p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-foreground">{label}</span>
        <div className="flex items-center gap-3 text-muted">
          <span>Solid: best</span>
          <span>Dashed: current</span>
          {exactCost !== null ? <span>Dotted: exact ({exactCost.toFixed(1)})</span> : null}
        </div>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${label}. Final best cost ${history[history.length - 1].bestCost.toFixed(1)}.`}
        className="w-full"
      >
        <line
          x1={padL}
          y1={padT}
          x2={padL}
          y2={height - padB}
          stroke="var(--ed-border-strong)"
          strokeWidth="1"
        />
        <line
          x1={padL}
          y1={height - padB}
          x2={width - padR}
          y2={height - padB}
          stroke="var(--ed-border-strong)"
          strokeWidth="1"
        />
        <text x={padL - 5} y={padT + 6} textAnchor="end" fontSize="9" fill="var(--ed-muted)">
          {maxVal.toFixed(0)}
        </text>
        <text
          x={padL - 5}
          y={height - padB}
          textAnchor="end"
          fontSize="9"
          fill="var(--ed-muted)"
        >
          {minVal.toFixed(0)}
        </text>
        <text x={padL} y={height - 6} fontSize="9" fill="var(--ed-muted)">
          0
        </text>
        <text x={width - padR} y={height - 6} textAnchor="end" fontSize="9" fill="var(--ed-muted)">
          step {maxStep}
        </text>

        {exactCost !== null ? (
          <line
            x1={padL}
            y1={sy(exactCost)}
            x2={width - padR}
            y2={sy(exactCost)}
            stroke="var(--ed-viz-goal-border)"
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />
        ) : null}

        <path
          d={currentPath}
          fill="none"
          stroke="var(--ed-viz-current-border)"
          strokeWidth="1.3"
          strokeDasharray="4 3"
          strokeOpacity="0.8"
        />
        <path
          d={bestPath}
          fill="none"
          stroke="var(--ed-viz-path-border)"
          strokeWidth="2.1"
        />
      </svg>
    </div>
  );
}
