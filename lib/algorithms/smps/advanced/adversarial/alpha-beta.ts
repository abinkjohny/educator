import {
  collectLeaves,
  countLeaves,
  isLeafNode,
} from "@/lib/algorithms/smps/advanced/adversarial/presets";
import type {
  AdversarialMetadata,
  AdversarialResult,
  AdversarialState,
  AlphaBetaBound,
  GameNode,
} from "@/lib/algorithms/smps/advanced/adversarial/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function alphaBeta(node, alpha, beta):" },
  { lineNumber: 2, text: "if isLeaf(node): return node.value", indent: 1 },
  { lineNumber: 3, text: "if node.role == MAX:", indent: 1 },
  { lineNumber: 4, text: "v = -inf; for c in children:", indent: 2 },
  { lineNumber: 5, text: "v = max(v, alphaBeta(c, alpha, beta)); alpha = max(alpha, v)", indent: 3 },
  { lineNumber: 6, text: "if alpha >= beta: PRUNE remaining children", indent: 3 },
  { lineNumber: 7, text: "else (MIN): v = +inf; for c in children:", indent: 1 },
  { lineNumber: 8, text: "v = min(v, alphaBeta(c, alpha, beta)); beta = min(beta, v)", indent: 2 },
  { lineNumber: 9, text: "if alpha >= beta: PRUNE remaining children", indent: 2 },
  { lineNumber: 10, text: "return v", indent: 1 },
];

const PYTHON_TEMPLATE = `def alpha_beta(node, alpha=float("-inf"), beta=float("inf")):
    """Exact Minimax value while pruning subtrees where alpha >= beta."""
    if not node.children:
        return node.value
    if node.role == "MAX":
        v = float("-inf")
        for child in node.children:
            v = max(v, alpha_beta(child, alpha, beta))
            alpha = max(alpha, v)
            if alpha >= beta:
                break  # beta cutoff
        return v
    v = float("inf")
    for child in node.children:
        v = min(v, alpha_beta(child, alpha, beta))
        beta = min(beta, v)
        if alpha >= beta:
            break  # alpha cutoff
    return v
`;

