import {
  buildAdjacency,
  cloneDomains,
  getPalette,
} from "@/lib/algorithms/smps/advanced/csp/maps";
import type {
  ColorId,
  CspInput,
  CspMetadata,
  CspResult,
  CspState,
} from "@/lib/algorithms/smps/advanced/csp/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function mrvSearch(assignment, domains):" },
  { lineNumber: 2, text: "if all vars assigned: return assignment", indent: 1 },
  { lineNumber: 3, text: "v = argmin unassigned u of (|domains[u]|, -degree(u))", indent: 1 },
  { lineNumber: 4, text: "for color in domains[v]:", indent: 1 },
  { lineNumber: 5, text: "assign v=color; forward-check neighbors", indent: 2 },
  { lineNumber: 6, text: "if wipeout: undo & try next color", indent: 2 },
  { lineNumber: 7, text: "recurse(); restore domains on backtrack", indent: 2 },
  { lineNumber: 8, text: "return UNSOLVABLE", indent: 1 },
];

const PYTHON_TEMPLATE = `def select_mrv_var(unassigned, domains, adj):
    """Minimum Remaining Values (fail-first) with degree tie-breaker."""
    return min(
        unassigned,
        key=lambda v: (len(domains[v]), -sum(nb in unassigned for nb in adj[v]), v),
    )
`;

