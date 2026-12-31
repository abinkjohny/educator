import {
  ALL_COLORS,
  type ColorId,
  type CspMapPreset,
} from "@/lib/algorithms/smps/advanced/csp/types";

export const CSP_MAP_PRESETS: readonly CspMapPreset[] = [
  {
    id: "australia",
    name: "Australia (7 regions, 3 colors)",
    description:
      "The classic Russell & Norvig map-coloring CSP (WA, NT, SA, Q, NSW, V, T) with 3 colors. MRV starts with SA, which has the most neighbors (5). Tasmania (T) has none, so any color fits.",
    defaultColors: 3,
    regions: [
      { id: "WA", label: "WA", x: 16, y: 46 },
      { id: "NT", label: "NT", x: 40, y: 24 },
      { id: "SA", label: "SA", x: 46, y: 56 },
      { id: "Q", label: "Q", x: 68, y: 28 },
      { id: "NSW", label: "NSW", x: 74, y: 56 },
      { id: "V", label: "V", x: 64, y: 78 },
      { id: "T", label: "T", x: 82, y: 84 },
    ],
    edges: [
      ["WA", "NT"],
      ["WA", "SA"],
      ["NT", "SA"],
      ["NT", "Q"],
      ["SA", "Q"],
      ["SA", "NSW"],
      ["SA", "V"],
      ["Q", "NSW"],
      ["NSW", "V"],
    ],
  },
  {
    id: "ring-hub",
    name: "Hub & Rim (5 regions, 3 colors)",
    description:
      "A central hub connected to all 4 rim nodes. With 3 colors, Backtracking tries 4 colors that conflict. Forward Checking and MRV try none, because they cross those colors out first.",
    defaultColors: 3,
    regions: [
      { id: "N", label: "N", x: 50, y: 18 },
      { id: "E", label: "E", x: 82, y: 50 },
      { id: "S", label: "S", x: 50, y: 82 },
      { id: "W", label: "W", x: 18, y: 50 },
      { id: "H", label: "H", x: 50, y: 50 },
    ],
    edges: [
      ["N", "E"],
      ["E", "S"],
      ["S", "W"],
      ["W", "N"],
      ["H", "N"],
      ["H", "E"],
      ["H", "S"],
      ["H", "W"],
    ],
  },
  {
    id: "diamond",
    name: "Diamond Graph (4 regions, 3 colors)",
    description:
      "Small 4-node graph ideal for tracing every single assignment and domain reduction by hand.",
    defaultColors: 3,
    regions: [
      { id: "A", label: "A", x: 50, y: 18 },
      { id: "B", label: "B", x: 24, y: 52 },
      { id: "C", label: "C", x: 76, y: 52 },
      { id: "D", label: "D", x: 50, y: 84 },
    ],
    edges: [
      ["A", "B"],
      ["A", "C"],
      ["B", "C"],
      ["B", "D"],
      ["C", "D"],
    ],
  },
  {
    id: "triangle-unsat",
    name: "Triangle UNSAT (3 regions, 2 colors)",
    description:
      "Complete 3-clique K3 requires 3 colors; with only 2 colors every CSP solver proves unsatisfiability cleanly.",
    defaultColors: 2,
    regions: [
      { id: "A", label: "A", x: 50, y: 20 },
      { id: "B", label: "B", x: 24, y: 76 },
      { id: "C", label: "C", x: 76, y: 76 },
    ],
    edges: [
      ["A", "B"],
      ["B", "C"],
      ["A", "C"],
    ],
  },
];

export function getCspMapById(id: string): CspMapPreset {
  return CSP_MAP_PRESETS.find((p) => p.id === id) ?? CSP_MAP_PRESETS[0];
}

export function getPalette(colorCount: number): ColorId[] {
  const safe = Math.max(2, Math.min(ALL_COLORS.length, Math.trunc(colorCount)));
  return ALL_COLORS.slice(0, safe);
}

export function buildAdjacency(
  map: CspMapPreset,
): Record<string, readonly string[]> {
  const adj: Record<string, string[]> = {};
  for (const r of map.regions) adj[r.id] = [];
  for (const [u, v] of map.edges) {
    if (!adj[u].includes(v)) adj[u].push(v);
    if (!adj[v].includes(u)) adj[v].push(u);
  }
  return adj;
}

/** Independent CSP solution verifier: checks completeness and zero adjacent conflicts. */
export function isValidColoring(
  map: CspMapPreset,
  assignments: Readonly<Record<string, ColorId>>,
  colorCount: number,
): boolean {
  const allowed = new Set<ColorId>(getPalette(colorCount));
  for (const r of map.regions) {
    const color = assignments[r.id];
    if (!color || !allowed.has(color)) return false;
  }
  for (const [u, v] of map.edges) {
    if (assignments[u] === assignments[v]) return false;
  }
  return true;
}

export function cloneDomains(
  domains: Record<string, ColorId[]>,
): Record<string, ColorId[]> {
  const out: Record<string, ColorId[]> = {};
  for (const [k, vals] of Object.entries(domains)) {
    out[k] = [...vals];
  }
  return out;
}
