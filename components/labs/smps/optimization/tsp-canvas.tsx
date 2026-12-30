"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  TSP_MAX_CITIES,
  TSP_MIN_CITIES,
  tourToEdges,
} from "@/lib/algorithms/smps/optimization/tsp/geometry";
import type { TspCity, TspEdge } from "@/lib/algorithms/smps/optimization/tsp/types";
import { cn } from "@/lib/cn";

export type TspEditTool = "drag" | "add" | "remove";

export interface TspCanvasProps {
  cities: readonly TspCity[];
  currentTour: readonly number[];
  bestTour: readonly number[];
  activeEdges: readonly TspEdge[];
  rejectedEdges: readonly TspEdge[];
  pheromoneMatrix?: readonly (readonly number[])[];
  showPheromone?: boolean;
  isOpenPath?: boolean;
  editTool: TspEditTool;
  selectedCityId: number | null;
  onSelectCity: (cityId: number | null) => void;
  onAddCity: (x: number, y: number) => void;
  onMoveCity: (cityId: number, x: number, y: number) => void;
  onRemoveCity: (cityId: number) => void;
}

export function TspCanvas({
  cities,
  currentTour,
  bestTour,
  activeEdges,
  rejectedEdges,
  pheromoneMatrix,
  showPheromone = false,
  isOpenPath = false,
  editTool,
  selectedCityId,
  onSelectCity,
  onAddCity,
  onMoveCity,
  onRemoveCity,
}: TspCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);

  // The square map is centred in a wider box, so the box's own size can't be
  // used to work out where the pointer is on the map.
  const toCanvasCoords = (event: PointerEvent<SVGSVGElement>) => {
    const mapToScreen = svgRef.current?.getScreenCTM();
    if (!mapToScreen) return null;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(mapToScreen.inverse());
  };

  const handleSvgPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (editTool !== "add") return;
    if (cities.length >= TSP_MAX_CITIES) return;
    const coords = toCanvasCoords(event);
    if (!coords) return;
    onAddCity(coords.x, coords.y);
  };

  const handleSvgPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (draggingId === null || editTool !== "drag") return;
    const coords = toCanvasCoords(event);
    if (!coords) return;
    onMoveCity(draggingId, coords.x, coords.y);
  };

  const handleSvgPointerUp = () => {
    setDraggingId(null);
  };

  const handleCityPointerDown = (
    event: PointerEvent<SVGGElement>,
    cityId: number,
  ) => {
    event.stopPropagation();
    onSelectCity(cityId);
    if (editTool === "remove") {
      if (cities.length > TSP_MIN_CITIES) {
        onRemoveCity(cityId);
      }
      return;
    }
    if (editTool === "drag") {
      setDraggingId(cityId);
      svgRef.current?.setPointerCapture?.(event.pointerId);
    }
  };

  const bestEdges = tourToEdges(bestTour, true);
  const currentEdges = tourToEdges(currentTour, !isOpenPath);
  const startCityIndex =
    bestTour.length > 0 ? bestTour[0] : currentTour.length > 0 ? currentTour[0] : 0;

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-border bg-surface-muted p-2">
        <svg
          ref={svgRef}
          viewBox="0 0 100 100"
          role="img"
          aria-label={`TSP city map with ${cities.length} cities. Active tool: ${editTool}.`}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerLeave={handleSvgPointerUp}
          className={cn(
            "aspect-[4/3] max-h-[420px] w-full select-none rounded-lg border border-border",
            editTool === "add" ? "cursor-crosshair" : "cursor-default",
          )}
          style={{
            backgroundColor: "var(--ed-viz-default-bg)",
            touchAction: editTool === "drag" ? "none" : "auto",
          }}
        >
          {/* Subtle coordinate grid */}
          {[20, 40, 60, 80].map((v) => (
            <g key={v}>
              <line
                x1={v}
                y1={0}
                x2={v}
                y2={100}
                stroke="var(--ed-border)"
                strokeWidth="0.3"
              />
              <line
                x1={0}
                y1={v}
                x2={100}
                y2={v}
                stroke="var(--ed-border)"
                strokeWidth="0.3"
              />
            </g>
          ))}

          {/* Optional ACO pheromone trail overlay */}
          {showPheromone && pheromoneMatrix
            ? cities.map((a, i) =>
                cities.map((b, j) => {
                  if (j <= i) return null;
                  const level = pheromoneMatrix[i]?.[j] ?? 0;
                  if (level < 0.08) return null;
                  return (
                    <line
                      key={`tau-${i}-${j}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="var(--ed-viz-visited-border)"
                      strokeWidth={0.25 + level * 1.9}
                      strokeOpacity={Math.min(0.65, 0.12 + level * 0.5)}
                    />
                  );
                }),
              )
            : null}

          {/* Best-so-far tour (solid path) */}
          {bestEdges.map((edge, idx) => {
            const a = cities[edge.from];
            const b = cities[edge.to];
            if (!a || !b) return null;
            return (
              <line
                key={`best-${idx}-${edge.from}-${edge.to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="var(--ed-viz-path-border)"
                strokeWidth="1.25"
                strokeOpacity="0.92"
              />
            );
          })}

          {/* Current candidate tour (dashed if distinct from best) */}
          {currentEdges.map((edge, idx) => {
            const a = cities[edge.from];
            const b = cities[edge.to];
            if (!a || !b) return null;
            return (
              <line
                key={`curr-${idx}-${edge.from}-${edge.to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="var(--ed-viz-current-border)"
                strokeWidth={bestEdges.length > 0 ? "0.7" : "1.15"}
                strokeDasharray={bestEdges.length > 0 ? "2 1.4" : undefined}
                strokeOpacity="0.85"
              />
            );
          })}

          {/* Rejected swap edges (dotted conflict encoding) */}
          {rejectedEdges.map((edge, idx) => {
            const a = cities[edge.from];
            const b = cities[edge.to];
            if (!a || !b) return null;
            return (
              <line
                key={`rej-${idx}-${edge.from}-${edge.to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="var(--ed-viz-conflict-border)"
                strokeWidth="1.25"
                strokeDasharray="1.5 1.5"
              />
            );
          })}

          {/* Newly added / active edges */}
          {activeEdges.map((edge, idx) => {
            const a = cities[edge.from];
            const b = cities[edge.to];
            if (!a || !b) return null;
            return (
              <line
                key={`act-${idx}-${edge.from}-${edge.to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="var(--ed-viz-frontier-border)"
                strokeWidth="1.8"
              />
            );
          })}

          {/* City vertices */}
          {cities.map((city, idx) => {
            const isStart = idx === startCityIndex;
            const isSelected = city.id === selectedCityId;
            return (
              <g
                key={city.id}
                onPointerDown={(e) => handleCityPointerDown(e, city.id)}
                className={cn(
                  editTool === "drag"
                    ? "cursor-grab active:cursor-grabbing"
                    : editTool === "remove"
                      ? "cursor-pointer"
                      : "cursor-pointer",
                )}
              >
                {isSelected ? (
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r={5.2}
                    fill="none"
                    stroke="var(--ed-focus-ring)"
                    strokeWidth="0.9"
                    strokeDasharray="1.4 1"
                  />
                ) : null}
                <circle
                  cx={city.x}
                  cy={city.y}
                  r={isStart ? 3.8 : 3.2}
                  fill={
                    isStart ? "var(--ed-viz-start-bg)" : "var(--ed-viz-default-bg)"
                  }
                  stroke={
                    isStart
                      ? "var(--ed-viz-start-border)"
                      : "var(--ed-viz-default-fg)"
                  }
                  strokeWidth={isStart ? "1.1" : "0.85"}
                />
                <text
                  x={city.x}
                  y={city.y + 1.15}
                  textAnchor="middle"
                  fontSize="3.1"
                  fontWeight="700"
                  fill={
                    isStart
                      ? "var(--ed-viz-start-fg)"
                      : "var(--ed-viz-default-fg)"
                  }
                  style={{ pointerEvents: "none" }}
                >
                  {city.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full border"
            style={{
              backgroundColor: "var(--ed-viz-start-bg)",
              borderColor: "var(--ed-viz-start-border)",
            }}
          />
          Start city
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4"
            style={{ backgroundColor: "var(--ed-viz-path-border)" }}
          />
          Best tour (solid)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4 border-t-2 border-dashed"
            style={{ borderColor: "var(--ed-viz-current-border)" }}
          />
          Current / candidate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4 border-t-2 border-dotted"
            style={{ borderColor: "var(--ed-viz-conflict-border)" }}
          />
          Replaced edge
        </span>
        {showPheromone ? (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-1 w-4 opacity-70"
              style={{ backgroundColor: "var(--ed-viz-visited-border)" }}
            />
            Pheromone intensity
          </span>
        ) : null}
      </div>
    </div>
  );
}
