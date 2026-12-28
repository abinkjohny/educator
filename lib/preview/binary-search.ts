export type BinarySearchOutcome = "searching" | "found" | "not_found";

export interface BinarySearchStep {
  step: number;
  low: number;
  mid: number | null;
  high: number;
  outcome: BinarySearchOutcome;
  everyday: string;
  exam: string;
}

/**
 * Pure, deterministic Binary Search trace generator used by the homepage
 * learning preview so every visual transition comes from real execution.
 */
export function generateBinarySearchTrace(
  values: readonly number[],
  target: number,
): BinarySearchStep[] {
  const steps: BinarySearchStep[] = [];
  if (values.length === 0) {
    return [
      {
        step: 0,
        low: 0,
        mid: null,
        high: -1,
        outcome: "not_found",
        everyday: `The list is empty, so ${target} cannot be inside it.`,
        exam: `lo = 0, hi = -1 violates lo <= hi; return -1 in O(1) time.`,
      },
    ];
  }

  let low = 0;
  let high = values.length - 1;
  let stepIndex = 0;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const current = values[mid];

    if (current === target) {
      steps.push({
        step: stepIndex++,
        low,
        mid,
        high,
        outcome: "found",
        everyday: `Look right in the middle at index ${mid} (${current}). Exact match found!`,
        exam: `arr[${mid}] == ${target}. Loop invariant preserved; terminate and return index ${mid}.`,
      });
      return steps;
    }

    if (current < target) {
      steps.push({
        step: stepIndex++,
        low,
        mid,
        high,
        outcome: "searching",
        everyday: `Middle value ${current} is smaller than ${target}, so discard everything on the left.`,
        exam: `arr[${mid}] (${current}) < ${target} => update lo = mid + 1 (${mid + 1}), keeping invariant target ∈ arr[lo..hi].`,
      });
      low = mid + 1;
    } else {
      steps.push({
        step: stepIndex++,
        low,
        mid,
        high,
        outcome: "searching",
        everyday: `Middle value ${current} is bigger than ${target}, so discard everything on the right.`,
        exam: `arr[${mid}] (${current}) > ${target} => update hi = mid - 1 (${mid - 1}), keeping invariant target ∈ arr[lo..hi].`,
      });
      high = mid - 1;
    }
  }

  steps.push({
    step: stepIndex,
    low,
    mid: null,
    high,
    outcome: "not_found",
    everyday: `No positions remain to check, so ${target} is not in the list.`,
    exam: `Search space exhausted (lo = ${low} > hi = ${high}); return -1 after O(log n) probes.`,
  });
  return steps;
}
