import type {
  ActivityItem,
  KnapsackItem,
} from "@/lib/algorithms/daa/types";
import type { ParseResult } from "@/lib/algorithms/dsa/presets";

export const MAX_ACTIVITIES = 10;
export const MAX_KNAPSACK_ITEMS = 6;
export const MAX_KNAPSACK_CAPACITY = 12;
export const MIN_NQUEENS = 1;
export const MAX_NQUEENS = 6;

export interface ActivityPreset {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly activities: readonly ActivityItem[];
}

export const ACTIVITY_PRESETS: readonly ActivityPreset[] = [
  {
    id: "classic",
    label: "Classic Exam",
    description: "Eight activities that compete for one room. At most 3 of them fit.",
    activities: [
      { id: "A1", start: 1, finish: 4 },
      { id: "A2", start: 3, finish: 5 },
      { id: "A3", start: 0, finish: 6 },
      { id: "A4", start: 5, finish: 7 },
      { id: "A5", start: 3, finish: 9 },
      { id: "A6", start: 5, finish: 9 },
      { id: "A7", start: 6, finish: 10 },
      { id: "A8", start: 8, finish: 11 },
    ],
  },
  {
    id: "greedy-trap",
    label: "Short-vs-Early Trap",
    description:
      "Picking the earliest finish fits 3 activities. Picking the shortest first fits 2, and picking the earliest start fits 1.",
    activities: [
      { id: "E1", start: 0, finish: 9 },
      { id: "E2", start: 1, finish: 4 },
      { id: "E3", start: 3, finish: 5 },
      { id: "E4", start: 4, finish: 8 },
      { id: "E5", start: 8, finish: 10 },
    ],
  },
  {
    id: "disjoint",
    label: "No Overlaps",
    description:
      "All 4 activities fit, because each one starts at the moment the one before it ends.",
    activities: [
      { id: "D1", start: 0, finish: 2 },
      { id: "D2", start: 2, finish: 4 },
      { id: "D3", start: 4, finish: 6 },
      { id: "D4", start: 6, finish: 8 },
    ],
  },
  {
    id: "single",
    label: "Single",
    description: "One activity, so there is nothing to compare.",
    activities: [{ id: "S1", start: 2, finish: 5 }],
  },
] as const;

export interface KnapsackPreset {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly capacity: number;
  readonly items: readonly KnapsackItem[];
}

export const KNAPSACK_PRESETS: readonly KnapsackPreset[] = [
  {
    id: "classic",
    label: "Classic (W=7)",
    description:
      "The best value is 9. Greedy takes the best value per weight first and gets 8.",
    capacity: 7,
    items: [
      { id: "I1", weight: 1, value: 1 },
      { id: "I2", weight: 3, value: 4 },
      { id: "I3", weight: 4, value: 5 },
      { id: "I4", weight: 5, value: 7 },
    ],
  },
  {
    id: "greedy-fails",
    label: "Greedy Fails (W=6)",
    description:
      "A has the best value per weight, but it leaves no room for B or C. Greedy gets 6, and the best value is 8.",
    capacity: 6,
    items: [
      { id: "A", weight: 4, value: 6 },
      { id: "B", weight: 3, value: 4 },
      { id: "C", weight: 3, value: 4 },
    ],
  },
  {
    id: "overweight",
    label: "Overweight Item",
    description:
      "X is worth the most, but it weighs 8 and the bag holds only 5. The best value is 14, without X.",
    capacity: 5,
    items: [
      { id: "X", weight: 8, value: 20 },
      { id: "Y", weight: 2, value: 6 },
      { id: "Z", weight: 3, value: 8 },
    ],
  },
  {
    id: "zero-capacity",
    label: "Zero Capacity",
    description: "The bag holds nothing, so the best value is 0.",
    capacity: 0,
    items: [
      { id: "A", weight: 2, value: 10 },
      { id: "B", weight: 3, value: 15 },
    ],
  },
] as const;

