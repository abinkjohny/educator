import type {
  AndOrGraphPreset,
  AndOrNode,
  AoStarResult,
  AoStarState,
  PlanningMetadata,
} from "@/lib/algorithms/smps/advanced/planning/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export const AND_OR_PRESETS: readonly AndOrGraphPreset[] = [
  {
    id: "cost-flip",
    name: "Cost-Flipping Revision Graph",
    description:
      "Initially A -> B looks cheaper (1 + 4 = 5) than A -> (C AND D) (2 + 2 + 2 = 6). Expanding B reveals true cost 10, revising A upward so AO* switches to C AND D (total 7).",
    rootId: "A",
    nodes: [
      {
        id: "A",
        label: "A",
        heuristic: 5,
        x: 50,
        y: 16,
        connectors: [
          { id: "c-ab", targets: ["B"], cost: 1, label: "OR: B (+1)" },
          { id: "c-acd", targets: ["C", "D"], cost: 2, label: "AND: C & D (+2)" },
        ],
      },
      {
        id: "B",
        label: "B",
        heuristic: 4,
        x: 24,
        y: 48,
        connectors: [
          { id: "c-be", targets: ["E"], cost: 2, label: "OR: E (+2)" },
        ],
      },
      {
        id: "C",
        label: "C",
        heuristic: 2,
        x: 58,
        y: 48,
        connectors: [
          { id: "c-cf", targets: ["F"], cost: 1, label: "OR: F (+1)" },
        ],
      },
      {
        id: "D",
        label: "D",
        heuristic: 2,
        x: 84,
        y: 48,
        connectors: [
          { id: "c-dg", targets: ["G"], cost: 1, label: "OR: G (+1)" },
        ],
      },
      { id: "E", label: "E", heuristic: 8, terminal: true, x: 24, y: 82, connectors: [] },
      { id: "F", label: "F", heuristic: 2, terminal: true, x: 58, y: 82, connectors: [] },
      { id: "G", label: "G", heuristic: 1, terminal: true, x: 84, y: 82, connectors: [] },
    ],
  },
  {
    id: "classic-and-or",
    name: "Classic AND-OR Decomposition",
    description:
      "Solve goal A either directly via B+C (AND) or via D (OR), where leaf costs prove A -> B & C optimal (cost 6 vs 8).",
    rootId: "A",
    nodes: [
      {
        id: "A",
        label: "A",
        heuristic: 4,
        x: 50,
        y: 16,
        connectors: [
          { id: "c-abc", targets: ["B", "C"], cost: 2, label: "AND: B & C (+2)" },
          { id: "c-ad", targets: ["D"], cost: 1, label: "OR: D (+1)" },
        ],
      },
      {
        id: "B",
        label: "B",
        heuristic: 2,
        x: 24,
        y: 50,
        connectors: [{ id: "c-be", targets: ["E"], cost: 1 }],
      },
      {
        id: "C",
        label: "C",
        heuristic: 1,
        x: 50,
        y: 50,
        connectors: [{ id: "c-cf", targets: ["F"], cost: 1 }],
      },
      {
        id: "D",
        label: "D",
        heuristic: 2,
        x: 80,
        y: 50,
        connectors: [{ id: "c-dg", targets: ["G"], cost: 2 }],
      },
      { id: "E", label: "E", heuristic: 1, terminal: true, x: 24, y: 82, connectors: [] },
      { id: "F", label: "F", heuristic: 1, terminal: true, x: 50, y: 82, connectors: [] },
      { id: "G", label: "G", heuristic: 5, terminal: true, x: 80, y: 82, connectors: [] },
    ],
  },
];

export function getAndOrPresetById(id: string): AndOrGraphPreset {
  return AND_OR_PRESETS.find((p) => p.id === id) ?? AND_OR_PRESETS[0];
}

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function AOStar(graph, root):" },
  { lineNumber: 2, text: "initialize f(n) = h(n); mark terminal nodes SOLVED", indent: 1 },
  { lineNumber: 3, text: "while root not SOLVED:", indent: 1 },
  { lineNumber: 4, text: "pick unsolved non-terminal n on marked best subgraph", indent: 2 },
  { lineNumber: 5, text: "expand n (reveal its AND/OR connectors)", indent: 2 },
  { lineNumber: 6, text: "propagate revised min-connector cost upward to ancestors", indent: 2 },
  { lineNumber: 7, text: "mark connector SOLVED iff all its targets are SOLVED", indent: 2 },
  { lineNumber: 8, text: "return marked SOLVED solution subgraph", indent: 1 },
];

