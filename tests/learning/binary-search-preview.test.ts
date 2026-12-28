import { describe, expect, it } from "vitest";
import { generateBinarySearchTrace } from "@/lib/preview/binary-search";

describe("binary search preview trace", () => {
  it("finds an existing target and terminates cleanly", () => {
    const arr = [4, 11, 18, 25, 34, 42, 57, 68, 79];
    const trace = generateBinarySearchTrace(arr, 57);
    const last = trace[trace.length - 1];
    expect(last.outcome).toBe("found");
    expect(last.mid).toBe(6);
    expect(arr[last.mid!]).toBe(57);
  });

  it("reports not_found for missing target", () => {
    const arr = [4, 11, 18, 25, 34, 42, 57, 68, 79];
    const trace = generateBinarySearchTrace(arr, 31);
    const last = trace[trace.length - 1];
    expect(last.outcome).toBe("not_found");
    expect(last.mid).toBeNull();
    expect(last.low).toBeGreaterThan(last.high);
  });

  it("handles empty, single-element, negative, and duplicate arrays", () => {
    expect(generateBinarySearchTrace([], 10)[0].outcome).toBe("not_found");
    expect(generateBinarySearchTrace([5], 5)[0].outcome).toBe("found");
    expect(generateBinarySearchTrace([5], 2).at(-1)?.outcome).toBe("not_found");

    const negatives = [-20, -10, -3, 0, 7];
    const negLast = generateBinarySearchTrace(negatives, -10).at(-1)!;
    expect(negLast.outcome).toBe("found");
    expect(negatives[negLast.mid!]).toBe(-10);

    const dups = [1, 2, 2, 2, 9];
    const dupLast = generateBinarySearchTrace(dups, 2).at(-1)!;
    expect(dupLast.outcome).toBe("found");
    expect(dups[dupLast.mid!]).toBe(2);
  });
});
