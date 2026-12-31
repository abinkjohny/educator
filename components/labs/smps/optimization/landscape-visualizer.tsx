"use client";

import {
  coordKey,
  formatCoord,
} from "@/lib/algorithms/smps/optimization/local-search/landscapes";
import type {
  LandscapeCoord,
  LandscapePreset,
} from "@/lib/algorithms/smps/optimization/local-search/types";
import { cn } from "@/lib/cn";

export interface LandscapeVisualizerProps {
  landscape: LandscapePreset;
  current: LandscapeCoord;
  best: LandscapeCoord;
  visitedKeys: readonly string[];
  tabuKeys: readonly string[];
  candidate: LandscapeCoord | null;
  onSelectStart?: (coord: LandscapeCoord) => void;
}

export function LandscapeVisualizer({
  landscape,
  current,
  best,
  visitedKeys,
  tabuKeys,
  candidate,
  onSelectStart,
}: LandscapeVisualizerProps) {
  const visitedSet = new Set(visitedKeys);
  const tabuSet = new Set(tabuKeys);
  const currentKey = coordKey(current);
  const bestKey = coordKey(best);
  const globalKey = coordKey(landscape.globalMax);
  const candKey = candidate ? coordKey(candidate) : null;

  if (landscape.kind === "1d") {
    const values = landscape.grid[0];
    const maxVal = Math.max(...values, 100);
    const width = 640;
    const height = 220;
    const padL = 38;
    const padR = 20;
    const padT = 24;
    const padB = 34;

    const sx = (idx: number) =>
      padL + (idx / Math.max(1, values.length - 1)) * (width - padL - padR);
    const sy = (val: number) =>
      padT + (1 - val / maxVal) * (height - padT - padB);

    const lineD = values
      .map((v, i) => `${i === 0 ? "M" : "L"} ${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`)
      .join(" ");
    const areaD = `${lineD} L ${sx(values.length - 1).toFixed(1)} ${height - padB} L ${sx(0).toFixed(1)} ${height - padB} Z`;

    return (
      <div className="space-y-2">
        <div className="overflow-hidden rounded-xl border border-border bg-surface-muted p-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`${landscape.name}. Current position ${formatCoord(current, landscape)}, height ${landscape.grid[0][current.col]}.`}
            className="w-full rounded-lg border border-border"
            style={{ backgroundColor: "var(--ed-viz-default-bg)" }}
          >
            <path
              d={areaD}
              fill="var(--ed-viz-visited-bg)"
              fillOpacity="0.6"
            />
            <path
              d={lineD}
              fill="none"
              stroke="var(--ed-viz-visited-border)"
              strokeWidth="2.5"
            />

            {values.map((val, col) => {
              const coord = { row: 0, col };
              const key = coordKey(coord);
              const isCurrent = key === currentKey;
              const isGlobal = key === globalKey;
              const isTabu = tabuSet.has(key);
              const isVisited = visitedSet.has(key);
              const isBest = key === bestKey;
              const isCand = key === candKey;

              return (
                <g
                  key={key}
                  onClick={() => onSelectStart?.(coord)}
                  className={onSelectStart ? "cursor-pointer" : undefined}
                >
                  {isTabu ? (
                    <circle
                      cx={sx(col)}
                      cy={sy(val)}
                      r={13}
                      fill="none"
                      stroke="var(--ed-viz-conflict-border)"
                      strokeWidth="2"
                      strokeDasharray="3 2"
                    />
                  ) : null}
                  <circle
                    cx={sx(col)}
                    cy={sy(val)}
                    r={isCurrent ? 9 : isGlobal ? 8 : 5.5}
                    fill={
                      isCurrent
                        ? "var(--ed-viz-current-bg)"
                        : isGlobal
                          ? "var(--ed-viz-goal-bg)"
                          : isBest
                            ? "var(--ed-viz-path-bg)"
                            : isVisited
                              ? "var(--ed-viz-frontier-bg)"
                              : "var(--ed-viz-default-bg)"
                    }
                    stroke={
                      isCand
                        ? "var(--ed-viz-frontier-border)"
                        : isCurrent
                          ? "var(--ed-viz-current-border)"
                          : "var(--ed-viz-default-fg)"
                    }
                    strokeWidth={isCurrent || isGlobal ? 2.2 : 1.3}
                  />
                  {isGlobal ? (
                    <text
                      x={sx(col)}
                      y={sy(val) - 13}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="var(--ed-viz-goal-border)"
                    >
                      G ({val}){isTabu ? " T" : ""}
                    </text>
                  ) : isTabu ? (
                    <text
                      x={sx(col)}
                      y={sy(val) - 15}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill="var(--ed-viz-conflict-border)"
                    >
                      T
                    </text>
                  ) : (
                    <text
                      x={sx(col)}
                      y={sy(val) - 11}
                      textAnchor="middle"
                      fontSize="9"
                      fill="var(--ed-muted)"
                    >
                      {val}
                    </text>
                  )}
                  <text
                    x={sx(col)}
                    y={height - 14}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--ed-muted)"
                  >
                    {col}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <Legend />
      </div>
    );
  }

  // 2D elevation heatmap grid
  const cols = landscape.grid[0].length;
  return (
    <div className="space-y-2">
      <div
        role="table"
        aria-label={`${landscape.name} elevation grid`}
        className="grid gap-1.5 rounded-xl border border-border bg-surface-muted p-3"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {landscape.grid.map((rowValues, row) => (
          <div key={row} role="row" className="contents">
            {rowValues.map((val, col) => {
              const coord = { row, col };
              const key = coordKey(coord);
              const isCurrent = key === currentKey;
              const isGlobal = key === globalKey;
              const isBest = key === bestKey;
              const isVisited = visitedSet.has(key);
              const isTabu = tabuSet.has(key);
              const isRidgeDiag = landscape.trapType === "ridge" && row === col;
              const marker = [isGlobal && "G", isCurrent && "CUR", isTabu && "T"]
                .filter(Boolean)
                .join(" ");

              return (
                <div key={key} role="cell" className="contents">
                  <button
                    type="button"
                    aria-label={`${val}${marker && ` ${marker}`}, elevation ${val}, row ${row}, column ${col}${isGlobal ? ", global max" : ""}${isCurrent ? ", current" : ""}${isTabu ? ", tabu" : ""}`}
                    onClick={() => onSelectStart?.(coord)}
                    className={cn(
                      "relative flex h-12 cursor-pointer flex-col items-center justify-center rounded-md border text-xs font-mono transition-colors",
                      isCurrent
                        ? "border-2 font-bold"
                        : isTabu
                          ? "border-2 border-dashed"
                          : "border",
                    )}
                    style={{
                      backgroundColor: isCurrent
                        ? "var(--ed-viz-current-bg)"
                        : isGlobal
                          ? "var(--ed-viz-goal-bg)"
                          : isBest
                            ? "var(--ed-viz-path-bg)"
                            : isVisited
                              ? "var(--ed-viz-frontier-bg)"
                              : isRidgeDiag
                                ? "var(--ed-viz-visited-bg)"
                                : "var(--ed-viz-default-bg)",
                      color: isCurrent
                        ? "var(--ed-viz-current-fg)"
                        : isGlobal
                          ? "var(--ed-viz-goal-fg)"
                          : isBest
                            ? "var(--ed-viz-path-fg)"
                            : isVisited
                              ? "var(--ed-viz-frontier-fg)"
                              : isRidgeDiag
                                ? "var(--ed-viz-visited-fg)"
                                : "var(--ed-viz-default-fg)",
                      borderColor: isTabu
                        ? "var(--ed-viz-conflict-border)"
                        : isCurrent
                          ? "var(--ed-viz-current-border)"
                          : "var(--ed-viz-default-border)",
                    }}
                  >
                    <span>{val}</span>{" "}
                    <span className="text-[10px] leading-none">
                      {marker}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <Legend />
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full border"
          style={{
            backgroundColor: "var(--ed-viz-current-bg)",
            borderColor: "var(--ed-viz-current-border)",
          }}
        />
        Current (CUR)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full border"
          style={{
            backgroundColor: "var(--ed-viz-goal-bg)",
            borderColor: "var(--ed-viz-goal-border)",
          }}
        />
        Global Max (G)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full border border-dashed"
          style={{ borderColor: "var(--ed-viz-conflict-border)" }}
        />
        Tabu: forbidden now (T)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full border"
          style={{
            backgroundColor: "var(--ed-viz-frontier-bg)",
            borderColor: "var(--ed-viz-frontier-border)",
          }}
        />
        Visited trail
      </span>
    </div>
  );
}
