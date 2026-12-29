import {
  activitySelectionDefinition,
  knapsack01Definition,
  nQueensDefinition,
} from "@/lib/algorithms/daa";
import { DSA_ALGORITHMS } from "@/lib/algorithms/dsa";
import { ADVERSARIAL_ALGORITHMS } from "@/lib/algorithms/smps/advanced/adversarial";
import { CSP_ALGORITHMS } from "@/lib/algorithms/smps/advanced/csp";
import {
  aoStarDefinition,
  goalStackPlanningDefinition,
} from "@/lib/algorithms/smps/advanced/planning";
import { LOCAL_SEARCH_ALGORITHMS } from "@/lib/algorithms/smps/optimization/local-search";
import { TSP_SOLVERS } from "@/lib/algorithms/smps/optimization/tsp";
import { PATH_SEARCH_ALGORITHMS } from "@/lib/algorithms/smps/path-search";
import type {
  PrepTrack,
  QuizCategory,
  UnifiedQuizQuestion,
} from "@/lib/prep/types";

function collectFromMeta(
  track: PrepTrack,
  source: string,
  category: QuizCategory,
  questions: readonly { id: string; prompt: string; options: readonly { label: string; explanation: string }[]; correctIndex: number }[],
): UnifiedQuizQuestion[] {
  return questions.map((q) => ({
    ...q,
    track,
    category,
    source,
  }));
}

const EXTRA_DRILLS: readonly UnifiedQuizQuestion[] = [
  {
    id: "drill-complexity-1",
    track: "daa",
    category: "complexity",
    source: "Master Theorem",
    prompt: "Solve T(n) = 2T(n/2) + Θ(n) using the Master Theorem.",
    correctIndex: 1,
    options: [
      { label: "Θ(n)", explanation: "Incorrect. Both levels balance, so work multiplies by tree height log n." },
      { label: "Θ(n log n)", explanation: "Correct. log_2(2) = 1 matches d = 1 (Case 2, k = 0) -> Θ(n log n)." },
      { label: "Θ(n^2)", explanation: "Incorrect. Total work across log n levels of Θ(n) is n log n, not n^2." },
    ],
  },
  {
    id: "drill-tracing-1",
    track: "dsa",
    category: "tracing",
    source: "Binary Search",
    prompt: "Tracing Binary Search for target 31 in [4, 9, 15, 22, 31, 47, 58]: what is the first `mid` index?",
    correctIndex: 0,
    options: [
      { label: "mid = 3 (value 22), so search moves right to lo = 4.", explanation: "Correct. floor((0 + 6) / 2) = 3; 22 < 31 discards indices 0..3." },
      { label: "mid = 4 (value 31) immediately.", explanation: "Incorrect. Index 3 sits in the exact middle of 0..6." },
      { label: "mid = 2 (value 15).", explanation: "Incorrect. floor((0 + 6) / 2) = 3, not 2." },
    ],
  },
  {
    id: "drill-interview-1",
    track: "smps",
    category: "interview",
    source: "A* vs Dijkstra",
    prompt: "In an interview, what does A* reduce to when the heuristic h(n) = 0 everywhere?",
    correctIndex: 2,
    options: [
      { label: "Depth-First Search (DFS)", explanation: "Incorrect. Priority queue still expands minimum cumulative cost g(n)." },
      { label: "Greedy Best-First Search", explanation: "Incorrect. Greedy Best-First sets f = h, ignoring g." },
      { label: "Dijkstra / Uniform-Cost Search (f = g).", explanation: "Correct. When h(n) = 0, f(n) = g(n) + 0 = g(n), expanding strictly by cheapest known path cost." },
    ],
  },
  {
    id: "drill-shell-1",
    track: "shell",
    category: "exam",
    source: "Safe Linux Terminal",
    prompt: "Which command counts how many lines in `logs/study.log` contain `INFO` and saves that number into `report.txt`?",
    correctIndex: 1,
    options: [
      { label: "wc -l INFO logs/study.log > report.txt", explanation: "Incorrect. `wc -l` does not filter lines by pattern." },
      { label: "grep INFO logs/study.log | wc -l > report.txt", explanation: "Correct. Pipes matching lines from `grep` into `wc -l` and redirects final stdout to `report.txt`." },
      { label: "grep INFO logs/study.log >> report.txt | wc -l", explanation: "Incorrect. Output redirection belongs at the end of the pipeline." },
    ],
  },
  {
    id: "drill-conceptual-1",
    track: "smps",
    category: "conceptual",
    source: "Local Search",
    prompt: "Why does steepest-ascent Hill Climbing stall on the 2D Diagonal Ridge preset?",
    correctIndex: 0,
    options: [
      { label: "Every axis-aligned N/E/S/W neighbor steps down off the ridge, even though diagonal moves climb higher.", explanation: "Correct. Steepest-ascent halts whenever immediate neighbors are strictly lower than current." },
      { label: "It runs out of tabu tenure.", explanation: "Incorrect. Plain Hill Climbing has no tabu list." },
      { label: "It runs out of memory storing OPEN.", explanation: "Incorrect. Hill Climbing uses O(1) memory." },
    ],
  },
];

