import { describe, expect, it } from "vitest";
import { pageMetadata } from "@/lib/page-metadata";
import { PAGES } from "@/lib/pages";

describe("page metadata", () => {
  it("adds the group to a name that two labs share", () => {
    expect(pageMetadata("/smps/path-search/astar").title).toBe("A* Search");
    expect(pageMetadata("/smps/optimization/tsp/simulated-annealing").title).toBe(
      "Simulated Annealing (TSP)",
    );
    expect(pageMetadata("/smps/optimization/local-search/simulated-annealing").title).toBe(
      "Simulated Annealing (Local Search)",
    );
  });

  it("shortens long descriptions only at the end of a sentence", () => {
    const shortened = PAGES.flatMap(({ path, description, hasPage }) => {
      const short = pageMetadata(path).description;
      return hasPage && short !== description ? [{ short, description }] : [];
    });
    expect(shortened.length).toBeGreaterThan(0);
    for (const { short, description } of shortened) {
      expect(short).toMatch(/[.!?]$/);
      expect(description.startsWith(`${short} `)).toBe(true);
    }
  });

  it("says so if there is no page at the address", () => {
    expect(pageMetadata("/dsa/unknown")).toEqual({ title: "Page not found" });
    expect(pageMetadata("/smps/advanced/csp")).toEqual({ title: "Page not found" });
  });
});
