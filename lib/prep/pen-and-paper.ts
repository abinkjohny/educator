import {
  ACTIVITY_PRESETS,
  activitySelectionDefinition,
  knapsack01Definition,
  KNAPSACK_PRESETS,
} from "@/lib/algorithms/daa";
import {
  binarySearchDefinition,
  bubbleSortDefinition,
  insertionSortDefinition,
} from "@/lib/algorithms/dsa";
import {
  alphaBetaDefinition,
  getGameTreePresetById,
  minimaxDefinition,
} from "@/lib/algorithms/smps/advanced/adversarial";
import {
  astarDefinition,
  bfsDefinition,
  SEARCH_GRID_PRESETS,
} from "@/lib/algorithms/smps/path-search";
import type { PenAndPaperExample, PenAndPaperRow } from "@/lib/prep/types";

function compactRows<TState>(
  steps: readonly { label: string; state: TState; explanation: { exam: string } }[],
  formatSnapshot: (state: TState) => string,
  maxRows = 12,
): PenAndPaperRow[] {
  if (steps.length <= maxRows) {
    return steps.map((step, idx) => ({
      stepNumber: idx + 1,
      action: step.label,
      snapshot: formatSnapshot(step.state),
      note: step.explanation.exam,
    }));
  }
  const stride = Math.ceil((steps.length - 1) / (maxRows - 1));
  const picked = steps.filter((_, idx) => idx === 0 || idx === steps.length - 1 || idx % stride === 0);
  return picked.map((step, idx) => ({
    stepNumber: idx + 1,
    action: step.label,
    snapshot: formatSnapshot(step.state),
    note: step.explanation.exam,
  }));
}