export const UNIFIED_QUIZ_QUESTIONS: readonly UnifiedQuizQuestion[] = [
  ...EXTRA_DRILLS,
  ...DSA_ALGORITHMS.flatMap((e) =>
    collectFromMeta("dsa", e.definition.metadata.name, "mcq", e.definition.metadata.practiceQuestions),
  ),
  ...collectFromMeta(
    "daa",
    activitySelectionDefinition.metadata.name,
    "exam",
    activitySelectionDefinition.metadata.practiceQuestions,
  ),
  ...collectFromMeta(
    "daa",
    knapsack01Definition.metadata.name,
    "exam",
    knapsack01Definition.metadata.practiceQuestions,
  ),
  ...collectFromMeta(
    "daa",
    nQueensDefinition.metadata.name,
    "conceptual",
    nQueensDefinition.metadata.practiceQuestions,
  ),
  ...PATH_SEARCH_ALGORITHMS.flatMap((a) =>
    collectFromMeta("smps", a.metadata.name, "mcq", a.metadata.practiceQuestions),
  ),
  ...TSP_SOLVERS.flatMap((a) =>
    collectFromMeta("smps", a.metadata.name, "interview", a.metadata.practiceQuestions),
  ),
  ...LOCAL_SEARCH_ALGORITHMS.flatMap((a) =>
    collectFromMeta("smps", a.metadata.name, "conceptual", a.metadata.practiceQuestions),
  ),
  ...ADVERSARIAL_ALGORITHMS.flatMap((a) =>
    collectFromMeta("smps", a.metadata.name, "exam", a.metadata.practiceQuestions),
  ),
  ...collectFromMeta(
    "smps",
    aoStarDefinition.metadata.name,
    "exam",
    aoStarDefinition.metadata.practiceQuestions,
  ),
  ...collectFromMeta(
    "smps",
    goalStackPlanningDefinition.metadata.name,
    "exam",
    goalStackPlanningDefinition.metadata.practiceQuestions,
  ),
  ...CSP_ALGORITHMS.flatMap((a) =>
    collectFromMeta("smps", a.metadata.name, "interview", a.metadata.practiceQuestions),
  ),
];

export function scoreQuizAttempt(
  questions: readonly UnifiedQuizQuestion[],
  answers: Readonly<Record<string, number>>,
): { answered: number; correct: number; total: number; accuracyPct: number } {
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const pick = answers[q.id];
    if (pick !== undefined) {
      answered += 1;
      if (pick === q.correctIndex) correct += 1;
    }
  }
  const accuracyPct = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  return { answered, correct, total: questions.length, accuracyPct };
}
