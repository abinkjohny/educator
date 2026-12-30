"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  TSP_CANVAS_MAX,
  TSP_CANVAS_MIN,
} from "@/lib/algorithms/smps/optimization/tsp/geometry";
import type { TspCity } from "@/lib/algorithms/smps/optimization/tsp/types";

function isOnMap(text: string): boolean {
  const value = Number(text);
  return text.trim() !== "" && value >= TSP_CANVAS_MIN && value <= TSP_CANVAS_MAX;
}

interface CoordinateInputProps {
  axis: "X" | "Y";
  value: number | null;
  describedBy: string;
  onChange: (value: number) => void;
}

/**
 * Moves the city as soon as the typed number is on the map. A number that is
 * not, such as the 5 in 50, waits until the learner leaves the field.
 */
function CoordinateInput({ axis, value, describedBy, onChange }: CoordinateInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <label className="w-24 space-y-1 text-xs font-medium text-foreground">
      {axis} position
      <Input
        type="number"
        min={TSP_CANVAS_MIN}
        max={TSP_CANVAS_MAX}
        step="any"
        disabled={value === null}
        aria-describedby={describedBy}
        invalid={draft !== null && !isOnMap(draft)}
        value={draft ?? value ?? ""}
        onChange={(event) => {
          setDraft(event.target.value);
          if (isOnMap(event.target.value)) onChange(Number(event.target.value));
        }}
        onBlur={() => {
          if (draft !== null && draft.trim() !== "") onChange(Number(draft));
          setDraft(null);
        }}
      />
    </label>
  );
}

export interface TspCityPositionProps {
  cities: readonly TspCity[];
  selectedCityId: number | null;
  onSelectCity: (cityId: number | null) => void;
  onMoveCity: (cityId: number, x: number, y: number) => void;
}

/** Selects and moves a city without a pointer. */
export function TspCityPosition({
  cities,
  selectedCityId,
  onSelectCity,
  onMoveCity,
}: TspCityPositionProps) {
  const hintId = useId();
  const city = cities.find((c) => c.id === selectedCityId) ?? null;

  return (
    <div role="group" aria-label="City position" className="space-y-1.5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="w-36 space-y-1 text-xs font-medium text-foreground">
          Selected city
          <Select
            value={city?.id ?? ""}
            onChange={(event) =>
              onSelectCity(event.target.value === "" ? null : Number(event.target.value))
            }
          >
            <option value="">None</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                City {c.label}
              </option>
            ))}
          </Select>
        </label>
        <CoordinateInput
          axis="X"
          value={city?.x ?? null}
          describedBy={hintId}
          onChange={(x) => city && onMoveCity(city.id, x, city.y)}
        />
        <CoordinateInput
          axis="Y"
          value={city?.y ?? null}
          describedBy={hintId}
          onChange={(y) => city && onMoveCity(city.id, city.x, y)}
        />
      </div>
      <p id={hintId} className="text-xs text-muted">
        Select a city to move it. Positions go from {TSP_CANVAS_MIN} to {TSP_CANVAS_MAX},
        starting at the top left of the map.
      </p>
    </div>
  );
}
