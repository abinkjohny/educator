import type {
  PracticeQuestion,
  WorkedExample,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type AdversarialSlug = "minimax" | "alpha-beta";

export type PlayerRole = "MAX" | "MIN";

export interface GameNode {
  readonly id: string;
  readonly label: string;
  readonly role: PlayerRole;
  readonly value?: number;
  readonly children?: readonly GameNode[];
}

export interface GameTreePreset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly root: GameNode;
}

export interface AlphaBetaBound {
  readonly alpha: number;
  readonly beta: number;
}

export interface AdversarialState {
  readonly activeNodeId: string | null;
  readonly nodeValues: Readonly<Record<string, number>>;
  readonly nodeBounds: Readonly<Record<string, AlphaBetaBound>>;
  readonly evaluatedLeaves: readonly string[];
  readonly prunedNodes: readonly string[];
  readonly prunedLeaves: readonly string[];
  readonly cutoffNodes: readonly string[];
  readonly principalVariation: readonly string[];
  readonly rootValue: number | null;
  readonly outcome: "running" | "complete";
}

export interface AdversarialResult {
  readonly rootValue: number;
  readonly principalVariation: readonly string[];
  readonly evaluatedLeaves: number;
  readonly totalLeaves: number;
  readonly prunedLeaves: number;
  readonly cutoffCount: number;
  readonly nodeValues: Readonly<Record<string, number>>;
}

export interface AdversarialMetadata extends AlgorithmMetadata {
  readonly slug: AdversarialSlug;
  readonly tagline: string;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}

export interface AdversarialComparisonRow {
  readonly slug: AdversarialSlug;
  readonly name: string;
  readonly rootValue: number;
  readonly evaluatedLeaves: number;
  readonly totalLeaves: number;
  readonly prunedLeaves: number;
  readonly cutoffCount: number;
  readonly principalVariation: readonly string[];
}