function buildPenAndPaperCatalog(): PenAndPaperExample[] {
  const bsTrace = binarySearchDefinition.run({
    values: [4, 9, 15, 22, 31, 47, 58],
    target: 31,
  });

  const bubbleTrace = bubbleSortDefinition.run({
    values: [7, 3, 5, 2],
  });

  const insertionTrace = insertionSortDefinition.run({
    values: [8, 4, 6, 2, 5],
  });

  const { activities } = ACTIVITY_PRESETS[1]; // Short-vs-Early Trap
  const greedyTrace = activitySelectionDefinition.run({ activities });

  const knapPreset = KNAPSACK_PRESETS[1]; // Greedy Fails (W=6)
  const knapTrace = knapsack01Definition.run({
    capacity: knapPreset.capacity,
    items: knapPreset.items,
  });

  const weightedGrid = SEARCH_GRID_PRESETS[1].grid;
  const bfsTrace = bfsDefinition.run({ grid: weightedGrid });
  const astarTrace = astarDefinition.run({
    grid: weightedGrid,
    options: { heuristic: "manhattan" },
  });

  const examTree = getGameTreePresetById("classic-2-ply").root;
  const minimaxTrace = minimaxDefinition.run(examTree);
  const abTrace = alphaBetaDefinition.run(examTree);

  return [
    {
      id: "pp-binary-search",
      title: "Binary Search (Sorted Array Trace)",
      track: "dsa",
      labHref: "/dsa/binary-search",
      whatIsIt:
        "Repeatedly halves a sorted list to locate a target value in O(log n) comparisons.",
      analogy:
        "Opening a paper dictionary straight to the middle and ripping away the half that cannot hold your word.",
      problemStatement: "Find target 31 inside sorted array [4, 9, 15, 22, 31, 47, 58].",
      drawingInstructions: [
        "Draw the 7 elements in boxes with indices 0..6 underneath.",
        "Write three columns: lo, mid = floor((lo+hi)/2), hi.",
        "Strike out the discarded half after every comparison.",
      ],
      rows: compactRows(
        bsTrace.steps,
        (s) => `lo=${s.low}, mid=${s.mid ?? "-"}, hi=${s.high}`,
      ),
      finalAnswer: `Found target 31 at index ${bsTrace.result}`,
      commonMistakes: [
        "Running Binary Search on an unsorted array.",
        "Setting hi = mid or lo = mid (infinite loop) instead of mid ± 1.",
      ],
      practiceQuestion: binarySearchDefinition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-bubble-sort",
      title: "Bubble Sort Pass-by-Pass",
      track: "dsa",
      labHref: "/dsa/bubble-sort",
      whatIsIt:
        "Repeatedly swaps adjacent out-of-order pairs so the largest remaining value bubbles right each pass.",
      analogy:
        "Air bubbles rising to the top of a glass one tiny step at a time.",
      problemStatement: "Sort [7, 3, 5, 2] ascending with early-exit Bubble Sort.",
      drawingInstructions: [
        "Write one array row per comparison or swap.",
        "Draw a vertical wall before the sorted suffix on the right after each pass.",
      ],
      rows: compactRows(
        bubbleTrace.steps,
        (s) => `[${s.array.join(", ")}] (cmp=${s.metrics.comparisons})`,
      ),
      finalAnswer: `[${bubbleTrace.result.sorted.join(", ")}]`,
      commonMistakes: [
        "Forgetting to shrink the inner loop bound by `i` after each pass.",
        "Claiming O(n) best case without including the `swapped` early-exit flag.",
      ],
      practiceQuestion: bubbleSortDefinition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-insertion-sort",
      title: "Insertion Sort Key Shifting",
      track: "dsa",
      labHref: "/dsa/insertion-sort",
      whatIsIt:
        "Grows a sorted prefix on the left by sliding each new key left until it sits in order.",
      analogy:
        "Sorting playing cards in your hand one card at a time.",
      problemStatement: "Sort [8, 4, 6, 2, 5] ascending using Insertion Sort.",
      drawingInstructions: [
        "Box the sorted left prefix `[0..i-1]`.",
        "Circle the active `key` and draw arrows showing values shifted right.",
      ],
      rows: compactRows(
        insertionTrace.steps,
        (s) => `[${s.array.join(", ")}] (writes=${s.metrics.writes})`,
      ),
      finalAnswer: `[${insertionTrace.result.sorted.join(", ")}]`,
      commonMistakes: [
        "Swapping blindly instead of shifting larger elements right and writing `key` once.",
        "Forgetting that `j >= 0` stops the shift loop at index 0.",
      ],
      practiceQuestion: insertionSortDefinition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-greedy-activity",
      title: "Greedy Activity Selection",
      track: "daa",
      labHref: "/daa/greedy",
      whatIsIt:
        "Selects the maximum number of non-overlapping intervals by always picking the earliest finish time next.",
      analogy:
        "Booking the most talks at a conference by choosing whichever compatible talk ends soonest.",
      problemStatement: `Schedule max non-overlapping jobs from ${activities.map((a) => `${a.id}[${a.start},${a.finish})`).join(", ")}.`,
      drawingInstructions: [
        "Draw a number line from 0 to 10.",
        "Plot each interval as a bar sorted by finish time (right edge).",
        "Draw a vertical dashed cursor line at `last_finish`.",
      ],
      rows: compactRows(
        greedyTrace.steps,
        (s) => `lastFinish=${s.lastFinish ?? "none"}, chosen=[${s.selectedIds.join(",")}]`,
      ),
      finalAnswer: `${greedyTrace.result.count} activities: [${greedyTrace.result.selectedIds.join(", ")}]`,
      commonMistakes: [
        "Sorting by shortest duration (2 jobs here) or earliest start time (1 job) instead of earliest finish time.",
      ],
      practiceQuestion: activitySelectionDefinition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-knapsack-dp",
      title: "0/1 Knapsack Bottom-Up DP",
      track: "daa",
      labHref: "/daa/dynamic-programming",
      whatIsIt:
        "Fills a 2D table dp[i][w] deciding whether to take or skip item i under remaining capacity w.",
      analogy:
        "Packing a school bag by checking small weight limits first and reusing those best combos.",
      problemStatement: `Maximize value for W=${knapPreset.capacity} with these items (weight, value): ${knapPreset.items.map((item) => `${item.id}(${item.weight},${item.value})`).join(", ")}.`,
      drawingInstructions: [
        "Draw a grid with rows i = 0..n and columns w = 0..W.",
        "Fill row 0 and column 0 with zeros.",
        "Circle the diagonal cell `dp[i-1][w-wt_i]` whenever taking item i wins.",
      ],
      rows: compactRows(
        knapTrace.steps,
        (s) => `best=${s.table[s.table.length - 1]?.[knapPreset.capacity] ?? 0}, picked=[${s.selectedItemIds.join(",")}]`,
      ),
      finalAnswer: `Max value = ${knapTrace.result.maxValue} using [${knapTrace.result.selectedItemIds.join(", ")}]`,
      commonMistakes: [
        "Taking the best value per weight first. That picks A and stops at 6.",
        "Reusing the same row (which solves Unbounded Knapsack instead of 0/1!).",
        "Thinking O(n·W) is truly polynomial in input bit size.",
      ],
      practiceQuestion: knapsack01Definition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-bfs-weighted-trap",
      title: "BFS on Weighted Terrain Trap",
      track: "smps",
      labHref: "/smps/path-search/bfs",
      whatIsIt:
        "Expands grid cells strictly level by level in a FIFO queue — minimizing hops, NOT terrain weight.",
      analogy:
        "Counting road intersections on a map without checking whether a shortcut is knee-deep mud.",
      problemStatement:
        "Trace BFS from Start to Goal on the Weighted Terrain Trap (mud cells cost 3).",
      drawingInstructions: [
        "Sketch the 5×7 grid, shade mud cells with cost 3.",
        "Maintain two horizontal lists: OPEN (FIFO queue) and CLOSED (visited set).",
      ],
      rows: compactRows(
        bfsTrace.steps,
        (s) => `exp=${s.metrics.expanded}, open=${s.open.length}, cost=${s.metrics.pathCost}`,
      ),
      finalAnswer: `BFS path hops=${bfsTrace.result.pathLength}, cost=${bfsTrace.result.pathCost} (suboptimal vs cost 10!)`,
      commonMistakes: [
        "Assuming BFS always returns the lowest-cost path on weighted graphs.",
      ],
      practiceQuestion: bfsDefinition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-astar-manhattan",
      title: "A* Search (f = g + h)",
      track: "smps",
      labHref: "/smps/path-search/astar",
      whatIsIt:
        "Prioritizes states by f(n) = g(n) + h(n), balancing exact cost so far with an admissible estimate to goal.",
      analogy:
        "Using your car odometer (g) plus a straight-line GPS estimate (h) to pick the next turn.",
      problemStatement:
        "Find the optimal weighted route on Weighted Terrain Trap using Manhattan heuristic.",
      drawingInstructions: [
        "Write g, h, and f = g+h inside each discovered cell.",
        "Always pop the minimum-f cell from OPEN.",
      ],
      rows: compactRows(
        astarTrace.steps,
        (s) => `exp=${s.metrics.expanded}, open=${s.open.length}, cost=${s.metrics.pathCost}`,
      ),
      finalAnswer: `Optimal path cost=${astarTrace.result.pathCost} (expanded ${astarTrace.result.expanded} nodes)`,
      commonMistakes: [
        "Ignoring accumulated cost g(n) (which turns A* into Greedy Best-First!).",
      ],
      practiceQuestion: astarDefinition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-alpha-beta",
      title: "Alpha-Beta Pruning (Classic 2-Ply)",
      track: "smps",
      labHref: "/smps/advanced/adversarial/alpha-beta",
      whatIsIt:
        "Computes the exact same root score as Minimax while skipping siblings once α ≥ β.",
      analogy:
        "Leaving store B the instant its cheapest price beats store A's guaranteed offer.",
      problemStatement:
        `Compare Minimax (${minimaxTrace.result.evaluatedLeaves} leaves) vs Alpha-Beta on [3,12,8], [2,4,6], [14,5,2].`,
      drawingInstructions: [
        "Draw MAX triangle A on top, MIN inverted triangles B, C, D below, and 9 leaf boxes.",
        "Write running α, β next to each node and strike dashed ✕ across pruned edges.",
      ],
      rows: compactRows(
        abTrace.steps,
        (s) => `eval=${s.evaluatedLeaves.length}, pruned=${s.prunedLeaves.length}`,
      ),
      finalAnswer: `Root = ${abTrace.result.rootValue} (${abTrace.result.prunedLeaves} leaves pruned, identical to Minimax!)`,
      commonMistakes: [
        "Assuming pruning alters the root score or updating α at MIN nodes.",
      ],
      practiceQuestion: alphaBetaDefinition.metadata.practiceQuestions[0],
    },
  ];
}

export const PEN_AND_PAPER_EXAMPLES: readonly PenAndPaperExample[] =
  buildPenAndPaperCatalog();