const PYTHON_TEMPLATE = `def ao_star(nodes, root):
    """Cheapest way to solve an acyclic AND-OR graph.

    nodes: name -> {"h": estimate, "connectors": [(cost, [targets]), ...]}
    A node without connectors is an end node. Its h is its real cost.
    """
    f = {name: node["h"] for name, node in nodes.items()}
    solved = {name for name, node in nodes.items() if not node["connectors"]}
    marked = {}  # cheapest connector so far of each expanded node

    def total(connector):
        cost, targets = connector
        return cost + sum(f[t] for t in targets)  # AND: every target counts

    def find_tip(name):
        """Follow the marked connectors to a node that isn't expanded yet."""
        if name in solved:
            return None
        if name not in marked:
            return name
        tips = (find_tip(t) for t in marked[name][1])
        return next((tip for tip in tips if tip), None)

    def revise(name):
        marked[name] = min(nodes[name]["connectors"], key=total)  # OR: cheapest
        f[name] = total(marked[name])
        if all(t in solved for t in marked[name][1]):
            solved.add(name)

    while root not in solved:
        changed = [find_tip(root)]
        revise(changed[0])
        while changed:  # carry the new cost up to all expanded parents
            child = changed.pop()
            for parent in list(marked):
                if any(child in targets for _, targets in nodes[parent]["connectors"]):
                    revise(parent)
                    changed.append(parent)

    plan, todo = {}, [root]
    while todo:
        name = todo.pop()
        if name in marked:
            plan[name] = marked[name][1]
            todo += plan[name]
    return f[root], plan
`;

