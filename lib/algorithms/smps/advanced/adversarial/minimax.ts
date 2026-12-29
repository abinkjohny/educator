import {
  countLeaves,
  isLeafNode,
} from "@/lib/algorithms/smps/advanced/adversarial/presets";
import type {
  AdversarialMetadata,
  AdversarialResult,
  AdversarialState,
  GameNode,
} from "@/lib/algorithms/smps/advanced/adversarial/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function minimax(node):" },
  { lineNumber: 2, text: "if isLeaf(node): return node.value", indent: 1 },
  { lineNumber: 3, text: "if node.role == MAX:", indent: 1 },
  { lineNumber: 4, text: "return max(minimax(c) for c in children)", indent: 2 },
  { lineNumber: 5, text: "else (MIN):", indent: 1 },
  { lineNumber: 6, text: "return min(minimax(c) for c in children)", indent: 2 },
];

const PYTHON_TEMPLATE = `def minimax(node):
    """Exact zero-sum game-tree backup; O(b^m) time, O(b*m) stack space."""
    if not node.children:
        return node.value
    values = [minimax(child) for child in node.children]
    return max(values) if node.role == "MAX" else min(values)
`;

const METADATA: AdversarialMetadata = {
  id: "smps-adv-minimax",
  slug: "minimax",
  name: "Minimax",
  track: "smps",
  tagline: "Assume an optimal opponent and back up leaf utilities through MAX and MIN plies.",
  dataStructure: "Recursive game-tree DFS call stack",
  everyday: {
    summary:
      "Play chess or tic-tac-toe in your head assuming your opponent always picks the reply that hurts you most. Choose the move whose worst-case outcome is as high as possible.",
    analogy:
      "Picking a restaurant when your picky friend gets to veto items on the menu — choose the place where even their worst veto leaves you happiest.",
  },
  exam: {
    formalDefinition:
      "Depth-first adversarial search over a two-player zero-sum finite game tree. MAX nodes back up max_{c} V(c); MIN nodes back up min_{c} V(c); terminal leaves return their utility directly.",
    properties: [
      "Complete on finite trees; optimal against an optimal opponent.",
      "Evaluates every single terminal leaf: time complexity O(b^m).",
      "Linear space complexity O(b*m) (or O(m) generating one child at a time).",
    ],
    commonMistakes: [
      "Swapping MAX and MIN operations on internal plies.",
      "Assuming Minimax skips branches without Alpha-Beta bounds.",
    ],
    applications: [
      "Tic-Tac-Toe, Connect Four, Checkers endgames, and baseline game AI.",
    ],
  },
  complexity: {
    best: "O(b^m)",
    average: "O(b^m)",
    worst: "O(b^m)",
    space: "O(b * m)",
    assumptions: "Branching factor b, maximum depth m, evaluates all leaves.",
  },
  completeness: { value: true, assumptions: "Finite game tree." },
  optimality: { value: true, assumptions: "Against an optimal opponent." },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Classic 3-ply backup",
    inputLabel: "MIN children: [3,12,8], [2,4,6], [14,5,2]",
    summary:
      "B backs up min(3,12,8)=3, C backs up min(2,4,6)=2, D backs up min(14,5,2)=2. Root MAX chooses max(3,2,2)=3 via branch B -> B1.",
    finalAnswer: "Root value = 3 (principal variation A -> B -> B1).",
  },
  practiceQuestions: [
    {
      id: "mm-q1",
      prompt: "How many terminal leaves does standard Minimax evaluate on a complete 3-ary tree of depth 2 (9 leaves)?",
      options: [
        {
          label: "All 9 leaves — Minimax never prunes branches.",
          explanation:
            "Correct. Plain Minimax visits every terminal leaf; Alpha-Beta is required to prune.",
        },
        {
          label: "Only 5 leaves.",
          explanation:
            "Incorrect. Minimax lacks alpha/beta bounds to detect irrelevant subtrees.",
        },
        {
          label: "Only 3 leaves.",
          explanation:
            "Incorrect. Evaluating one leaf per MIN node could miss a smaller reply later.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runMinimax(root: Readonly<GameNode>) {
  const trace = createTraceBuilder<GameNode, AdversarialState, AdversarialResult>(
    METADATA.id,
    root,
  );
  const totalLeaves = countLeaves(root);
  const nodeValues: Record<string, number> = {};
  const evaluatedLeaves: string[] = [];

  const snapshot = (
    activeNodeId: string | null,
    principalVariation: string[],
    rootValue: number | null,
    outcome: "running" | "complete",
  ): AdversarialState => ({
    activeNodeId,
    nodeValues: { ...nodeValues },
    nodeBounds: {},
    evaluatedLeaves: [...evaluatedLeaves],
    prunedNodes: [],
    prunedLeaves: [],
    cutoffNodes: [],
    principalVariation,
    rootValue,
    outcome,
  });

  trace.record({
    kind: "init",
    label: `Start Minimax at root ${root.label} (${root.role})`,
    state: snapshot(root.id, [], null, "running"),
    explanation: {
      everyday: `Start at the top (${root.label}) and explore every branch to guarantee the best worst-case score.`,
      exam: `Invoke minimax(${root.label}) with role=${root.role}; total terminal leaves=${totalLeaves}.`,
    },
    pseudocodeLine: 1,
    highlights: ["start", "current"],
  });

  function evalNode(node: GameNode): { value: number; path: string[] } {
    if (isLeafNode(node)) {
      const val = node.value ?? 0;
      nodeValues[node.id] = val;
      evaluatedLeaves.push(node.id);
      trace.record({
        kind: "visit",
        label: `Evaluate leaf ${node.label} = ${val}`,
        state: snapshot(node.id, [node.id], null, "running"),
        explanation: {
          everyday: `Reached end state ${node.label} with score ${val}.`,
          exam: `Terminal leaf ${node.label}: return utility ${val} (leaf ${evaluatedLeaves.length}/${totalLeaves}).`,
        },
        pseudocodeLine: 2,
        highlights: ["visited", "current"],
      });
      return { value: val, path: [node.id] };
    }

    let bestVal = node.role === "MAX" ? -Infinity : Infinity;
    let bestPath: string[] = [];
    for (const child of node.children ?? []) {
      const childRes = evalNode(child);
      const better =
        node.role === "MAX" ? childRes.value > bestVal : childRes.value < bestVal;
      if (better) {
        bestVal = childRes.value;
        bestPath = [node.id, ...childRes.path];
      }
    }
    nodeValues[node.id] = bestVal;

    trace.record({
      kind: "update",
      label: `${node.role} ${node.label} = ${bestVal}`,
      state: snapshot(node.id, bestPath, node.id === root.id ? bestVal : null, "running"),
      explanation: {
        everyday:
          node.role === "MAX"
            ? `Your turn at ${node.label}: pick the highest child score (${bestVal}).`
            : `Opponent's turn at ${node.label}: expect the lowest child score (${bestVal}).`,
        exam: `${node.role} backup at ${node.label}: ${node.role === "MAX" ? "max" : "min"} = ${bestVal}.`,
      },
      pseudocodeLine: node.role === "MAX" ? 4 : 6,
      highlights: ["path", "current"],
    });

    return { value: bestVal, path: bestPath };
  }

  const finalRes = evalNode(root);

  trace.record({
    kind: "complete",
    label: `Minimax complete: root ${root.label} = ${finalRes.value}`,
    state: snapshot(root.id, finalRes.path, finalRes.value, "complete"),
    explanation: {
      everyday: `Checked all ${totalLeaves} leaves! Best guaranteed score is ${finalRes.value} along ${finalRes.path.join(" -> ")}.`,
      exam: `Optimal root value V(${root.label})=${finalRes.value}, PV=${finalRes.path.join("->")}, evaluated=${evaluatedLeaves.length}/${totalLeaves}.`,
    },
    pseudocodeLine: 4,
    highlights: ["path", "success"],
    isComplete: true,
  });

  return trace.finish({
    rootValue: finalRes.value,
    principalVariation: finalRes.path,
    evaluatedLeaves: evaluatedLeaves.length,
    totalLeaves,
    prunedLeaves: 0,
    cutoffCount: 0,
    nodeValues: { ...nodeValues },
  });
}

export const minimaxDefinition: AlgorithmDefinition<
  GameNode,
  AdversarialState,
  AdversarialResult,
  AdversarialMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runMinimax,
};