export interface MasterTheoremPreset {
  readonly id: string;
  readonly label: string;
  readonly a: number;
  readonly b: number;
  readonly d: number;
  readonly k: number;
  readonly exampleNote: string;
}

export const MASTER_THEOREM_PRESETS: readonly MasterTheoremPreset[] = [
  {
    id: "binary-search",
    label: "Binary Search",
    a: 1,
    b: 2,
    d: 0,
    k: 0,
    exampleNote: "T(n) = T(n/2) + Θ(1) → Case 2",
  },
  {
    id: "merge-sort",
    label: "Merge Sort",
    a: 2,
    b: 2,
    d: 1,
    k: 0,
    exampleNote: "T(n) = 2T(n/2) + Θ(n) → Case 2",
  },
  {
    id: "karatsuba",
    label: "Karatsuba Multiply",
    a: 3,
    b: 2,
    d: 1,
    k: 0,
    exampleNote: "T(n) = 3T(n/2) + Θ(n) → Case 1",
  },
  {
    id: "strassen",
    label: "Strassen Matrix",
    a: 7,
    b: 2,
    d: 2,
    k: 0,
    exampleNote: "T(n) = 7T(n/2) + Θ(n²) → Case 1",
  },
  {
    id: "naive-matrix",
    label: "Naive D&C Matrix",
    a: 8,
    b: 2,
    d: 2,
    k: 0,
    exampleNote: "T(n) = 8T(n/2) + Θ(n²) → Case 1",
  },
  {
    id: "extended-case-2",
    label: "Extended Case 2",
    a: 2,
    b: 2,
    d: 1,
    k: 1,
    exampleNote: "T(n) = 2T(n/2) + Θ(n log n) → Θ(n log² n)",
  },
  {
    id: "case-3-quad",
    label: "Case 3 (Root-heavy)",
    a: 2,
    b: 2,
    d: 2,
    k: 0,
    exampleNote: "T(n) = 2T(n/2) + Θ(n²) → Θ(n²)",
  },
  {
    id: "exact-power-case-2",
    label: "Exact Power (a=9, b=3)",
    a: 9,
    b: 3,
    d: 2,
    k: 0,
    exampleNote: "T(n) = 9T(n/3) + Θ(n²) → Case 2",
  },
] as const;

export function parseBoundedFiniteNumber(
  raw: string,
  label: string,
  min: number,
  max: number,
  integerOnly = false,
): ParseResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: `${label} is required.` };
  }
  const pattern = integerOnly ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/;
  if (!pattern.test(trimmed)) {
    return {
      ok: false,
      error: integerOnly
        ? `${label} must be a whole number.`
        : `${label} must be a finite number (e.g., 2 or 1.5).`,
    };
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < min || value > max) {
    return {
      ok: false,
      error: `${label} must be between ${min} and ${max}.`,
    };
  }
  return { ok: true, value };
}

/**
 * Parses activity intervals formatted like `1-4, 3-5, 5-7`.
 */
export function parseActivitiesInput(raw: string): ParseResult<ActivityItem[]> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: [] };
  }
  const parts = trimmed.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length > MAX_ACTIVITIES) {
    return {
      ok: false,
      error: `Enter at most ${MAX_ACTIVITIES} activities so the timeline stays readable.`,
    };
  }
  const activities: ActivityItem[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const match = /^(\d+)\s*-\s*(\d+)$/.exec(parts[i]);
    if (!match) {
      return {
        ok: false,
        error: `"${parts[i]}" must use start-finish whole numbers (e.g., 1-4, 3-5).`,
      };
    }
    const start = Number(match[1]);
    const finish = Number(match[2]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(finish) || finish <= start) {
      return {
        ok: false,
        error: `Activity "${parts[i]}" must have finish > start.`,
      };
    }
    if (finish > 24) {
      return {
        ok: false,
        error: "Activity times must be between 0 and 24 for clear display.",
      };
    }
    activities.push({ id: `A${i + 1}`, start, finish });
  }
  return { ok: true, value: activities };
}
