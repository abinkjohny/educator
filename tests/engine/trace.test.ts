import { describe, expect, it } from "vitest";
import { createSeededRng } from "@/lib/engine/rng";
import { validateTraceInvariants } from "@/lib/engine/testing";
import { createTraceBuilder } from "@/lib/engine/trace";
import { binarySearchDefinition } from "@/lib/preview/binary-search";

describe("M3 trace builder, invariants, and PRNG", () => {
  it("records immutable snapshots that cannot mutate prior steps", () => {
    const input = { arr: [1, 2, 3] };
    const builder = createTraceBuilder<typeof input, { arr: number[] }, number>(
      "mutation-check",
      input,
    );

    const scratch = { arr: [1, 2, 3] };
    builder.record({
      kind: "init",
      label: "Start",
      state: scratch,
      explanation: { everyday: "Start state", exam: "Initial invariant" },
    });

    scratch.arr.push(99);
    builder.record({
      kind: "complete",
      label: "Done",
      state: scratch,
      explanation: { everyday: "Finished", exam: "Postcondition met" },
    });

    const trace = builder.finish(2);
    expect(trace.steps[0].state.arr).toEqual([1, 2, 3]);
    expect(trace.steps[1].state.arr).toEqual([1, 2, 3, 99]);
    expect(Object.isFrozen(trace.steps[0].state.arr)).toBe(true);
    expect(trace.steps[1].previousState).toBe(trace.steps[0].state);
  });

  it("validates Binary Search engine traces across edge cases", () => {
    const cases = [
      { values: [], target: 5 },
      { values: [5], target: 5 },
      { values: [5], target: 1 },
      { values: [-10, -3, 0, 4, 8], target: -3 },
      { values: [1, 2, 2, 2, 9], target: 2 },
      { values: [4, 11, 18, 25, 34, 42, 57, 68, 79], target: 31 },
    ];

    for (const c of cases) {
      const trace = binarySearchDefinition.run(c);
      expect(
        validateTraceInvariants(trace, binarySearchDefinition.pseudocode),
      ).toEqual([]);
    }
  });

  it("flags invalid pseudocode lines, missing explanations, and incomplete traces", () => {
    const builder = createTraceBuilder<{ n: number }, { n: number }, number>(
      "bad-trace",
      { n: 1 },
    );
    builder.record({
      kind: "init",
      label: "Init",
      state: { n: 1 },
      explanation: { everyday: "", exam: "Valid" },
      pseudocodeLine: 99,
    });
    const trace = builder.finish(0);
    const issues = validateTraceInvariants(trace, [{ lineNumber: 1, text: "x = 1" }]);
    const messages = issues.map((issue) => issue.message);
    expect(messages.some((m) => m.includes("everyday"))).toBe(true);
    expect(messages.some((m) => m.includes("pseudocodeLine 99"))).toBe(true);
    expect(messages.some((m) => m.includes("isComplete=true"))).toBe(true);
  });

  it("generates deterministic sequences with createSeededRng", () => {
    const a = createSeededRng(42);
    const b = createSeededRng(42);
    const c = createSeededRng(99);

    const seqA = Array.from({ length: 6 }, () => a.next());
    const seqB = Array.from({ length: 6 }, () => b.next());
    const seqC = Array.from({ length: 6 }, () => c.next());

    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
    for (const n of seqA) {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }

    const r = createSeededRng(7);
    for (let i = 0; i < 20; i += 1) {
      const val = r.nextInt(3, 5);
      expect(val).toBeGreaterThanOrEqual(3);
      expect(val).toBeLessThanOrEqual(5);
    }
    expect(() => r.nextInt(5, 3)).toThrow();
  });
});