const METADATA: AdversarialMetadata = {
  id: "smps-adv-alpha-beta",
  slug: "alpha-beta",
  name: "Alpha-Beta Pruning",
  track: "smps",
  tagline: "Skip branches that cannot beat the best move already guaranteed (alpha >= beta).",
  dataStructure: "Recursive DFS with inherited (alpha, beta) bounds",
  everyday: {
    summary:
      "Once you already know a move guarantees at least 3 points, stop wasting time inside any opponent branch the instant they reveal a reply worth 2 points or less — you would never choose that branch anyway.",
    analogy:
      "Shopping for a gift: once store A offers it for $30, leave store B the moment you see a sign saying 'minimum $40' without inspecting every shelf.",
  },
  exam: {
    formalDefinition:
      "Exact optimization of Minimax carrying alpha (best guaranteed score for MAX along the path) and beta (best guaranteed score for MIN). Remaining siblings are pruned whenever alpha >= beta without changing the root value.",
    properties: [
      "Produces the exact same root value as Minimax on every finite tree.",
      "Move ordering determines savings: best-case O(b^(m/2)), worst-case O(b^m).",
      "Space complexity remains O(b*m) depth-first.",
    ],
    commonMistakes: [
      "Forgetting that alpha is only raised by MAX nodes and beta is only lowered by MIN nodes.",
      "Thinking pruning changes the final root score (it never does!).",
    ],
    applications: [
      "Chess, Go/Othello engines, and combinatorial game solvers with iterative deepening.",
    ],
  },
  complexity: {
    best: "O(b^(m/2))",
    average: "O(b^(3m/4)) (random order)",
    worst: "O(b^m)",
    space: "O(b * m)",
    assumptions: "Branching factor b, depth m; best case achieved when optimal moves appear first.",
  },
  completeness: { value: true, assumptions: "Finite game tree." },
  optimality: { value: true, assumptions: "Exact same root value as full Minimax." },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Pruning branch C on Classic 2-ply",
    inputLabel: "MIN children: [3,12,8], [2,4,6], [14,5,2]",
    summary:
      "After B returns 3, root MAX raises alpha = 3. Inside MIN node C, leaf C1 = 2 lowers beta = 2. Because alpha (3) >= beta (2), leaves C2 and C3 are pruned immediately!",
    finalAnswer: "Root value = 3 (identical to Minimax) with 7/9 leaves evaluated.",
  },
  practiceQuestions: [
    {
      id: "ab-q1",
      prompt: "Does Alpha-Beta Pruning ever change the optimal root value compared to Minimax?",
      options: [
        {
          label: "No — it skips only subtrees provably unable to influence the root decision.",
          explanation:
            "Correct. Pruning is exact: root utility is guaranteed identical to exhaustive Minimax.",
        },
        {
          label: "Yes — it approximates the root value to run faster.",
          explanation:
            "Incorrect. Alpha-Beta is an exact equivalence optimization, not a heuristic approximation.",
        },
        {
          label: "Only when beta starts at 0.",
          explanation:
            "Incorrect. Bounds always initialize to alpha = -infinity, beta = +infinity.",
        },
      ],
      correctIndex: 0,
    },
    {
      id: "ab-q2",
      prompt: "With ideal move ordering, Alpha-Beta reduces effective time complexity from O(b^m) to approximately:",
      options: [
        {
          label: "O(b^(m/2)) — effectively doubling searchable depth.",
          explanation:
            "Correct. Checking the best replies first maximizes cutoffs and cuts the exponent roughly in half.",
        },
        {
          label: "O(m log b)",
          explanation:
            "Incorrect. Tree search remains exponential in depth m, just with half the exponent.",
        },
        {
          label: "O(b + m)",
          explanation:
            "Incorrect. Alpha-Beta still expands exponentially many nodes at deep plies.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function fmt(v: number): string {
  return v === -Infinity ? "-∞" : v === Infinity ? "+∞" : String(v);
}

function collectSubtreeIds(node: GameNode): string[] {
  if (isLeafNode(node)) return [node.id];
  return [node.id, ...(node.children ?? []).flatMap((c) => collectSubtreeIds(c))];
}

function runAlphaBeta(root: Readonly<GameNode>) {
  const trace = createTraceBuilder<GameNode, AdversarialState, AdversarialResult>(
    METADATA.id,
    root,
  );
  const totalLeaves = countLeaves(root);
  const nodeValues: Record<string, number> = {};
  const nodeBounds: Record<string, AlphaBetaBound> = {};
  const evaluatedLeaves: string[] = [];
  const prunedNodes: string[] = [];
  const prunedLeaves: string[] = [];
  const cutoffNodes: string[] = [];

  const snapshot = (
    activeNodeId: string | null,
    principalVariation: string[],
    rootValue: number | null,
    outcome: "running" | "complete",
  ): AdversarialState => ({
    activeNodeId,
    nodeValues: { ...nodeValues },
    nodeBounds: Object.fromEntries(
      Object.entries(nodeBounds).map(([k, v]) => [k, { ...v }]),
    ),
    evaluatedLeaves: [...evaluatedLeaves],
    prunedNodes: [...prunedNodes],
    prunedLeaves: [...prunedLeaves],
    cutoffNodes: [...cutoffNodes],
    principalVariation,
    rootValue,
    outcome,
  });

  nodeBounds[root.id] = { alpha: -Infinity, beta: Infinity };
  trace.record({
    kind: "init",
    label: `Start Alpha-Beta at ${root.label} (α=-∞, β=+∞)`,
    state: snapshot(root.id, [], null, "running"),
    explanation: {
      everyday: `Begin at ${root.label} with wide-open bounds. As soon as a branch cannot improve our best option, skip the rest of it.`,
      exam: `Call alphaBeta(${root.label}, alpha=-inf, beta=+inf).`,
    },
    pseudocodeLine: 1,
    highlights: ["start", "current"],
  });

  function ab(
    node: GameNode,
    alpha: number,
    beta: number,
  ): { value: number; path: string[] } {
    nodeBounds[node.id] = { alpha, beta };

    if (isLeafNode(node)) {
      const val = node.value ?? 0;
      nodeValues[node.id] = val;
      evaluatedLeaves.push(node.id);
      trace.record({
        kind: "visit",
        label: `Evaluate leaf ${node.label} = ${val}`,
        state: snapshot(node.id, [node.id], null, "running"),
        explanation: {
          everyday: `Checked leaf ${node.label} (score ${val}). Current window is [${fmt(alpha)}, ${fmt(beta)}].`,
          exam: `Leaf ${node.label} -> ${val}; inherited alpha=${fmt(alpha)}, beta=${fmt(beta)}.`,
        },
        pseudocodeLine: 2,
        highlights: ["visited", "current"],
      });
      return { value: val, path: [node.id] };
    }

    const children = node.children ?? [];
    let v = node.role === "MAX" ? -Infinity : Infinity;
    let bestPath: string[] = [];

    for (let i = 0; i < children.length; i += 1) {
      const child = children[i];
      const childRes = ab(child, alpha, beta);
      const better = node.role === "MAX" ? childRes.value > v : childRes.value < v;
      if (better) {
        v = childRes.value;
        bestPath = [node.id, ...childRes.path];
      }
      if (node.role === "MAX") {
        alpha = Math.max(alpha, v);
      } else {
        beta = Math.min(beta, v);
      }
      nodeBounds[node.id] = { alpha, beta };

      if (alpha >= beta && i < children.length - 1) {
        cutoffNodes.push(node.id);
        const skippedSiblings = children.slice(i + 1);
        const skippedLabels: string[] = [];
        for (const sibling of skippedSiblings) {
          skippedLabels.push(sibling.label);
          prunedNodes.push(...collectSubtreeIds(sibling));
          prunedLeaves.push(...collectLeaves(sibling).map((l) => l.id));
        }

        trace.record({
          kind: "prune",
          label: `Prune [${skippedLabels.join(", ")}] at ${node.label} (α=${fmt(alpha)} ≥ β=${fmt(beta)})`,
          state: snapshot(node.id, bestPath, null, "running"),
          explanation: {
            everyday: `Cutoff! At ${node.label}, alpha (${fmt(alpha)}) already beats or ties beta (${fmt(beta)}), so checking ${skippedLabels.join(", ")} cannot change the final move.`,
            exam: `${node.role === "MAX" ? "Beta" : "Alpha"} cutoff at ${node.label}: alpha=${fmt(alpha)} >= beta=${fmt(beta)} -> prune {${skippedLabels.join(", ")}}.`,
          },
          pseudocodeLine: node.role === "MAX" ? 6 : 9,
          highlights: ["conflict", "frontier"],
        });
        break;
      }
    }

    nodeValues[node.id] = v;
    trace.record({
      kind: "update",
      label: `${node.role} ${node.label} = ${v} (α=${fmt(alpha)}, β=${fmt(beta)})`,
      state: snapshot(node.id, bestPath, node.id === root.id ? v : null, "running"),
      explanation: {
        everyday: `Node ${node.label} settles on ${v} with window [${fmt(alpha)}, ${fmt(beta)}].`,
        exam: `Return V(${node.label})=${v}; updated bounds alpha=${fmt(alpha)}, beta=${fmt(beta)}.`,
      },
      pseudocodeLine: 10,
      highlights: ["path", "current"],
    });

    return { value: v, path: bestPath };
  }

  const finalRes = ab(root, -Infinity, Infinity);

  trace.record({
    kind: "complete",
    label: `Done: root ${root.label} = ${finalRes.value} (pruned ${prunedLeaves.length}/${totalLeaves} leaves)`,
    state: snapshot(root.id, finalRes.path, finalRes.value, "complete"),
    explanation: {
      everyday: `Exact same answer (${finalRes.value}) as Minimax, while skipping ${prunedLeaves.length} out of ${totalLeaves} leaves!`,
      exam: `V(${root.label})=${finalRes.value}, PV=${finalRes.path.join("->")}, evaluated=${evaluatedLeaves.length}/${totalLeaves}, pruned=${prunedLeaves.length}, cutoffs=${cutoffNodes.length}.`,
    },
    pseudocodeLine: 10,
    highlights: ["path", "success"],
    isComplete: true,
  });

  return trace.finish({
    rootValue: finalRes.value,
    principalVariation: finalRes.path,
    evaluatedLeaves: evaluatedLeaves.length,
    totalLeaves,
    prunedLeaves: prunedLeaves.length,
    cutoffCount: cutoffNodes.length,
    nodeValues: { ...nodeValues },
  });
}

export const alphaBetaDefinition: AlgorithmDefinition<
  GameNode,
  AdversarialState,
  AdversarialResult,
  AdversarialMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runAlphaBeta,
};
