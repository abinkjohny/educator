import type { PracticeQuestion, WorkedExample } from "@/lib/algorithms/daa/types";

export type ComplexityId =
  | "constant"
  | "log"
  | "linear"
  | "nlogn"
  | "quadratic"
  | "cubic"
  | "exponential"
  | "factorial";

export interface ComplexityClass {
  readonly id: ComplexityId;
  readonly label: string;
  readonly tex: string;
  readonly rank: number;
  readonly everydayName: string;
  readonly everydayExample: string;
  readonly examExample: string;
  readonly colorTokenKey:
    | "path"
    | "success"
    | "start"
    | "frontier"
    | "current"
    | "warning"
    | "conflict"
    | "failure";
  readonly strokeDasharray?: string;
}

export interface AsymptoticNotationCard {
  readonly id: "big-o" | "big-omega" | "big-theta";
  readonly name: string;
  readonly symbolTex: string;
  readonly formalTex: string;
  readonly everyday: string;
  readonly exam: string;
}

export const ASYMPTOTIC_NOTATIONS: readonly AsymptoticNotationCard[] = [
  {
    id: "big-o",
    name: "Big O (Upper Bound)",
    symbolTex: "O(g(n))",
    formalTex: "f(n) \\le c \\cdot g(n) \\quad \\forall\\, n \\ge n_0,\\; c > 0",
    everyday:
      "A ceiling promise: the algorithm grows no faster than this curve for large inputs.",
    exam:
      "Asymptotic upper bound. Expresses worst-case guarantees (though Big O can also bound best or average cases).",
  },
  {
    id: "big-omega",
    name: "Big Omega (Lower Bound)",
    symbolTex: "\\Omega(g(n))",
    formalTex: "f(n) \\ge c \\cdot g(n) \\quad \\forall\\, n \\ge n_0,\\; c > 0",
    everyday:
      "A floor promise: even in the best scenario, work grows at least this fast.",
    exam:
      "Asymptotic lower bound. Used for problem lower bounds (e.g., comparison sorting is Ω(n log n)).",
  },
  {
    id: "big-theta",
    name: "Big Theta (Tight Bound)",
    symbolTex: "\\Theta(g(n))",
    formalTex: "c_1 g(n) \\le f(n) \\le c_2 g(n) \\quad \\forall\\, n \\ge n_0",
    everyday:
      "Sandwiched tight: the growth rate matches this shape from both above and below.",
    exam:
      "Holds iff f(n) = O(g(n)) and f(n) = Ω(g(n)). Merge Sort is Θ(n log n) in every case.",
  },
] as const;

export const COMPLEXITY_CLASSES: readonly ComplexityClass[] = [
  {
    id: "constant",
    label: "O(1)",
    tex: "O(1)",
    rank: 1,
    everydayName: "Constant",
    everydayExample: "Grabbing the 1st book from a numbered shelf.",
    examExample: "Array index lookup, stack push/pop.",
    colorTokenKey: "success",
  },
  {
    id: "log",
    label: "O(log n)",
    tex: "O(\\log n)",
    rank: 2,
    everydayName: "Logarithmic",
    everydayExample: "Opening a paper dictionary in half each turn.",
    examExample: "Binary Search, balanced BST lookup.",
    colorTokenKey: "path",
    strokeDasharray: "6 3",
  },
  {
    id: "linear",
    label: "O(n)",
    tex: "O(n)",
    rank: 3,
    everydayName: "Linear",
    everydayExample: "Checking every name on an attendance sheet once.",
    examExample: "Linear scan, counting array sum.",
    colorTokenKey: "start",
    strokeDasharray: "2 3",
  },
  {
    id: "nlogn",
    label: "O(n log n)",
    tex: "O(n \\log n)",
    rank: 4,
    everydayName: "Linearithmic",
    everydayExample: "Organizing exam scripts by merging sorted piles.",
    examExample: "Merge Sort, Heapsort, optimal comparison sorting.",
    colorTokenKey: "frontier",
    strokeDasharray: "8 3 2 3",
  },
  {
    id: "quadratic",
    label: "O(n²)",
    tex: "O(n^2)",
    rank: 5,
    everydayName: "Quadratic",
    everydayExample: "Every student shaking hands with every other student.",
    examExample: "Bubble Sort, Insertion Sort (worst), nested pairs loop.",
    colorTokenKey: "current",
    strokeDasharray: "4 4",
  },
  {
    id: "cubic",
    label: "O(n³)",
    tex: "O(n^3)",
    rank: 6,
    everydayName: "Cubic",
    everydayExample: "Checking every trio of friends across a group.",
    examExample: "Naive matrix multiplication, Floyd–Warshall.",
    colorTokenKey: "warning",
    strokeDasharray: "10 4",
  },
  {
    id: "exponential",
    label: "O(2ⁿ)",
    tex: "O(2^n)",
    rank: 7,
    everydayName: "Exponential",
    everydayExample: "Trying every yes/no subset of toppings.",
    examExample: "Naive recursive Fibonacci, brute-force subset sum.",
    colorTokenKey: "conflict",
    strokeDasharray: "3 2",
  },
  {
    id: "factorial",
    label: "O(n!)",
    tex: "O(n!)",
    rank: 8,
    everydayName: "Factorial",
    everydayExample: "Testing every possible seating order at a dinner table.",
    examExample: "Brute-force Traveling Salesman Problem permutations.",
    colorTokenKey: "failure",
    strokeDasharray: "1 3",
  },
] as const;

