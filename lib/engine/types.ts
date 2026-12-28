/**
 * Core pure TypeScript contracts for Educator's reusable algorithm execution
 * engine. Zero React, DOM, or styling runtime dependencies are allowed here.
 */

export type VizStateKey =
  | "default"
  | "current"
  | "frontier"
  | "visited"
  | "path"
  | "start"
  | "goal"
  | "wall"
  | "conflict"
  | "success"
  | "failure";

export const ALL_VIZ_STATE_KEYS: readonly VizStateKey[] = [
  "default",
  "current",
  "frontier",
  "visited",
  "path",
  "start",
  "goal",
  "wall",
  "conflict",
  "success",
  "failure",
] as const;

export type TraceEventKind =
  | "init"
  | "compare"
  | "swap"
  | "visit"
  | "enqueue"
  | "dequeue"
  | "relax"
  | "prune"
  | "assign"
  | "backtrack"
  | "update"
  | "complete"
  | "error";

export interface TraceExplanation {
  readonly everyday: string;
  readonly exam: string;
}

export interface PseudocodeLine {
  /** 1-indexed line number matching trace step references. */
  readonly lineNumber: number;
  readonly text: string;
  readonly indent?: number;
}

export interface TraceStep<TState> {
  /** Contiguous 0-indexed step number. */
  readonly index: number;
  readonly kind: TraceEventKind;
  readonly label: string;
  readonly previousState: Readonly<TState> | null;
  readonly state: Readonly<TState>;
  readonly explanation: TraceExplanation;
  /** Optional 1-indexed active pseudocode line number. */
  readonly pseudocodeLine?: number;
  /** Optional visualization state keys highlighted during this step. */
  readonly highlights?: readonly VizStateKey[];
  readonly isComplete: boolean;
}

export interface TraceResult<TInput, TState, TResult> {
  readonly algorithmId: string;
  readonly input: Readonly<TInput>;
  readonly steps: readonly TraceStep<TState>[];
  readonly result: Readonly<TResult>;
}

export interface AlgorithmDefinition<TInput, TState, TResult, TMetadata = unknown> {
  readonly id: string;
  readonly metadata: TMetadata;
  readonly pseudocode: readonly PseudocodeLine[];
  readonly run: (input: Readonly<TInput>) => TraceResult<TInput, TState, TResult>;
}
