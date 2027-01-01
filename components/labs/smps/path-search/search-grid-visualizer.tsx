"use client";

import { VizLegend } from "@/components/engine/viz-legend";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  cellCost,
  coordKey,
  sameCoord,
} from "@/lib/algorithms/smps/path-search/grid";
import type {
  GridCoord,
  SearchGrid,
  SearchState,
} from "@/lib/algorithms/smps/path-search/types";
import { cn } from "@/lib/cn";
import { VIZ_STATE_META } from "@/lib/engine/viz-states";

export type GridEditTool = "wall" | "weight" | "start" | "goal";

export interface SearchGridVisualizerProps {
  grid: SearchGrid;
  state: SearchState;
  editTool: GridEditTool;
  onCellClick: (cell: GridCoord) => void;
  showScores?: boolean;
  note?: string;
  className?: string;
}

export function SearchGridVisualizer({
  grid,
  state,
  editTool,
  onCellClick,
  showScores = false,
  note,
  className,
}: SearchGridVisualizerProps) {
  const wallSet = new Set(grid.walls);
  const openSet = new Set(state.open.map(coordKey));
  const closedSet = new Set(state.closed.map(coordKey));
  const pathSet = new Set(state.path.map(coordKey));
  const rows = Array.from({ length: grid.rows }, (_, r) => r);
  const cols = Array.from({ length: grid.cols }, (_, c) => c);

  return (
    <div
      role="region"
      aria-label="Editable path search grid"
      className={cn(
        "space-y-4 rounded-xl border border-border bg-surface p-4",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-foreground-secondary">
          Click cells to apply:{" "}
          <strong className="font-semibold text-foreground">
            {editTool === "wall"
              ? "Toggle Wall"
              : editTool === "weight"
                ? "Toggle Heavy Terrain (cost=3)"
                : editTool === "start"
                  ? "Move Start (S)"
                  : "Move Goal (G)"}
          </strong>
        </span>
        <VizLegend
          compact
          keys={["start", "goal", "wall", "frontier", "visited", "current", "path"]}
        />
      </div>

      <ScrollArea label={`${grid.rows} by ${grid.cols} search grid`} className="pb-1">
        <div
          role="table"
          aria-label={`${grid.rows} by ${grid.cols} search grid`}
          className="inline-grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${grid.cols}, minmax(2.75rem, 3.5rem))`,
          }}
        >
          {rows.map((r) => (
            <div key={r} role="row" className="contents">
              {cols.map((c) => {
                const coord: GridCoord = { row: r, col: c };
                const key = coordKey(coord);
                const isStart = sameCoord(coord, grid.start);
                const isGoal = sameCoord(coord, grid.goal);
                const isWallCell = !isStart && !isGoal && wallSet.has(key);
                const isCurrent =
                  state.current !== null && sameCoord(coord, state.current);
                const isOnPath = pathSet.has(key);
                const isOpen = openSet.has(key);
                const isClosed = closedSet.has(key);
                const cost = cellCost(grid, coord);
                const score = state.scores[key];

                const vizKey = isStart
                  ? "start"
                  : isGoal
                    ? "goal"
                    : isWallCell
                      ? "wall"
                      : isOnPath
                        ? "path"
                        : isCurrent
                          ? "current"
                          : isOpen
                            ? "frontier"
                            : isClosed
                              ? "visited"
                              : "default";

                const meta = VIZ_STATE_META[vizKey];
                const marker = isStart
                  ? "S"
                  : isGoal
                    ? "G"
                    : isWallCell
                      ? "WALL"
                      : isOnPath
                        ? "PATH"
                        : isCurrent
                          ? "CUR"
                          : isOpen
                            ? "OPEN"
                            : isClosed
                              ? "CLSD"
                              : cost > 1
                                ? `w=${cost}`
                                : "";

                const ariaState = isStart
                  ? "start"
                  : isGoal
                    ? "goal"
                    : isWallCell
                      ? "wall"
                      : isOnPath
                        ? "final path"
                        : isCurrent
                          ? "current"
                          : isOpen
                            ? "open frontier"
                            : isClosed
                              ? "closed visited"
                              : "open cell";

                const text = marker || `${r},${c}`;
                const detail =
                  showScores && score && !isWallCell
                    ? `f:${score.f}`
                    : cost > 1 && !isWallCell && !isStart && !isGoal && text !== `w=${cost}`
                      ? `w=${cost}`
                      : "";

                return (
                  <div key={key} role="cell" className="contents">
                    <button
                      type="button"
                      onClick={() => onCellClick(coord)}
                      aria-label={`${text}${detail && ` ${detail}`}, ${ariaState}, row ${r}, column ${c}, cost ${cost}`}
                      className={cn(
                        "flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md px-0.5 py-1 text-center font-mono transition-colors focus-visible:outline-2 focus-visible:outline-offset-1",
                        meta.className,
                        cost > 1 && !isWallCell && !isStart && !isGoal && "border-2 border-dashed",
                      )}
                    >
                      <span className="text-[10px] font-bold leading-none">{text}</span>{" "}
                      {detail ? (
                        <span className="mt-0.5 tabular-nums text-[8px] leading-none">
                          {detail}
                        </span>
                      ) : null}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </ScrollArea>
      {note ? <p className="text-xs text-foreground-secondary">{note}</p> : null}
    </div>
  );
}
