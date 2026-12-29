import type {
  PracticeQuestion,
  WorkedExample,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type PlanningSlug = "ao-star" | "goal-stack-planning";

export interface AndOrConnector {
  readonly id: string;
  readonly targets: readonly string[];
  /** Edge cost paid when committing to this OR-alternative / AND-hyperarc. */
  readonly cost: number;
  readonly label?: string;
}

export interface AndOrNode {
  readonly id: string;
  readonly label: string;
  readonly heuristic: number;
  readonly terminal?: boolean;
  readonly connectors: readonly AndOrConnector[];
  readonly x: number;
  readonly y: number;
}

export interface AndOrGraphPreset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly rootId: string;
  readonly nodes: readonly AndOrNode[];
}

export interface AoStarState {
  readonly activeNodeId: string | null;
  readonly costs: Readonly<Record<string, number>>;
  readonly solved: readonly string[];
  readonly expanded: readonly string[];
  readonly markedConnector: Readonly<Record<string, string>>;
  readonly solutionNodes: readonly string[];
  readonly solutionEdges: readonly { readonly from: string; readonly to: string; readonly connectorId: string }[];
  readonly rootCost: number;
  readonly outcome: "running" | "solved";
}

export interface AoStarResult {
  readonly rootCost: number;
  readonly solved: boolean;
  readonly solutionNodes: readonly string[];
  readonly expandedCount: number;
  readonly markedConnector: Readonly<Record<string, string>>;
}

export type BlocksActionName = "STACK" | "UNSTACK" | "PICKUP" | "PUTDOWN";

export interface BlocksAction {
  readonly name: BlocksActionName;
  readonly a: string;
  readonly b?: string;
}

export interface BlocksWorldPreset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly blocks: readonly string[];
  readonly initial: readonly string[];
  readonly goal: readonly string[];
}

export interface GoalStackState {
  readonly stack: readonly string[];
  readonly worldState: readonly string[];
  readonly plan: readonly BlocksAction[];
  readonly activeItem: string | null;
  readonly note: string;
  readonly outcome: "running" | "solved" | "step_limit";
}

export interface GoalStackResult {
  readonly solved: boolean;
  readonly plan: readonly BlocksAction[];
  readonly finalWorldState: readonly string[];
  readonly steps: number;
}

export interface PlanningMetadata extends AlgorithmMetadata {
  readonly slug: PlanningSlug;
  readonly tagline: string;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}
