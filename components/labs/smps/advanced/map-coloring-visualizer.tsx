"use client";

import type {
  ColorId,
  CspMapPreset,
  CspState,
} from "@/lib/algorithms/smps/advanced/csp/types";

const COLOR_TOKEN_STYLE: Readonly<
  Record<ColorId, { bg: string; fg: string; border: string; dash?: string }>
> = {
  R: {
    bg: "var(--ed-viz-conflict-bg)",
    fg: "var(--ed-viz-conflict-fg)",
    border: "var(--ed-viz-conflict-border)",
  },
  G: {
    bg: "var(--ed-viz-success-bg)",
    fg: "var(--ed-viz-success-fg)",
    border: "var(--ed-viz-success-border)",
  },
  B: {
    bg: "var(--ed-viz-visited-bg)",
    fg: "var(--ed-viz-visited-fg)",
    border: "var(--ed-viz-visited-border)",
  },
  Y: {
    bg: "var(--ed-viz-frontier-bg)",
    fg: "var(--ed-viz-frontier-fg)",
    border: "var(--ed-viz-frontier-border)",
  },
};

export interface MapColoringVisualizerProps {
  map: CspMapPreset;
  state: CspState;
}

export function MapColoringVisualizer({ map, state }: MapColoringVisualizerProps) {
  const byId = new Map(map.regions.map((r) => [r.id, r]));
  const prunedSet = new Set(state.prunedVars);

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-border bg-surface-muted p-2">
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-label={`Map coloring CSP ${map.name}. Assigned ${Object.keys(state.assignments).length} of ${map.regions.length} regions.`}
          className="aspect-[4/3] max-h-[360px] w-full rounded-lg border border-border"
          style={{ backgroundColor: "var(--ed-viz-default-bg)" }}
        >
          {map.edges.map(([u, v]) => {
            const a = byId.get(u)!;
            const b = byId.get(v)!;
            const conflict =
              state.assignments[u] !== undefined &&
              state.assignments[u] === state.assignments[v];
            return (
              <line
                key={`${u}-${v}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={
                  conflict ? "var(--ed-viz-conflict-border)" : "var(--ed-border-strong)"
                }
                strokeWidth={conflict ? 1.8 : 0.9}
              />
            );
          })}

          {map.regions.map((region) => {
            const assigned = state.assignments[region.id];
            const isActive = region.id === state.activeVar;
            const isWipeout = region.id === state.wipeoutVar;
            const isPruned = prunedSet.has(region.id);
            const paletteStyle = assigned ? COLOR_TOKEN_STYLE[assigned] : null;

            return (
              <g key={region.id}>
                <circle
                  cx={region.x}
                  cy={region.y}
                  r={isActive ? 8.2 : 7.4}
                  fill={
                    paletteStyle
                      ? paletteStyle.bg
                      : isWipeout
                        ? "var(--ed-viz-failure-bg)"
                        : "var(--ed-viz-default-bg)"
                  }
                  stroke={
                    isWipeout
                      ? "var(--ed-viz-failure-border)"
                      : isActive
                        ? "var(--ed-viz-current-border)"
                        : isPruned
                          ? "var(--ed-viz-frontier-border)"
                          : paletteStyle
                            ? paletteStyle.border
                            : "var(--ed-viz-default-fg)"
                  }
                  strokeWidth={isActive || isWipeout ? 1.6 : 0.9}
                  strokeDasharray={isPruned && !assigned ? "2 1.2" : undefined}
                />
                <text
                  x={region.x}
                  y={region.y - 0.6}
                  textAnchor="middle"
                  fontSize="3.4"
                  fontWeight="700"
                  fill={
                    paletteStyle
                      ? paletteStyle.fg
                      : isWipeout
                        ? "var(--ed-viz-failure-fg)"
                        : "var(--ed-viz-default-fg)"
                  }
                >
                  {region.label}
                </text>
                <text
                  x={region.x}
                  y={region.y + 3.6}
                  textAnchor="middle"
                  fontSize="2.8"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill={
                    paletteStyle
                      ? paletteStyle.fg
                      : isWipeout
                        ? "var(--ed-viz-failure-fg)"
                        : "var(--ed-muted)"
                  }
                >
                  {assigned ? assigned : isWipeout ? "!" : "?"}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
        <span>Letter badges R / G / B / Y encode colors non-visually</span>
        <span>Dashed = pruned domain</span>
        <span>! = conflict / empty-domain wipeout</span>
      </div>
    </div>
  );
}
