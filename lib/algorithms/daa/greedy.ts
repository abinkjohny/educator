import type {
  ActivitySelectionInput,
  ActivitySelectionResult,
  ActivitySelectionState,
  ActivityStatus,
  DaaAlgorithmMetadata,
} from "@/lib/algorithms/daa/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export const ACTIVITY_SELECTION_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "sort activities by finish time ascending" },
  { lineNumber: 2, text: "selected = []; last_finish = -inf" },
  { lineNumber: 3, text: "for activity in activities:" },
  { lineNumber: 4, text: "if activity.start >= last_finish:", indent: 1 },
  { lineNumber: 5, text: "selected.append(activity)", indent: 2 },
  { lineNumber: 6, text: "last_finish = activity.finish", indent: 2 },
  { lineNumber: 7, text: "else: skip (overlaps)", indent: 1 },
  { lineNumber: 8, text: "return selected" },
] as const;

export const GREEDY_COUNTEREXAMPLE = {
  title: "When Greedy Fails: Non-Canonical Coin Change",
  problem: "Make target 6 using coins [1, 3, 4] with the fewest coins.",
  greedyChoice: "Greedy picks 4, then 1, then 1 → 3 coins (suboptimal!).",
  optimalChoice: "Optimal picks 3 + 3 → 2 coins (requires DP or search).",
  takeaway:
    "Always verify the greedy-choice property and exchange argument before trusting a locally optimal rule.",
} as const;

export const ACTIVITY_SELECTION_METADATA: DaaAlgorithmMetadata = {
  id: "activity-selection",
  slug: "greedy",
  name: "Greedy: Activity Selection",
  track: "daa",
  category: "paradigm",
  dataStructure: "Sorted array of (start, finish) intervals",
  everyday: {
    summary:
      "Always book the meeting that finishes earliest so you free up the room as soon as possible for the next meetings.",
    analogy:
      "If you want to attend the most movie screenings in one day, pick the movie whose end credits roll earliest — that leaves maximum daylight for everything else.",
  },
  exam: {
    formalDefinition:
      "Greedy optimization algorithm that sorts intervals by non-decreasing finish time and iteratively accepts each interval compatible with the last selected finish time (start >= last_finish). Optimal by an exchange argument proving an earliest-finish activity belongs to some maximum-cardinality compatible subset.",
    properties: [
      "Greedy-choice property holds when ordered by earliest finish time",
      "Optimal substructure after discarding incompatible intervals",
      "Time: O(n log n) due to sorting (O(n) if already sorted)",
      "Space: O(n) for selected output (or O(1) extra ignoring sort)",
    ],
    commonMistakes: [
      "Sorting by earliest start time (fails on a long activity starting at 0)",
      "Sorting by shortest duration (fails when a short activity bridges two valid ones)",
      "Using strict > instead of >= when back-to-back activities [0,2] and [2,4] are allowed",
    ],
    applications: [
      "Single-room conference & CPU interval scheduling",
      "Greedy foundation for Huffman coding, Kruskal, and Prim MST",
    ],
  },
  complexity: {
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(n)",
    assumptions:
      "Unsorted input array of n intervals. If pre-sorted by finish time, the selection scan itself takes Θ(n).",
  },
  completeness: {
    value: true,
    assumptions: "Finite list of valid intervals with finish > start.",
  },
  optimality: {
    value: true,
    assumptions:
      "Maximizes count of non-overlapping intervals (unweighted). Weighted Interval Scheduling requires Dynamic Programming instead.",
  },
  pseudocode: ACTIVITY_SELECTION_PSEUDOCODE,
  pythonTemplate: `def activity_selection(activities: list[tuple[str, int, int]]) -> list[str]:
    ordered = sorted(activities, key=lambda item: (item[2], item[1]))
    selected: list[str] = []
    last_finish = float("-inf")
    for act_id, start, finish in ordered:
        if start >= last_finish:
            selected.append(act_id)
            last_finish = finish
    return selected`,
  workedExample: {
    title: "Scheduling maximum non-overlapping sessions",
    inputLabel: "[(1,4), (3,5), (0,6), (5,7), (8,11)]",
    summary:
      "Already sorted by finish time: pick (1,4) [last=4]. Skip (3,5) and (0,6) since start < 4. Pick (5,7) [last=7]. Pick (8,11) [last=11].",
    finalAnswer: "3 activities: (1,4), (5,7), (8,11)",
  },
  practiceQuestions: [
    {
      id: "daa-greedy-order",
      prompt:
        "Which sorting key guarantees an optimal maximum-count Activity Selection schedule?",
      options: [
        {
          label: "Earliest start time",
          explanation: "A single activity [0, 100] would block every shorter activity after it.",
        },
        {
          label: "Earliest finish time",
          explanation:
            "Correct: finishing earliest leaves the maximum remaining time window for future activities (exchange argument).",
        },
        {
          label: "Shortest duration",
          explanation:
            "A short activity bridging the seam of two valid activities leaves only 1 instead of 2.",
        },
        {
          label: "Latest finish time",
          explanation: "Picking the latest finish first leaves minimal remaining time.",
        },
      ],
      correctIndex: 1,
    },
    {
      id: "daa-greedy-weighted",
      prompt:
        "If every activity also carries a different dollar profit and you want maximum profit, does earliest-finish Greedy still work?",
      options: [
        {
          label: "Yes, greedy always maximizes profit too",
          explanation: "An activity finishing early might pay $1 while an overlapping one pays $1000.",
        },
        {
          label: "No — Weighted Interval Scheduling requires Dynamic Programming",
          explanation:
            "Correct: weights break the greedy-choice property, so DP + binary search is required.",
        },
        {
          label: "Yes, just sort by start time instead",
          explanation: "Sorting by start time also fails with arbitrary weights.",
        },
        {
          label: "Only if there are fewer than 10 activities",
          explanation: "Even 2 overlapping weighted activities break earliest-finish greedy.",
        },
      ],
      correctIndex: 1,
    },
  ],
};