export const COMPLEXITY_CASE_COMPARISON = [
  {
    caseName: "Best Case",
    everyday: "The luckiest valid input (e.g., item is right at the start).",
    exam: "Minimum resource usage across all inputs of size n. Often bounded with Ω or exact Θ.",
  },
  {
    caseName: "Average Case",
    everyday: "Typical work averaged over likely real-world inputs.",
    exam: "Expected runtime under an explicitly stated input probability distribution.",
  },
  {
    caseName: "Worst Case",
    everyday: "The toughest valid input — your safety guarantee.",
    exam: "Maximum resource usage over all inputs of size n; never assume Big O alone means worst case unless stated.",
  },
] as const;

export const COMPLEXITY_WORKED_EXAMPLE: WorkedExample = {
  title: "Proving 3n² + 5n + 2 = O(n²)",
  inputLabel: "f(n) = 3n² + 5n + 2, g(n) = n²",
  summary:
    "For all n >= 1: 5n <= 5n² and 2 <= 2n², so 3n² + 5n + 2 <= 3n² + 5n² + 2n² = 10n². Thus witnesses c = 10 and n₀ = 1 satisfy f(n) <= c·g(n).",
  finalAnswer: "c = 10, n₀ = 1 ⇒ f(n) = O(n²)",
};

export const COMPLEXITY_QUESTIONS: readonly PracticeQuestion[] = [
  {
    id: "daa-cx-theta",
    prompt: "When does f(n) = Θ(g(n)) hold?",
    options: [
      {
        label: "Whenever f(n) = O(g(n))",
        explanation:
          "Big O gives only an upper bound; n is O(n²) but not Θ(n²).",
      },
      {
        label: "When both f(n) = O(g(n)) and f(n) = Ω(g(n))",
        explanation:
          "Correct: Big Theta requires matching asymptotic upper and lower bounds.",
      },
      {
        label: "Only for worst-case analysis",
        explanation:
          "Big O, Ω, and Θ describe functions — any of best, average, or worst case can use Θ.",
      },
      {
        label: "Only when constant factor c = 1",
        explanation: "Positive constants c₁ and c₂ may take any values > 0.",
      },
    ],
    correctIndex: 1,
  },
  {
    id: "daa-cx-growth",
    prompt: "At n = 50, which complexity grows dramatically faster than the others?",
    options: [
      {
        label: "O(n log n)",
        explanation: "50 · log₂(50) ≈ 282 operations — instantaneous.",
      },
      {
        label: "O(n³)",
        explanation: "50³ = 125,000 operations — still under a millisecond.",
      },
      {
        label: "O(2ⁿ)",
        explanation: "2⁵⁰ ≈ 1.13 × 10¹⁵ operations — days at 10⁹ ops/sec.",
      },
      {
        label: "O(n!)",
        explanation:
          "Correct: 50! ≈ 3.04 × 10⁶⁴ operations — vastly exceeds the age of the universe.",
      },
    ],
    correctIndex: 3,
  },
];