const METADATA: PlanningMetadata = {
  id: "smps-planning-ao-star",
  slug: "ao-star",
  name: "AO* Search",
  track: "smps",
  tagline: "Solve problem-decomposition AND-OR graphs with upward heuristic cost revision.",
  dataStructure: "Explicit AND-OR graph + marked solution subgraph + SOLVED flags",
  everyday: {
    summary:
      "Think of planning a project: some steps give you a choice (OR: buy OR build), while others require finishing BOTH sub-tasks (AND: design AND test). AO* picks the cheapest-looking plan, checks the details, updates estimates upward, and switches plans if a hidden cost jumps!",
    analogy:
      "Renovating a kitchen: switching from 'DIY (+cheap estimate)' to 'hire contractor + electrician' once you inspect the wiring and realize DIY is actually more expensive.",
  },
  exam: {
    formalDefinition:
      "Best-first heuristic search for acyclic AND-OR graphs. Each connector c has cost k(c) + sum_{t in targets(c)} f(t). Expanding a tip node revises ancestor costs bottom-up and updates marked optimal connectors until the root is marked SOLVED.",
    properties: [
      "Finds an optimal solution subgraph (tree/DAG), not just a single path.",
      "Requires upward cost revision because solving a child may inflate a branch above an alternative OR branch.",
      "Assumes admissible heuristics and acyclic AND-OR graphs.",
    ],
    commonMistakes: [
      "Treating AND arcs like OR arcs (taking min instead of sum across targets).",
      "Forgetting to revisit alternative OR branches after expanding an expensive child.",
    ],
    applications: [
      "Theorem proving, hierarchical task decomposition, and manufacturing planning.",
    ],
  },
  complexity: {
    best: "O(b * |solution|)",
    average: "Heuristic-dependent",
    worst: "Exponential in graph depth",
    space: "O(|V| + |E|)",
    assumptions: "Acyclic AND-OR graph with admissible heuristic estimates.",
  },
  completeness: { value: true, assumptions: "Finite acyclic AND-OR graph." },
  optimality: {
    value: "conditional",
    assumptions: "Optimal when heuristics h(n) never overestimate true remaining solution cost.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "When the first plan turns out to be expensive",
    inputLabel:
      "Cost-Flipping Revision Graph. Connectors: A to B (1), A to C and D (2), B to E (2), C to F (1), D to G (1). Estimates: B 4, C 2, D 2. End nodes: E 8, F 2, G 1.",
    summary:
      "A can be solved through B, or through C and D together. Each way costs its connector plus every node it leads to. In each step, AO* expands a node on the way that looks cheaper now, and then updates the costs above it.",
    steps: {
      columns: ["Step", "New cost", "A through B", "A through C and D", "Cost of A"],
      rows: [
        ["Expand A", "Only estimates so far", "1 + 4 = 5", "2 + 2 + 2 = 6", "5, through B"],
        ["Expand B", "B = 2 + 8 = 10", "1 + 10 = 11", "2 + 2 + 2 = 6", "6, through C and D"],
        ["Expand C", "C = 1 + 2 = 3", "1 + 10 = 11", "2 + 3 + 2 = 7", "7, through C and D"],
        ["Expand D", "D = 1 + 1 = 2", "1 + 10 = 11", "2 + 3 + 2 = 7", "7, solved"],
      ],
    },
    finalAnswer: "A → C and D, C → F, D → G. Total cost 7.",
  },
  practiceQuestions: [
    {
      id: "ao-q1",
      prompt: "How is the cost of an AND connector with edge cost k and subgoal targets B and C calculated?",
      options: [
        {
          label: "k + f(B) + f(C), because ALL subgoals must be solved.",
          explanation:
            "Correct. An AND connector requires solving every target subproblem, so costs add together.",
        },
        {
          label: "k + min(f(B), f(C)).",
          explanation:
            "Incorrect. Taking the minimum applies to OR alternatives, not AND conjunctions.",
        },
        {
          label: "max(f(B), f(C)) ignoring k.",
          explanation:
            "Incorrect. Both connector cost k and all target subgoal costs contribute.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

/** Exact recursive cost oracle for acyclic AND-OR graphs. */
export function computeExactAndOrCost(
  preset: AndOrGraphPreset,
  nodeId = preset.rootId,
): number {
  const byId = new Map(preset.nodes.map((n) => [n.id, n]));
  function solve(id: string): number {
    const node = byId.get(id)!;
    if (node.terminal || node.connectors.length === 0) return node.heuristic;
    return Math.min(
      ...node.connectors.map(
        (conn) => conn.cost + conn.targets.reduce((acc, t) => acc + solve(t), 0),
      ),
    );
  }
  return solve(nodeId);
}

function collectMarkedSubgraph(
  rootId: string,
  marked: Record<string, string>,
  byId: Map<string, AndOrNode>,
) {
  const nodes: string[] = [];
  const edges: { from: string; to: string; connectorId: string }[] = [];
  const seen = new Set<string>();

  function dfs(id: string) {
    if (seen.has(id)) return;
    seen.add(id);
    nodes.push(id);
    const connId = marked[id];
    if (!connId) return;
    const node = byId.get(id);
    const conn = node?.connectors.find((c) => c.id === connId);
    if (!conn) return;
    for (const target of conn.targets) {
      edges.push({ from: id, to: target, connectorId: conn.id });
      dfs(target);
    }
  }
  dfs(rootId);
  return { nodes, edges };
}

function runAoStar(preset: Readonly<AndOrGraphPreset>) {
  const trace = createTraceBuilder<AndOrGraphPreset, AoStarState, AoStarResult>(
    METADATA.id,
    preset,
  );
  const byId = new Map(preset.nodes.map((n) => [n.id, n]));
  const costs: Record<string, number> = {};
  const solved = new Set<string>();
  const expanded = new Set<string>();
  const marked: Record<string, string> = {};

  for (const node of preset.nodes) {
    costs[node.id] = node.heuristic;
    if (node.terminal || node.connectors.length === 0) {
      solved.add(node.id);
    }
  }

  // Pick initial best connector strictly from initial heuristic values so revision is visible.
  const reviseNode = (nodeId: string) => {
    const node = byId.get(nodeId)!;
    if (node.terminal || node.connectors.length === 0) {
      solved.add(nodeId);
      return;
    }
    let bestCost = Infinity;
    let bestConn = node.connectors[0];
    for (const conn of node.connectors) {
      const total = conn.cost + conn.targets.reduce((acc, t) => acc + costs[t], 0);
      if (total < bestCost) {
        bestCost = total;
        bestConn = conn;
      }
    }
    costs[nodeId] = bestCost;
    marked[nodeId] = bestConn.id;
    if (bestConn.targets.every((t) => solved.has(t))) {
      solved.add(nodeId);
    }
  };

  for (const node of preset.nodes) {
    if (!node.terminal && node.connectors.length > 0) {
      let bestCost = Infinity;
      let bestConn = node.connectors[0];
      for (const conn of node.connectors) {
        const total = conn.cost + conn.targets.reduce((acc, t) => acc + costs[t], 0);
        if (total < bestCost) {
          bestCost = total;
          bestConn = conn;
        }
      }
      marked[node.id] = bestConn.id;
    }
  }

  const snapshot = (
    activeNodeId: string | null,
    outcome: "running" | "solved",
  ): AoStarState => {
    const sub = collectMarkedSubgraph(preset.rootId, marked, byId);
    return {
      activeNodeId,
      costs: { ...costs },
      solved: [...solved],
      expanded: [...expanded],
      markedConnector: { ...marked },
      solutionNodes: sub.nodes,
      solutionEdges: sub.edges,
      rootCost: costs[preset.rootId],
      outcome,
    };
  };

  trace.record({
    kind: "init",
    label: `Init AO* (root h=${costs[preset.rootId]})`,
    state: snapshot(preset.rootId, "running"),
    explanation: {
      everyday: `Start with rough cost estimates and follow the cheapest-looking connector from ${preset.rootId}.`,
      exam: `Initialize f(n)=h(n), mark terminals SOLVED; root ${preset.rootId} initial best arc=${marked[preset.rootId]}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "frontier"],
  });

  // Reverse topological order propagation (DAGs).
  const propagateAll = () => {
    for (let pass = 0; pass < preset.nodes.length; pass += 1) {
      for (const node of preset.nodes) {
        if (expanded.has(node.id)) {
          reviseNode(node.id);
        }
      }
    }
  };

  let guard = 0;
  while (!solved.has(preset.rootId) && guard < 20) {
    guard += 1;
    const sub = collectMarkedSubgraph(preset.rootId, marked, byId);
    const tip = sub.nodes.find((id) => !solved.has(id) && !expanded.has(id));
    if (!tip) break;

    const prevRootConn = marked[preset.rootId];
    expanded.add(tip);
    propagateAll();
    const flipped = prevRootConn !== marked[preset.rootId];

    trace.record({
      kind: flipped ? "relax" : "visit",
      label: flipped
        ? `Expand ${tip} -> flip root plan (cost ${costs[preset.rootId]})`
        : `Expand ${tip} (cost ${costs[tip]}, ${solved.has(tip) ? "SOLVED" : "open"})`,
      state: snapshot(tip, "running"),
      explanation: {
        everyday: flipped
          ? `Checking ${tip} revealed a higher cost than estimated! AO* revised estimates upward and switched ${preset.rootId} to the cheaper alternative.`
          : `Expanded ${tip} and updated ancestor estimates (root cost is now ${costs[preset.rootId]}).`,
        exam: `Expanded ${tip}: f(${tip})=${costs[tip]}, f(${preset.rootId})=${costs[preset.rootId]}${flipped ? `, switched root arc ${prevRootConn} -> ${marked[preset.rootId]}` : ""}.`,
      },
      pseudocodeLine: solved.has(tip) ? 7 : 6,
      highlights: flipped ? ["conflict", "path"] : solved.has(tip) ? ["success", "path"] : ["current", "frontier"],
    });
  }

  const finalSub = collectMarkedSubgraph(preset.rootId, marked, byId);
  trace.record({
    kind: "complete",
    label: `Root ${preset.rootId} SOLVED (optimal cost = ${costs[preset.rootId]})`,
    state: snapshot(preset.rootId, "solved"),
    explanation: {
      everyday: `Every subgoal in the winning plan (${finalSub.nodes.join(", ")}) is solved with total cost ${costs[preset.rootId]}!`,
      exam: `Terminated: root ${preset.rootId} SOLVED, optimal subgraph={${finalSub.nodes.join(", ")}}, total cost=${costs[preset.rootId]}.`,
    },
    pseudocodeLine: 8,
    highlights: ["path", "success"],
    isComplete: true,
  });

  return trace.finish({
    rootCost: costs[preset.rootId],
    solved: solved.has(preset.rootId),
    solutionNodes: finalSub.nodes,
    expandedCount: expanded.size,
    markedConnector: { ...marked },
  });
}

export const aoStarDefinition: AlgorithmDefinition<
  AndOrGraphPreset,
  AoStarState,
  AoStarResult,
  PlanningMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runAoStar,
};
