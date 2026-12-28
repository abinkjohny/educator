import type { PracticeQuestion, WorkedExample } from "@/lib/algorithms/daa/types";

export interface MasterTheoremInput {
  readonly a: number;
  readonly b: number;
  readonly d: number;
  readonly k: number;
}

export type MasterCase = "case-1" | "case-2" | "case-3" | "invalid";

export interface MasterTheoremStep {
  readonly title: string;
  readonly everyday: string;
  readonly exam: string;
  readonly tex?: string;
}

export interface MasterTheoremSolution {
  readonly valid: boolean;
  readonly error?: string;
  readonly caseId: MasterCase;
  readonly caseLabel: string;
  readonly recurrenceTex: string;
  readonly criticalExponent: number | null;
  readonly criticalExponentLabel: string;
  readonly resultTex: string;
  readonly resultLabel: string;
  readonly regularityNote?: string;
  readonly limitations: readonly string[];
  readonly steps: readonly MasterTheoremStep[];
}

export const MASTER_THEOREM_WORKED_EXAMPLE: WorkedExample = {
  title: "Solving Merge Sort recurrence",
  inputLabel: "T(n) = 2T(n/2) + n",
  summary:
    "Here a = 2, b = 2, f(n) = Θ(n¹ log⁰ n) so d = 1, k = 0. Critical exponent c* = log₂(2) = 1. Since d == c*, Case 2 applies with k = 0 → Θ(n¹ log^(0+1) n).",
  finalAnswer: "Θ(n log n)",
};

export const MASTER_THEOREM_NON_APPLICABLE = {
  exampleTex: "T(n) = 2T(n/2) + \\frac{n}{\\log n}",
  reason:
    "Here n^(log₂ 2) = n, and f(n) = n / log n is smaller than n — yet NOT polynomially smaller (no constant ε > 0 makes n/log n = O(n^(1-ε))). Use the recursion-tree method or Akra–Bazzi theorem instead.",
  answerTex: "T(n) = \\Theta(n \\log \\log n)",
} as const;

export const MASTER_THEOREM_QUESTIONS: readonly PracticeQuestion[] = [
  {
    id: "daa-mt-gap",
    prompt: "Why does standard Master Theorem NOT apply to T(n) = 2T(n/2) + n / log n?",
    options: [
      {
        label: "Because a = 2 and b = 2 are too small",
        explanation: "a >= 1 and b > 1 are completely valid.",
      },
      {
        label: "Because f(n) is not polynomially smaller than n^(log_b a) = n",
        explanation:
          "Correct: the gap is only a logarithmic factor, violating the polynomial ε > 0 requirement of Case 1.",
      },
      {
        label: "Because log n is undefined for all n",
        explanation: "log n is positive and well-defined for all n >= 2.",
      },
      {
        label: "Because Master Theorem only handles Case 3",
        explanation: "Master Theorem handles Cases 1, 2 (incl. extended log^k), and 3.",
      },
    ],
    correctIndex: 1,
  },
  {
    id: "daa-mt-case2-ext",
    prompt: "What is the solution to T(n) = 2T(n/2) + Θ(n log n)?",
    options: [
      { label: "Θ(n log n)", explanation: "Don't forget to multiply by an extra log n in extended Case 2." },
      {
        label: "Θ(n log² n)",
        explanation:
          "Correct: c* = log₂(2) = 1 matches d = 1 with k = 1, yielding Θ(n¹ log^(1+1) n) = Θ(n log² n).",
      },
      { label: "Θ(n²)", explanation: "f(n) grows far slower than n²." },
      { label: "Master Theorem does not apply", explanation: "Extended Case 2 handles f(n) = Θ(n^(c*) log^k n) for all k >= 0." },
    ],
    correctIndex: 1,
  },
];

const FLOAT_EPS = 1e-9;

function formatPower(exp: number): string {
  if (Math.abs(exp) < FLOAT_EPS) return "1";
  if (Math.abs(exp - 1) < FLOAT_EPS) return "n";
  const rounded = Math.round(exp * 1000) / 1000;
  return `n^{${rounded}}`;
}

function formatLogFactor(k: number): string {
  if (k === 0) return "";
  if (k === 1) return "\\log n";
  return `\\log^{${k}} n`;
}

