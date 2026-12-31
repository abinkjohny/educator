import type {
  DaaAlgorithmMetadata,
  KnapsackCell,
  KnapsackInput,
  KnapsackResult,
  KnapsackState,
} from "@/lib/algorithms/daa/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export const KNAPSACK_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "dp = zeros(n + 1, W + 1)" },
  { lineNumber: 2, text: "for i = 1 to n:" },
  { lineNumber: 3, text: "for w = 0 to W:", indent: 1 },
  { lineNumber: 4, text: "if wt[i-1] <= w:", indent: 2 },
  { lineNumber: 5, text: "dp[i][w] = max(dp[i-1][w], val[i-1] + dp[i-1][w-wt[i-1]])", indent: 3 },
  { lineNumber: 6, text: "else: dp[i][w] = dp[i-1][w]", indent: 2 },
  { lineNumber: 7, text: "traceback from dp[n][W] to recover selected items" },
  { lineNumber: 8, text: "return dp[n][W], selected" },
] as const;

export const KNAPSACK_METADATA: DaaAlgorithmMetadata = {
  id: "knapsack-01",
  slug: "dynamic-programming",
  name: "Dynamic Programming: 0/1 Knapsack",
  track: "daa",
  category: "paradigm",
  dataStructure: "2D DP table dp[0..n][0..W]",
  everyday: {
    summary:
      "Pack a backpack for maximum value by solving tiny weight budgets first and reusing those best answers instead of re-checking every combination.",
    analogy:
      "Like filling a cheat-sheet grid where every cell answers: 'With only the first i items and w kg of space left, what is the best treasure value I can carry?'",
  },
  exam: {
    formalDefinition:
      "Bottom-up tabulation solving 0/1 Knapsack via optimal substructure: dp[i][w] = max(dp[i-1][w], val[i-1] + dp[i-1][w - wt[i-1]]) when wt[i-1] <= w, else dp[i-1][w]. Runs in O(n·W) pseudo-polynomial time and space.",
    properties: [
      "Overlapping subproblems + optimal substructure",
      "Pseudo-polynomial time O(n·W) — exponential in bit-length of W!",
      "Tabulation fills bottom-up iteratively; Memoization computes top-down lazily",
      "Each item may be taken at most once (0/1 constraint)",
    ],
    commonMistakes: [
      "Calling O(n·W) 'truly polynomial' — W is a numeric magnitude, not input length in bits",
      "Applying Greedy value/weight ratio (only optimal for Fractional Knapsack, NOT 0/1)",
      "Using 1D array optimization left-to-right instead of right-to-left (accidentally reusing the same item)",
    ],
    applications: [
      "Budget & resource allocation with indivisible items",
      "Classic template for Subset Sum, Partition, and Coin Change DP",
    ],
  },
  complexity: {
    best: "O(n·W)",
    average: "O(n·W)",
    worst: "O(n·W)",
    space: "O(n·W)",
    assumptions:
      "n items, non-negative integer capacity W, integer weights. Pseudo-polynomial in input encoding length; space can drop to O(W) if traceback is omitted.",
  },
  completeness: {
    value: true,
    assumptions: "Finite items with non-negative integer weights and capacity W.",
  },
  optimality: {
    value: true,
    assumptions: "Guaranteed global optimum for 0/1 Knapsack.",
  },
  pseudocode: KNAPSACK_PSEUDOCODE,
  pythonTemplate: `def knapsack_01(capacity: int, items: list[tuple[str, int, int]]) -> tuple[int, list[str]]:
    n = len(items)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        _, wt, val = items[i - 1]
        for w in range(capacity + 1):
            skip = dp[i - 1][w]
            if wt <= w:
                take = val + dp[i - 1][w - wt]
                dp[i][w] = max(skip, take)
            else:
                dp[i][w] = skip

    selected: list[str] = []
    w = capacity
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            item_id, wt, _ = items[i - 1]
            selected.append(item_id)
            w -= wt
    selected.reverse()
    return dp[n][capacity], selected`,
  workedExample: {
    title: "Why DP beats Greedy on W=6",
    inputLabel: "W=6, items: A(wt=4,val=6), B(wt=3,val=4), C(wt=3,val=4)",
    summary:
      "Greedy takes A first, because its value per weight is 1.5 and that of B and C is 1.33. A leaves 2 units of room, too little for B or C, so Greedy stops at 6. DP computes dp[3][6] = max(6, 4 + 4) = 8.",
    finalAnswer: "Max value = 8 (items B, C)",
  },
  practiceQuestions: [
    {
      id: "daa-dp-pseudo",
      prompt: "Why is 0/1 Knapsack's O(n·W) time complexity called pseudo-polynomial?",
      options: [
        {
          label: "Because it uses a 2D array instead of recursion",
          explanation: "Data structure shape does not determine pseudo-polynomial complexity.",
        },
        {
          label: "Because runtime depends on the numeric value W, which is exponential in the bits needed to encode W",
          explanation:
            "Correct: doubling W's binary length squares W itself, so O(n·W) grows exponentially in input bit-length.",
        },
        {
          label: "Because it sometimes returns an approximate answer",
          explanation: "DP always returns the exact optimum.",
        },
        {
          label: "Because it only works when n == W",
          explanation: "n and W are independent parameters.",
        },
      ],
      correctIndex: 1,
    },
    {
      id: "daa-dp-memo-vs-tab",
      prompt: "What is the main advantage of top-down memoization over bottom-up tabulation?",
      options: [
        {
          label: "Memoization uses zero call-stack memory",
          explanation: "Memoization uses recursion and therefore consumes call-stack space.",
        },
        {
          label: "Memoization only solves reachable subproblems",
          explanation:
            "Correct: tabulation computes every cell (0..n, 0..W), whereas memoization computes only states actually queried.",
        },
        {
          label: "Memoization changes worst-case time from O(n·W) to O(n log W)",
          explanation: "Both share the same O(n·W) worst-case bound.",
        },
        {
          label: "Tabulation cannot recover selected items",
          explanation: "Tabulation recovers selected items directly via traceback from dp[n][W].",
        },
      ],
      correctIndex: 1,
    },
  ],
};

