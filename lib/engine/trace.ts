import type {
  TraceEventKind,
  TraceExplanation,
  TraceResult,
  TraceStep,
  VizStateKey,
} from "@/lib/engine/types";

export interface TraceStepInput<TState> {
  readonly kind: TraceEventKind;
  readonly label: string;
  readonly state: TState;
  readonly explanation: TraceExplanation;
  readonly pseudocodeLine?: number;
  readonly highlights?: readonly VizStateKey[];
  readonly isComplete?: boolean;
}

export interface TraceBuilder<TInput, TState, TResult> {
  readonly record: (step: TraceStepInput<TState>) => void;
  readonly finish: (result: TResult) => TraceResult<TInput, TState, TResult>;
  readonly count: () => number;
}

function freezeSnapshot<T>(value: T): Readonly<T> {
  if (typeof value !== "object" || value === null) {
    return value;
  }
  if (typeof structuredClone === "function") {
    return deepFreeze(structuredClone(value));
  }
  return deepFreeze(JSON.parse(JSON.stringify(value)) as T);
}

function deepFreeze<T>(value: T): Readonly<T> {
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) {
    return value;
  }
  Object.freeze(value);
  for (const key of Object.keys(value as Record<string, unknown>)) {
    deepFreeze((value as Record<string, unknown>)[key]);
  }
  return value;
}

/**
 * Records immutable, contiguous algorithm execution steps so stepping forward
 * or backward never mutates earlier states.
 */
export function createTraceBuilder<TInput, TState, TResult>(
  algorithmId: string,
  input: TInput,
): TraceBuilder<TInput, TState, TResult> {
  const steps: TraceStep<TState>[] = [];
  const frozenInput = freezeSnapshot(input);

  return {
    record(entry) {
      const prev = steps.length > 0 ? steps[steps.length - 1].state : null;
      const snapshot = freezeSnapshot(entry.state);
      const step: TraceStep<TState> = {
        index: steps.length,
        kind: entry.kind,
        label: entry.label,
        previousState: prev,
        state: snapshot,
        explanation: Object.freeze({ ...entry.explanation }),
        pseudocodeLine: entry.pseudocodeLine,
        highlights: entry.highlights ? Object.freeze([...entry.highlights]) : undefined,
        isComplete: entry.isComplete ?? entry.kind === "complete",
      };
      steps.push(Object.freeze(step));
    },

    finish(result) {
      return Object.freeze({
        algorithmId,
        input: frozenInput,
        steps: Object.freeze([...steps]),
        result: freezeSnapshot(result),
      });
    },

    count() {
      return steps.length;
    },
  };
}