export const activitySelectionDefinition: AlgorithmDefinition<
  ActivitySelectionInput,
  ActivitySelectionState,
  ActivitySelectionResult,
  DaaAlgorithmMetadata
> = {
  id: ACTIVITY_SELECTION_METADATA.id,
  metadata: ACTIVITY_SELECTION_METADATA,
  pseudocode: ACTIVITY_SELECTION_PSEUDOCODE,
  run(input) {
    const ordered = [...input.activities].sort(
      (a, b) => a.finish - b.finish || a.start - b.start,
    );
    const statuses: ActivityStatus[] = ordered.map(() => "pending");
    const selectedIds: string[] = [];
    const builder = createTraceBuilder<
      ActivitySelectionInput,
      ActivitySelectionState,
      ActivitySelectionResult
    >(ACTIVITY_SELECTION_METADATA.id, input);

    if (ordered.length === 0) {
      builder.record({
        kind: "complete",
        label: "No activities",
        state: {
          activities: [],
          statuses: [],
          currentIndex: null,
          lastFinish: null,
          selectedIds: [],
        },
        explanation: {
          everyday: "There are no meetings to schedule, so 0 are chosen.",
          exam: "Empty input returns [] trivially in O(1).",
        },
        pseudocodeLine: 8,
        highlights: ["success"],
        isComplete: true,
      });
      return builder.finish({ selectedIds: [], count: 0 });
    }

    builder.record({
      kind: "init",
      label: "Sort by earliest finish time",
      state: {
        activities: [...ordered],
        statuses: [...statuses],
        currentIndex: null,
        lastFinish: null,
        selectedIds: [],
      },
      explanation: {
        everyday:
          "Line up all activities by when they finish so we always look at the earliest-ending option first.",
        exam: `Sorted ${ordered.length} intervals by non-decreasing finish time in O(n log n).`,
      },
      pseudocodeLine: 1,
      highlights: ["frontier"],
    });

    let lastFinish: number | null = null;

    for (let i = 0; i < ordered.length; i += 1) {
      const act = ordered[i];
      statuses[i] = "active";

      builder.record({
        kind: "compare",
        label: `Inspect ${act.id} [${act.start}..${act.finish}]`,
        state: {
          activities: [...ordered],
          statuses: [...statuses],
          currentIndex: i,
          lastFinish,
          selectedIds: [...selectedIds],
        },
        explanation: {
          everyday:
            lastFinish === null
              ? `${act.id} finishes earliest at ${act.finish}, so check it first.`
              : `Can ${act.id} (starts at ${act.start}) fit after our last finish at ${lastFinish}?`,
          exam: `Evaluate start(${act.id})=${act.start} >= last_finish (${lastFinish ?? "-inf"}).`,
        },
        pseudocodeLine: 4,
        highlights: ["current"],
      });

      if (lastFinish === null || act.start >= lastFinish) {
        statuses[i] = "selected";
        selectedIds.push(act.id);
        lastFinish = act.finish;

        builder.record({
          kind: "assign",
          label: `Select ${act.id} (last_finish = ${lastFinish})`,
          state: {
            activities: [...ordered],
            statuses: [...statuses],
            currentIndex: i,
            lastFinish,
            selectedIds: [...selectedIds],
          },
          explanation: {
            everyday: `Yes! Book ${act.id}. The room frees up at time ${lastFinish}.`,
            exam: `Greedy accept ${act.id}: compatible with prior choices; update last_finish = ${lastFinish}.`,
          },
          pseudocodeLine: 5,
          highlights: ["path"],
        });
      } else {
        statuses[i] = "rejected";

        builder.record({
          kind: "prune",
          label: `Skip ${act.id} (overlaps < ${lastFinish})`,
          state: {
            activities: [...ordered],
            statuses: [...statuses],
            currentIndex: i,
            lastFinish,
            selectedIds: [...selectedIds],
          },
          explanation: {
            everyday: `Skip ${act.id} — it starts at ${act.start}, before our booked meeting finishes at ${lastFinish}.`,
            exam: `Conflict: ${act.start} < ${lastFinish}; discard ${act.id}.`,
          },
          pseudocodeLine: 7,
          highlights: ["conflict"],
        });
      }
    }

    builder.record({
      kind: "complete",
      label: `Selected ${selectedIds.length} activities`,
      state: {
        activities: [...ordered],
        statuses: [...statuses],
        currentIndex: null,
        lastFinish,
        selectedIds: [...selectedIds],
      },
      explanation: {
        everyday: `Done! We fit ${selectedIds.length} non-overlapping activities (${selectedIds.join(", ")}).`,
        exam: `Optimal cardinality = ${selectedIds.length} (${selectedIds.join(", ")}).`,
      },
      pseudocodeLine: 8,
      highlights: ["path", "success"],
      isComplete: true,
    });

    return builder.finish({
      selectedIds: [...selectedIds],
      count: selectedIds.length,
    });
  },
};
