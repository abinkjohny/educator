import {
  ACTIVITY_PRESETS,
  activitySelectionDefinition,
  knapsack01Definition,
  KNAPSACK_PRESETS,
  type KnapsackState,
} from "@/lib/algorithms/daa";
import {
  binarySearchDefinition,
  bubbleSortDefinition,
  insertionSortDefinition,
} from "@/lib/algorithms/dsa";
import {
  alphaBetaDefinition,
  type AdversarialState,
  getGameTreePresetById,
  minimaxDefinition,
} from "@/lib/algorithms/smps/advanced/adversarial";
import {
  astarDefinition,
  bfsDefinition,
  coordKey,
  type GridCoord,
  SEARCH_GRID_PRESETS,
  type SearchState,
} from "@/lib/algorithms/smps/path-search";
import type { PenAndPaperExample, PenAndPaperRow } from "@/lib/prep/types";

type ExamStep<TState> = { label: string; state: TState; explanation: { exam: string } };

function traceRows<TState>(
  steps: readonly ExamStep<TState>[],
  formatSnapshot: (state: TState, previous?: TState) => PenAndPaperRow["snapshot"],
  formatNote?: (state: TState) => string | undefined,
): PenAndPaperRow[] {
  return steps.map((step, idx) => ({
    stepNumber: idx + 1,
    action: step.label,
    snapshot: formatSnapshot(step.state, steps[idx - 1]?.state),
    note: formatNote?.(step.state) ?? step.explanation.exam,
  }));
}

function knapsackRows(steps: readonly ExamStep<KnapsackState>[]): PenAndPaperRow[] {
  return steps.flatMap<PenAndPaperRow>(({ state, label, explanation }, idx) => {
    const stepNumber = idx + 1;
    const cell = state.currentCell;
    if (state.phase === "fill") {
      if (!cell || cell.col !== state.capacity) return [];

      return [{
        stepNumber: stepNumber - state.capacity,
        endStepNumber: stepNumber,
        action: `Fill row ${cell.row} (item ${state.items[cell.row - 1].id})`,
        snapshot: `dp[${cell.row}] = [${state.table[cell.row].join(", ")}]`,
        note: "For each capacity, copy the value above or take the item if it fits and improves the value.",
      }];
    }
    const snapshot = state.phase === "init"
      ? `dp[0] = [${state.table[0].join(", ")}]`
      : `Traceback: ${state.tracebackCells.map(({ row, col }) => `dp[${row}][${col}]`).join(" → ")}`;
    return [{ stepNumber, action: label, snapshot, note: explanation.exam }];
  });
}

function formatCell(cell: GridCoord): string {
  return `(${coordKey(cell)})`;
}

function bfsNote({ current, open, outcome, scores }: SearchState): string | undefined {
  if (outcome !== "searching") return undefined;
  if (!current) return "Put Start in Queue and mark Start in Visited (depth 0).";

  const depth = scores[coordKey(current)].g;
  return `Pop ${formatCell(current)} at depth ${depth}. Queue size=${open.length}, Visited size=${Object.keys(scores).length}.`;
}

function astarSnapshot({ current, open, scores }: SearchState): PenAndPaperRow["snapshot"] {
  const currentScore = current ? scores[coordKey(current)] : undefined;
  return {
    Current: current ? formatCell(current) : "—",
    g: currentScore?.g.toString() ?? "—",
    h: currentScore?.h.toString() ?? "—",
    f: currentScore?.f.toString() ?? "—",
    Open: open.map((cell) => {
      const { g, h, f } = scores[coordKey(cell)];
      return `${formatCell(cell)} (g=${g}, h=${h}, f=${f})`;
    }).join(", ") || "—",
  };
}

function formatBound(value: number): string {
  if (value === -Infinity) return "-∞";
  if (value === Infinity) return "+∞";
  return value.toString();
}

