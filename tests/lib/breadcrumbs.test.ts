import { describe, expect, it } from "vitest";
import { trailTo } from "@/lib/breadcrumbs";
import { APP_NAV_ITEMS } from "@/lib/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { CRUMBS, PAGES } from "@/lib/pages";

/** Brackets mark links, as in "[DSA] / Merge Sort". */
const show = (path: string) =>
  trailTo(path, CRUMBS)
    .map(({ href, label }) => (href && href !== path ? `[${label}]` : label))
    .join(" / ");

const nested = PAGES.filter((entry) => entry.hasPage && entry.parent);

describe("breadcrumbs", () => {
  it.each([
    ["/dsa/merge-sort", "[DSA] / Merge Sort"],
    ["/smps/path-search/astar", "[AI: SMPS] / [Path Search] / A* Search"],
    ["/smps/optimization/tsp/two-opt", "[AI: SMPS] / [Optimization] / TSP / 2-Opt Local Search"],
    ["/smps/advanced/csp/mrv", "[AI: SMPS] / [Advanced] / CSP / MRV + Forward Checking"],
  ])("%s", (path, expected) => {
    expect(show(path)).toBe(expected);
  });

  it("covers every level of every nested page, and links only to real pages", () => {
    const pages: string[] = PAGES.filter((entry) => entry.hasPage).map((entry) => entry.path);
    expect(nested.length).toBeGreaterThan(30);
    for (const { path } of nested) {
      const trail = trailTo(path, CRUMBS);
      const levels = path.split("/").slice(1);
      expect(trail.map((crumb) => crumb.path)).toEqual(
        levels.map((_, index) => `/${levels.slice(0, index + 1).join("/")}`),
      );
      for (const crumb of trail) {
        expect(crumb.href, crumb.path).toBe(pages.includes(crumb.path) ? crumb.path : null);
      }
    }
  });

  it("uses the names from the sidebar and the page titles", () => {
    for (const { path } of nested) {
      const trail = trailTo(path, CRUMBS);
      expect(trail[0].label).toBe(APP_NAV_ITEMS.find((item) => item.href === trail[0].path)?.label);
      // The title of a name used twice also has its group: "Simulated Annealing (TSP)".
      const title = String(pageMetadata(path).title);
      expect([title, title.replace(/ \((TSP|Local Search)\)$/, "")]).toContain(trail.at(-1)?.label);
    }
  });

  it("ends an unknown address at the last level that exists", () => {
    expect(show("/dsa/unknown")).toBe("[DSA]");
    expect(show("/smps/optimization/tsp/unknown")).toBe("[AI: SMPS] / [Optimization] / TSP");
  });
});