function cloneTable(table: readonly (readonly number[])[]): number[][] {
  return table.map((row) => [...row]);
}

export const knapsack01Definition: AlgorithmDefinition<
  KnapsackInput,
  KnapsackState,
  KnapsackResult,
  DaaAlgorithmMetadata
> = {
  id: KNAPSACK_METADATA.id,
  metadata: KNAPSACK_METADATA,
  pseudocode: KNAPSACK_PSEUDOCODE,
  run(input) {
    const items = input.items;
    const n = items.length;
    const W = Math.max(0, Math.floor(input.capacity));
    const dp: number[][] = Array.from({ length: n + 1 }, () =>
      Array.from({ length: W + 1 }, () => 0),
    );

    const builder = createTraceBuilder<
      KnapsackInput,
      KnapsackState,
      KnapsackResult
    >(KNAPSACK_METADATA.id, input);

    builder.record({
      kind: "init",
      label: `Initialize (${n + 1} × ${W + 1}) DP table`,
      state: {
        capacity: W,
        items: [...items],
        table: cloneTable(dp),
        currentCell: null,
        dependencyCells: [],
        tracebackCells: [],
        selectedItemIds: [],
        phase: "init",
      },
      explanation: {
        everyday:
          "Start with row 0 and column 0 filled with zeros: with 0 items or 0 weight capacity, best value is always 0.",
        exam: `Allocate dp[0..${n}][0..${W}] initialized to 0 (base cases dp[0][w]=0 and dp[i][0]=0).`,
      },
      pseudocodeLine: 1,
      highlights: ["default"],
    });

    for (let i = 1; i <= n; i += 1) {
      const item = items[i - 1];
      for (let w = 0; w <= W; w += 1) {
        const skip = dp[i - 1][w];
        const deps: KnapsackCell[] = [{ row: i - 1, col: w }];
        let best = skip;
        let everyday = `Item ${item.id} (wt=${item.weight}) is too heavy for capacity ${w}, so copy ${skip} from above.`;
        let exam = `dp[${i}][${w}] = dp[${i - 1}][${w}] = ${skip} (wt=${item.weight} > w=${w}).`;
        let line = 6;

        if (item.weight <= w) {
          const takeDep = { row: i - 1, col: w - item.weight };
          deps.push(takeDep);
          const take = item.value + dp[i - 1][w - item.weight];
          best = Math.max(skip, take);
          const choseTake = take > skip;
          everyday = choseTake
            ? `Taking ${item.id} gives ${item.value} + ${dp[i - 1][w - item.weight]} = ${take}, beating skip (${skip})!`
            : `Skipping ${item.id} (${skip}) is at least as good as taking it (${take}).`;
          exam = `dp[${i}][${w}] = max(skip=${skip}, take=${item.value}+dp[${i - 1}][${w - item.weight}]=${take}) = ${best}.`;
          line = 5;
        }

        dp[i][w] = best;
        builder.record({
          kind: "update",
          label: `dp[${i}][${w}] = ${best}`,
          state: {
            capacity: W,
            items: [...items],
            table: cloneTable(dp),
            currentCell: { row: i, col: w },
            dependencyCells: deps,
            tracebackCells: [],
            selectedItemIds: [],
            phase: "fill",
          },
          explanation: { everyday, exam },
          pseudocodeLine: line,
          highlights: ["current", "frontier"],
        });
      }
    }

    const tracebackCells: KnapsackCell[] = [];
    const selectedIds: string[] = [];
    let remW = W;

    for (let i = n; i >= 1; i -= 1) {
      tracebackCells.push({ row: i, col: remW });
      if (dp[i][remW] !== dp[i - 1][remW]) {
        const chosen = items[i - 1];
        selectedIds.push(chosen.id);
        remW -= chosen.weight;
      }
    }
    tracebackCells.push({ row: 0, col: remW });
    selectedIds.reverse();

    builder.record({
      kind: "complete",
      label: `Optimal value = ${dp[n][W]}`,
      state: {
        capacity: W,
        items: [...items],
        table: cloneTable(dp),
        currentCell: { row: n, col: W },
        dependencyCells: [],
        tracebackCells,
        selectedItemIds: [...selectedIds],
        phase: "complete",
      },
      explanation: {
        everyday:
          selectedIds.length > 0
            ? `Best haul is ${dp[n][W]} by packing ${selectedIds.join(", ")}.`
            : `Best haul is ${dp[n][W]} (no items fit).`,
        exam: `Traceback from dp[${n}][${W}]=${dp[n][W]} yields [${selectedIds.join(", ")}] in O(n).`,
      },
      pseudocodeLine: 8,
      highlights: ["path", "success"],
      isComplete: true,
    });

    return builder.finish({
      maxValue: dp[n][W],
      selectedItemIds: [...selectedIds],
    });
  },
};