function alphaBetaSnapshot(
  state: AdversarialState,
  previous?: AdversarialState,
): PenAndPaperRow["snapshot"] {
  const { activeNodeId, nodeBounds, prunedLeaves } = state;
  const changedNodes = Object.keys(nodeBounds).filter((id) => {
    const prior = previous?.nodeBounds[id];
    const { alpha, beta } = nodeBounds[id];
    return id !== activeNodeId && prior && (prior.alpha !== alpha || prior.beta !== beta);
  });
  const nodes = activeNodeId ? [activeNodeId, ...changedNodes] : changedNodes;
  return {
    Node: nodes.join(", ") || "—",
    α: nodes.map((id) => formatBound(nodeBounds[id].alpha)).join(", ") || "—",
    β: nodes.map((id) => formatBound(nodeBounds[id].beta)).join(", ") || "—",
    Pruned: prunedLeaves.join(", ") || "—",
  };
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
    values: [8, 4, 6],
  });

  const { activities } = ACTIVITY_PRESETS[1]; // Short-vs-Early Trap
  const greedyTrace = activitySelectionDefinition.run({ activities });

  const knapPreset = KNAPSACK_PRESETS[1]; // Greedy Fails (W=6)
  const knapTrace = knapsack01Definition.run({
    capacity: knapPreset.capacity,
    items: knapPreset.items,
  });

  const examGrid = SEARCH_GRID_PRESETS.find(({ id }) => id === "tiny-exam")!.grid;
  const weightedGrid = SEARCH_GRID_PRESETS.find(({ id }) => id === "weighted-trap")!.grid;
  const bfsTrace = bfsDefinition.run({ grid: examGrid });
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
      rows: traceRows(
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
      rows: traceRows(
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
      problemStatement: "Sort [8, 4, 6] ascending using Insertion Sort.",
      drawingInstructions: [
        "Box the sorted left prefix `[0..i-1]`.",
        "Circle the active `key` and draw arrows showing values shifted right.",
      ],
      rows: traceRows(
        insertionTrace.steps,
        (s) => {
          const key = s.held?.find(({ name, used }) => name === "Key" && used === 0)?.values[0];
          return `[${s.array.join(", ")}] (${key === undefined ? "" : `key=${key}, `}writes=${s.metrics.writes})`;
        },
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
      rows: traceRows(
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
        "Complete each item row from capacity 0 through W. The trace groups these consecutive cell updates into one table row.",
        "Circle the diagonal cell `dp[i-1][w-wt_i]` whenever taking item i wins.",
      ],
      rows: knapsackRows(knapTrace.steps),
      finalAnswer: `Max value = ${knapTrace.result.maxValue} using [${knapTrace.result.selectedItemIds.join(", ")}]`,
      commonMistakes: [
        "Taking the best value per weight first. That picks A and stops at 6.",
        "Reusing the same row (which solves Unbounded Knapsack instead of 0/1!).",
        "Thinking O(n·W) is truly polynomial in input bit size.",
      ],
      practiceQuestion: knapsack01Definition.metadata.practiceQuestions[0],
    },
    {
      id: "pp-bfs-tiny-exam",
      title: "BFS on Tiny Exam Grid",
      track: "smps",
      labHref: "/smps/path-search/bfs",
      whatIsIt:
        "Expands grid cells strictly level by level in a FIFO queue — minimizing hops, NOT terrain weight.",
      analogy:
        "Counting road intersections on a map without checking whether a shortcut is knee-deep mud.",
      problemStatement:
        "Trace BFS from Start to Goal on Tiny Exam Grid.",
      drawingInstructions: [
        `Draw a ${examGrid.rows}×${examGrid.cols} grid with zero-based (row, column) coordinates. Mark Start ${formatCell(examGrid.start)}, Goal ${formatCell(examGrid.goal)}, and walls at ${examGrid.walls.map((key) => `(${key})`).join(", ")}. Each move costs 1.`,
        "Record the current cell and the FIFO queue from front to back. Mark cells visited as soon as they enter the queue.",
        "Check neighbors in north, east, south, west order.",
      ],
      rows: traceRows(bfsTrace.steps, (s) => ({
        Current: s.current ? formatCell(s.current) : "—",
        Queue: s.open.map(formatCell).join(", ") || "—",
        Visited: Object.keys(s.scores).map((key) => `(${key})`).join(", ") || "—",
      }), bfsNote),
      finalAnswer: `BFS path hops=${bfsTrace.result.pathLength}, cost=${bfsTrace.result.pathCost}`,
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
        "Find a lowest-cost route on Weighted Terrain Trap using the Manhattan heuristic.",
      drawingInstructions: [
        `Draw a ${weightedGrid.rows}×${weightedGrid.cols} grid with zero-based (row, column) coordinates. Mark Start ${formatCell(weightedGrid.start)} and Goal ${formatCell(weightedGrid.goal)}. There are no walls.`,
        "Shade the mud rectangle in rows 1–3 and columns 1–5. Entering a mud cell costs 3. Entering any other cell costs 1.",
        "Write the cost so far g, Manhattan distance h, and f = g + h in each discovered cell. For h, add the absolute row and column differences from the goal.",
        "Check all of Open and pop the cell with the lowest f. Break ties by smaller h, then by row and column.",
      ],
      rows: traceRows(astarTrace.steps, astarSnapshot),
      finalAnswer: `Optimal path cost=${astarTrace.result.pathCost} via ${astarTrace.result.path.map(formatCell).join(" → ")} (expanded ${astarTrace.result.expanded} nodes)`,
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
        "When a row names more than one node, read its α and β values in the same order. Pruned lists the leaves skipped so far.",
      ],
      rows: traceRows(abTrace.steps, alphaBetaSnapshot),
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
