import type {
  PracticeQuestion,
  WorkedExample,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type CspSlug = "backtracking" | "forward-checking" | "mrv";

export type ColorId = "R" | "G" | "B" | "Y";

export const ALL_COLORS: readonly ColorId[] = ["R", "G", "B", "Y"] as const;

export const COLOR_LABELS: Readonly<Record<ColorId, string>> = {
  R: "Red",
  G: "Green",
  B: "Blue",
  Y: "Yellow",
};

export interface CspRegion {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export interface CspMapPreset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly defaultColors: number;
  readonly regions: readonly CspRegion[];
  readonly edges: readonly (readonly [string, string])[];
}

export interface CspInput {
  readonly map: CspMapPreset;
  readonly colorCount: number;
}

export interface CspState {
  readonly activeVar: string | null;
  readonly assignments: Readonly<Record<string, ColorId>>;
  readonly domains: Readonly<Record<string, readonly ColorId[]>>;
  readonly prunedVars: readonly string[];
  readonly wipeoutVar: string | null;
  readonly backtracks: number;
  readonly checks: number;
  readonly nodesVisited: number;
  readonly outcome: "running" | "solved" | "unsolvable";
}

export interface CspResult {
  readonly solved: boolean;
  readonly assignments: Readonly<Record<string, ColorId>>;
  readonly backtracks: number;
  readonly checks: number;
  readonly nodesVisited: number;
}

export interface CspMetadata extends AlgorithmMetadata {
  readonly slug: CspSlug;
  readonly tagline: string;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}

export interface CspComparisonRow {
  readonly slug: CspSlug;
  readonly name: string;
  readonly solved: boolean;
  readonly backtracks: number;
  readonly checks: number;
  readonly nodesVisited: number;
}