function formatCombineTex(d: number, k: number): string {
  if (Math.abs(d) < FLOAT_EPS && k === 0) return "\\Theta(1)";
  if (Math.abs(d) < FLOAT_EPS) return `\\Theta(${formatLogFactor(k)})`;
  if (k === 0) return `\\Theta(${formatPower(d)})`;
  return `\\Theta(${formatPower(d)} ${formatLogFactor(k)})`;
}

/**
 * Pure verified solver for T(n) = aT(n/b) + Θ(n^d log^k n) with a >= 1, b > 1,
 * d >= 0, and integer k >= 0.
 */
export function solveMasterTheorem(input: MasterTheoremInput): MasterTheoremSolution {
  const { a, b, d, k } = input;
  const limitations = [
    "Applies only when a >= 1, b > 1, and subproblems have equal size n/b.",
    "Cases 1 and 3 require a polynomial gap n^ε (ε > 0), not merely a logarithmic gap.",
    "Case 3 additionally requires the regularity condition a·f(n/b) <= c·f(n) for some constant c < 1.",
    "For f(n) = n / log n or unequal splits like T(n/3)+T(2n/3), use recursion trees or Akra–Bazzi.",
  ] as const;

  if (!Number.isFinite(a) || a < 1) {
    return {
      valid: false,
      error: "Parameter a (subproblems) must be a finite number >= 1.",
      caseId: "invalid",
      caseLabel: "Not Applicable",
      recurrenceTex: "T(n) = aT(n/b) + f(n)",
      criticalExponent: null,
      criticalExponentLabel: "—",
      resultTex: "\\text{Invalid } a",
      resultLabel: "Invalid a",
      limitations,
      steps: [],
    };
  }

  if (!Number.isFinite(b) || b <= 1) {
    return {
      valid: false,
      error: "Parameter b (size divisor) must be a finite number strictly > 1.",
      caseId: "invalid",
      caseLabel: "Not Applicable",
      recurrenceTex: "T(n) = aT(n/b) + f(n)",
      criticalExponent: null,
      criticalExponentLabel: "—",
      resultTex: "\\text{Invalid } b",
      resultLabel: "Invalid b",
      limitations,
      steps: [],
    };
  }

  if (!Number.isFinite(d) || d < 0) {
    return {
      valid: false,
      error: "Polynomial exponent d must be a finite number >= 0.",
      caseId: "invalid",
      caseLabel: "Not Applicable",
      recurrenceTex: "T(n) = aT(n/b) + f(n)",
      criticalExponent: null,
      criticalExponentLabel: "—",
      resultTex: "\\text{Invalid } d",
      resultLabel: "Invalid d",
      limitations,
      steps: [],
    };
  }

  if (!Number.isInteger(k) || k < 0) {
    return {
      valid: false,
      error: "Log exponent k must be a non-negative whole number (k >= 0).",
      caseId: "invalid",
      caseLabel: "Not Applicable",
      recurrenceTex: "T(n) = aT(n/b) + f(n)",
      criticalExponent: null,
      criticalExponentLabel: "—",
      resultTex: "\\text{Invalid } k",
      resultLabel: "Invalid k",
      limitations,
      steps: [],
    };
  }

  const rawCrit = Math.log(a) / Math.log(b);
  const nearInt = Math.round(rawCrit);
  const crit = Math.abs(rawCrit - nearInt) < FLOAT_EPS ? nearInt : rawCrit;
  const critRounded = Math.round(crit * 1000) / 1000;
  const aPart = a === 1 ? "" : String(a);
  const fTex = formatCombineTex(d, k);
  const recurrenceTex = `T(n) = ${aPart}T(n/${b}) + ${fTex}`;
  const diff = d - crit;

  const baseSteps: MasterTheoremStep[] = [
    {
      title: "1. Identify parameters",
      everyday: `Each call splits work into ${a} smaller piece(s), each shrunk by a factor of ${b}, plus combine work ${fTex.replace(/\\Theta|\\log|\\/g, "")}.`,
      exam: `a = ${a} (>= 1), b = ${b} (> 1), d = ${d}, k = ${k}.`,
      tex: recurrenceTex,
    },
    {
      title: "2. Compute critical exponent c*",
      everyday: `This measures how fast the number of tiny leaf tasks grows as n increases.`,
      exam: `c* = log_${b}(${a}) ≈ ${critRounded}, giving leaf-work term ${formatPower(crit)}.`,
      tex: `c^* = \\log_{${b}}(${a}) ${crit === critRounded ? "=" : "\\approx"} ${critRounded} \\implies n^{c^*} = ${formatPower(crit)}`,
    },
  ];

  if (Math.abs(diff) < FLOAT_EPS) {
    const newK = k + 1;
    const resultTex =
      Math.abs(crit) < FLOAT_EPS
        ? `\\Theta(${formatLogFactor(newK)})`
        : `\\Theta(${formatPower(crit)} ${formatLogFactor(newK)})`;
    return {
      valid: true,
      caseId: "case-2",
      caseLabel: k > 0 ? "Case 2 (Extended)" : "Case 2 (Balanced)",
      recurrenceTex,
      criticalExponent: crit,
      criticalExponentLabel: String(critRounded),
      resultTex,
      resultLabel: `Case 2 → ${resultTex.replace(/\\Theta|\\log/g, (m) => (m === "\\Theta" ? "Θ" : "log"))}`,
      limitations,
      steps: [
        ...baseSteps,
        {
          title: "3. Compare f(n) with n^(c*) → Case 2",
          everyday:
            "Every recursion level costs roughly the same amount of work, so total work is one level's cost times the number of levels (log n).",
          exam: `d (${d}) == c* (${critRounded}) with k = ${k} => multiply by an extra log n factor (log^${newK} n).`,
          tex: `f(n) = \\Theta(${formatPower(crit)} ${formatLogFactor(k)}) \\implies T(n) = ${resultTex}`,
        },
      ],
    };
  }

  if (diff < 0) {
    const eps = Math.round((crit - d) * 1000) / 1000;
    const resultTex = `\\Theta(${formatPower(crit)})`;
    return {
      valid: true,
      caseId: "case-1",
      caseLabel: "Case 1 (Leaf-heavy)",
      recurrenceTex,
      criticalExponent: crit,
      criticalExponentLabel: String(critRounded),
      resultTex,
      resultLabel: `Case 1 → Θ(${formatPower(crit)})`,
      limitations,
      steps: [
        ...baseSteps,
        {
          title: "3. Compare f(n) with n^(c*) → Case 1",
          everyday:
            "Most work happens down at the bottom leaves of the recursion tree, so the leaf count dominates total runtime.",
          exam: `d (${d}) < c* (${critRounded}) by polynomial gap ε ≈ ${eps} > 0, so f(n) = O(n^(c* - ε)).`,
          tex: `T(n) = ${resultTex}`,
        },
      ],
    };
  }

  // Case 3: d > crit — check regularity ratio a / b^d < 1
  const ratio = a / Math.pow(b, d);
  const ratioRounded = Math.round(ratio * 1000) / 1000;
  const resultTex = fTex;
  const regularityNote =
    ratio < 1
      ? `Regularity check holds: a / b^d = ${a} / ${b}^${d} ≈ ${ratioRounded} < 1 (for sufficiently large n, the log^${k} n factor stays dominated).`
      : `Warning: a / b^d = ${ratioRounded} >= 1; verify regularity manually.`;

  return {
    valid: true,
    caseId: "case-3",
    caseLabel: "Case 3 (Root-heavy)",
    recurrenceTex,
    criticalExponent: crit,
    criticalExponentLabel: String(critRounded),
    resultTex,
    resultLabel: `Case 3 → ${resultTex.replace(/\\Theta|\\log/g, (m) => (m === "\\Theta" ? "Θ" : "log"))}`,
    regularityNote,
    limitations,
    steps: [
      ...baseSteps,
      {
        title: "3. Compare f(n) with n^(c*) → Case 3",
        everyday:
          "Most work happens right at the top call (the root) before recursing, so f(n) dominates everything underneath.",
        exam: `d (${d}) > c* (${critRounded}) with polynomial gap, and regularity condition holds (${regularityNote}).`,
        tex: `T(n) = ${resultTex}`,
      },
    ],
  };
}