/** Exact safe base-10 log estimate for formatting huge 2^n and n! without Infinity. */
function log10Factorial(n: number): number {
  if (n <= 1) {
    return 0;
  }
  if (n <= 170) {
    let acc = 0;
    for (let i = 2; i <= n; i += 1) {
      acc += Math.log10(i);
    }
    return acc;
  }
  return n * Math.log10(n / Math.E) + 0.5 * Math.log10(2 * Math.PI * n);
}

/**
 * Computes log10(ops) for any complexity class at input size n >= 1.
 * Never overflows to Infinity for n up to 10,000.
 */
export function evaluateComplexityLog10(id: ComplexityId, n: number): number {
  const safeN = Math.max(1, Math.floor(n));
  switch (id) {
    case "constant":
      return 0;
    case "log":
      return safeN === 1 ? 0 : Math.log10(Math.log2(safeN));
    case "linear":
      return Math.log10(safeN);
    case "nlogn":
      return safeN === 1 ? 0 : Math.log10(safeN * Math.log2(safeN));
    case "quadratic":
      return 2 * Math.log10(safeN);
    case "cubic":
      return 3 * Math.log10(safeN);
    case "exponential":
      return safeN * Math.log10(2);
    case "factorial":
      return log10Factorial(safeN);
  }
}

export interface ComplexityEvaluation {
  readonly id: ComplexityId;
  readonly log10Ops: number;
  readonly opsLabel: string;
  readonly humanTimeLabel: string;
  readonly tractable: boolean;
}

const DEFAULT_OPS_PER_SECOND = 1_000_000_000; // 10^9 ops/sec

export function formatFromLog10(log10Value: number): string {
  if (!Number.isFinite(log10Value)) {
    return "> 10^308";
  }
  if (log10Value < 0) {
    const val = Math.pow(10, log10Value);
    return val < 0.01 ? "< 0.01" : val.toFixed(2);
  }
  if (log10Value < 9) {
    const rounded = Math.round(Math.pow(10, log10Value));
    return rounded.toLocaleString("en-US");
  }
  const exponent = Math.floor(log10Value);
  const mantissa = Math.pow(10, log10Value - exponent);
  return `${mantissa.toFixed(2)} × 10^${exponent}`;
}

export function formatHumanDurationFromLog10Seconds(log10Sec: number): string {
  if (log10Sec < -6) return "< 1 µs";
  if (log10Sec < -3) return `${Math.pow(10, log10Sec + 6).toFixed(1)} µs`;
  if (log10Sec < 0) return `${Math.pow(10, log10Sec + 3).toFixed(1)} ms`;

  const sec = log10Sec < 12 ? Math.pow(10, log10Sec) : Number.POSITIVE_INFINITY;
  if (sec < 60) return `${sec.toFixed(1)} s`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} min`;
  if (sec < 86_400) return `${(sec / 3600).toFixed(1)} hr`;
  if (sec < 31_557_600) return `${(sec / 86_400).toFixed(1)} days`;

  const log10Years = log10Sec - Math.log10(31_557_600);
  if (log10Years < 6) return `${Math.pow(10, log10Years).toFixed(1)} yr`;
  if (log10Years < 9) return `${Math.pow(10, log10Years - 6).toFixed(1)}M yr`;
  if (log10Years < 10.14) return `${Math.pow(10, log10Years - 9).toFixed(1)}B yr`;
  return `> universe age (10^${Math.floor(log10Years)} yr)`;
}

export function evaluateAllComplexities(
  n: number,
  opsPerSecond: number = DEFAULT_OPS_PER_SECOND,
): ComplexityEvaluation[] {
  const log10Rate = Math.log10(Math.max(1, opsPerSecond));
  return COMPLEXITY_CLASSES.map((cls) => {
    const log10Ops = evaluateComplexityLog10(cls.id, n);
    const log10Sec = log10Ops - log10Rate;
    return {
      id: cls.id,
      log10Ops,
      opsLabel: cls.id === "log" && n === 1 ? "0–1" : formatFromLog10(log10Ops),
      humanTimeLabel: formatHumanDurationFromLog10Seconds(log10Sec),
      tractable: log10Sec <= 0,
    };
  });
}
