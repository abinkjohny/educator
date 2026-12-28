import {
  ALL_VIZ_STATE_KEYS,
  type PseudocodeLine,
  type TraceResult,
  type VizStateKey,
} from "@/lib/engine/types";

export interface TraceValidationIssue {
  readonly stepIndex: number | null;
  readonly message: string;
}

const VALID_VIZ_KEYS: ReadonlySet<VizStateKey> = new Set(ALL_VIZ_STATE_KEYS);

/**
 * Pure invariant checker reusable across every M4–M8 algorithm unit test.
 * Returns an empty array when the trace satisfies all structural contracts.
 */
export function validateTraceInvariants<TInput, TState, TResult>(
  trace: TraceResult<TInput, TState, TResult>,
  pseudocode: readonly PseudocodeLine[],
): TraceValidationIssue[] {
  const issues: TraceValidationIssue[] = [];

  if (!trace.algorithmId.trim()) {
    issues.push({ stepIndex: null, message: "algorithmId must be non-empty" });
  }

  if (trace.steps.length === 0) {
    issues.push({ stepIndex: null, message: "trace must contain at least one step" });
    return issues;
  }

  const validLines = new Set(pseudocode.map((line) => line.lineNumber));

  trace.steps.forEach((step, idx) => {
    if (step.index !== idx) {
      issues.push({
        stepIndex: idx,
        message: `expected step.index=${idx}, got ${step.index}`,
      });
    }

    if (idx === 0 && step.previousState !== null) {
      issues.push({
        stepIndex: idx,
        message: "initial step must have previousState === null",
      });
    }

    if (idx > 0 && step.previousState !== trace.steps[idx - 1].state) {
      issues.push({
        stepIndex: idx,
        message: "previousState must match the prior step's state snapshot",
      });
    }

    if (!step.label.trim()) {
      issues.push({ stepIndex: idx, message: "step.label must be non-empty" });
    }

    if (!step.explanation.everyday.trim()) {
      issues.push({
        stepIndex: idx,
        message: "step.explanation.everyday must be non-empty",
      });
    }

    if (!step.explanation.exam.trim()) {
      issues.push({
        stepIndex: idx,
        message: "step.explanation.exam must be non-empty",
      });
    }

    if (
      step.pseudocodeLine !== undefined &&
      !validLines.has(step.pseudocodeLine)
    ) {
      issues.push({
        stepIndex: idx,
        message: `pseudocodeLine ${step.pseudocodeLine} does not exist in algorithm pseudocode`,
      });
    }

    if (step.highlights) {
      for (const key of step.highlights) {
        if (!VALID_VIZ_KEYS.has(key)) {
          issues.push({
            stepIndex: idx,
            message: `unknown visualization highlight key "${String(key)}"`,
          });
        }
      }
    }

    if (idx < trace.steps.length - 1 && step.isComplete) {
      issues.push({
        stepIndex: idx,
        message: "only the final step may mark isComplete=true",
      });
    }
  });

  const last = trace.steps[trace.steps.length - 1];
  if (!last.isComplete) {
    issues.push({
      stepIndex: last.index,
      message: "final step must mark isComplete=true",
    });
  }

  return issues;
}