const METADATA: CspMetadata = {
  id: "smps-csp-mrv",
  slug: "mrv",
  name: "MRV + Forward Checking",
  track: "smps",
  tagline: "Fail-first variable ordering: always color the most constrained region next.",
  dataStructure: "Dynamic domains + MRV / degree selector",
  everyday: {
    summary:
      "Tackle the hardest, pickiest region first (the one with the fewest remaining colors left). If two tie, pick the one touching the most blank neighbors so dead ends surface immediately instead of much later.",
    analogy:
      "Doing the Sudoku cell that only has 1 or 2 pencil marks left before guessing a wide-open cell with 7 choices.",
  },
  exam: {
    formalDefinition:
      "Forward Checking paired with the Minimum Remaining Values (MRV / fail-first) variable ordering heuristic, breaking ties by the degree heuristic (most unassigned neighbors) and then lexicographic ID.",
    properties: [
      "Assigns forced singletons (|domain|=1) immediately.",
      "Dramatically cuts branching factor on Australia (picks SA first due to highest degree = 5).",
      "Complete and sound on finite CSPs.",
    ],
    commonMistakes: [
      "Forgetting that MRV chooses which variable to assign next (unlike LCV, which orders values).",
      "Evaluating MRV without Forward Checking (static domain sizes never shrink!).",
    ],
    applications: [
      "Modern SAT/CSP solvers, Sudoku, scheduling, and configuration engines.",
    ],
  },
  complexity: {
    best: "O(n * d)",
    average: "Typically smallest search tree of the three",
    worst: "O(d^n)",
    space: "O(n * d)",
    assumptions: "Forward Checking domains + MRV + degree tie-breaking.",
  },
  completeness: { value: true, assumptions: "Finite variables and domains." },
  optimality: { value: "not-applicable", assumptions: "Every valid coloring is equally good, so there is no best one to find." },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Choosing South Australia (SA) first",
    inputLabel: "Australia (7 regions, all |domain|=3)",
    summary:
      "All regions tie at 3 colors, so the degree tie-breaker selects SA (5 neighbors). Immediately after SA=R, neighbors shrink to size 2 while T stays at 3, keeping the tightest regions at the front.",
    finalAnswer: "Zero wasted backtracks on Australia (3 colors).",
  },
  practiceQuestions: [
    {
      id: "mrv-q1",
      prompt: "Why is MRV known as the 'fail-first' heuristic?",
      options: [
        {
          label: "Picking the variable with the fewest legal values exposes impossible branches as early as possible.",
          explanation:
            "Correct. Constraining the search tree at the top avoids duplicating dead ends across wide-open branches.",
        },
        {
          label: "It intentionally picks illegal colors first.",
          explanation:
            "Incorrect. MRV selects a variable, and only tries legal colors in its remaining domain.",
        },
        {
          label: "It always skips isolated regions like Tasmania permanently.",
          explanation:
            "Incorrect. Isolated regions are simply assigned last once tighter variables are satisfied.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runMrv(input: Readonly<CspInput>) {
  const { map, colorCount } = input;
  const palette = getPalette(colorCount);
  const adj = buildAdjacency(map);
  const vars = map.regions.map((r) => r.id);
  const domains: Record<string, ColorId[]> = {};
  for (const v of vars) domains[v] = [...palette];

  const trace = createTraceBuilder<CspInput, CspState, CspResult>(
    METADATA.id,
    input,
  );

  const assignment: Record<string, ColorId> = {};
  let checks = 0;
  let backtracks = 0;
  let nodesVisited = 0;

  const snap = (
    activeVar: string | null,
    prunedVars: string[],
    wipeoutVar: string | null,
    outcome: "running" | "solved" | "unsolvable",
  ): CspState => ({
    activeVar,
    assignments: { ...assignment },
    domains: cloneDomains(domains),
    prunedVars,
    wipeoutVar,
    backtracks,
    checks,
    nodesVisited,
    outcome,
  });

  const pickMrvVar = (): string => {
    const unassigned = vars.filter((v) => assignment[v] === undefined);
    unassigned.sort((a, b) => {
      const domDiff = domains[a].length - domains[b].length;
      if (domDiff !== 0) return domDiff;
      const degA = adj[a].filter((nb) => assignment[nb] === undefined).length;
      const degB = adj[b].filter((nb) => assignment[nb] === undefined).length;
      if (degB !== degA) return degB - degA;
      return a.localeCompare(b);
    });
    return unassigned[0];
  };

  trace.record({
    kind: "init",
    label: `Init MRV + Forward Checking (${vars.length} regions)`,
    state: snap(pickMrvVar(), [], null, "running"),
    explanation: {
      everyday: `Always pick the blank region with the fewest legal colors left (tie-break: most blank neighbors).`,
      exam: `Initialize MRV+FC: first selected variable=${pickMrvVar()} (degree tie-break).`,
    },
    pseudocodeLine: 1,
    highlights: ["start"],
  });

  function dfs(): boolean {
    if (Object.keys(assignment).length === vars.length) return true;
    const v = pickMrvVar();
    const domSize = domains[v].length;

    for (const color of [...domains[v]]) {
      nodesVisited += 1;
      const saved: Record<string, ColorId[]> = {};
      const pruned: string[] = [];
      assignment[v] = color;
      let wipeout: string | null = null;

      for (const nb of adj[v]) {
        if (assignment[nb] !== undefined) continue;
        checks += 1;
        if (domains[nb].includes(color)) {
          saved[nb] = [...domains[nb]];
          domains[nb] = domains[nb].filter((c) => c !== color);
          pruned.push(nb);
          if (domains[nb].length === 0) {
            wipeout = nb;
            break;
          }
        }
      }

      if (wipeout) {
        trace.record({
          kind: "prune",
          label: `MRV wipeout: ${v}=${color} empties ${wipeout}`,
          state: snap(v, pruned, wipeout, "running"),
          explanation: {
            everyday: `Picked ${v} (${domSize} options left), tried ${color}, and saw ${wipeout} immediately drop to 0 colors!`,
            exam: `MRV var ${v} (|D|=${domSize})=${color} caused wipeout at ${wipeout}.`,
          },
          pseudocodeLine: 6,
          highlights: ["conflict", "failure"],
        });
        delete assignment[v];
        for (const [nb, prev] of Object.entries(saved)) domains[nb] = prev;
        backtracks += 1;
        continue;
      }

      trace.record({
        kind: "assign",
        label: `MRV pick ${v} (|D|=${domSize}) = ${color}`,
        state: snap(v, pruned, null, "running"),
        explanation: {
          everyday: `Picked ${v} because it was the most constrained (${domSize} choices left), colored it ${color}, and updated neighbors.`,
          exam: `MRV selected ${v} (|D|=${domSize}) -> ${color}; pruned {${pruned.join(", ")}}.`,
        },
        pseudocodeLine: 5,
        highlights: ["current", "frontier"],
      });

      if (dfs()) return true;

      delete assignment[v];
      for (const [nb, prev] of Object.entries(saved)) domains[nb] = prev;
      backtracks += 1;
      trace.record({
        kind: "backtrack",
        label: `Backtrack ${v} (restore domains)`,
        state: snap(v, Object.keys(saved), null, "running"),
        explanation: {
          everyday: `Undoing ${v}=${color} and restoring neighbor color lists.`,
          exam: `Backtrack #${backtracks}: unassign ${v}=${color}, restore domains.`,
        },
        pseudocodeLine: 7,
        highlights: ["failure"],
      });
    }
    return false;
  }

  const solved = dfs();
  trace.record({
    kind: "complete",
    label: solved ? "Valid coloring found!" : "UNSOLVABLE — no valid coloring",
    state: snap(null, [], null, solved ? "solved" : "unsolvable"),
    explanation: {
      everyday: solved
        ? `MRV + Forward Checking colored the entire map with ${backtracks} backtracks!`
        : `Proven impossible with ${palette.length} colors.`,
      exam: `Result=${solved ? "SOLVED" : "UNSOLVABLE"}, nodes=${nodesVisited}, checks=${checks}, backtracks=${backtracks}.`,
    },
    pseudocodeLine: solved ? 2 : 8,
    highlights: solved ? ["success", "path"] : ["failure"],
    isComplete: true,
  });

  return trace.finish({
    solved,
    assignments: { ...assignment },
    backtracks,
    checks,
    nodesVisited,
  });
}

export const mrvCspDefinition: AlgorithmDefinition<
  CspInput,
  CspState,
  CspResult,
  CspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runMrv,
};
