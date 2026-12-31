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
  readonly regularityNote?: string;
  /** Set if d is so close to c* that the learner may have meant c* itself. */
  readonly boundaryNote?: string;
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
const BOUNDARY_GAP = 1e-3;

const same = (x: number, y: number) => Math.abs(x - y) < FLOAT_EPS;

/**
 * Rounds to 3 decimals, or to as many as it takes to tell the value from a
 * whole number and from `other`. So the text never says "1.585 > 1.585".
 */
function roundVisibly(value: number, other = NaN): number {
  for (let digits = 3; digits <= 10; digits += 1) {
    const rounded = Number(value.toFixed(digits));
    if (same(rounded, value) || !(Number.isInteger(rounded) || rounded === other)) return rounded;
  }
  return Number(value.toPrecision(3));
}

/** "= 2" or "≈ 1.585" */
function equalsText(value: number, other?: number): string {
  const rounded = roundVisibly(value, other);
  return `${same(rounded, value) ? "=" : "≈"} ${rounded}`;
}

// TeX, for formulas

function texPower(exp: number): string {
  if (exp === 0) return "1";
  return exp === 1 ? "n" : `n^{${exp}}`;
}

function texLog(k: number): string {
  if (k === 0) return "";
  return k === 1 ? "\\log n" : `\\log^{${k}} n`;
}

function texTheta(exp: number, k: number): string {
  const factors = [exp === 0 && k > 0 ? "" : texPower(exp), texLog(k)].filter(Boolean);
  return `\\Theta(${factors.join(" ")})`;
}

/** On two lines, because one line is cut off on small phones. */
function texImplies(premise: string, conclusion: string): string {
  return `\\begin{gathered} ${premise} \\\\ \\implies ${conclusion} \\end{gathered}`;
}

// Plain text, for narration. It is built from the values, never from TeX.

const raised = (value: number) =>
  String(value).replace(/\d/g, (digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)]);
const lowered = (value: number) =>
  String(value).replace(/\d/g, (digit) => "₀₁₂₃₄₅₆₇₈₉"[Number(digit)]);

/** "n²" or "n^1.585", because there is no raised decimal point. */
function plainPower(base: string | number, exp: number): string {
  if (exp === 1) return String(base);
  return Number.isInteger(exp) ? `${base}${raised(exp)}` : `${base}^${exp}`;
}

function plainLog(k: number): string {
  return k === 1 ? "log n" : `log${raised(k)} n`;
}

function plainLogOf(a: number, b: number): string {
  return Number.isInteger(b) ? `log${lowered(b)}(${a})` : `log base ${b} of ${a}`;
}

/** "n² log n work" or "a constant amount of work" */
function plainWork(exp: number, k: number): string {
  if (exp === 0 && k === 0) return "a constant amount of work";
  const factors = [exp === 0 ? "" : plainPower("n", exp), k === 0 ? "" : plainLog(k)];
  return `${factors.filter(Boolean).join(" ")} work`;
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
      limitations,
      steps: [],
    };
  }

  const rawCrit = Math.log(a) / Math.log(b);
  const nearInt = Math.round(rawCrit);
  const crit = same(rawCrit, nearInt) ? nearInt : rawCrit;
  const critShown = roundVisibly(crit, d);
  const critText = equalsText(crit, d);
  const logText = plainLogOf(a, b);
  const aPart = a === 1 ? "" : String(a);
  const recurrenceTex = `T(n) = ${aPart}T(n/${b}) + ${texTheta(d, k)}`;
  const gap = Math.abs(d - crit);

  const common = {
    valid: true,
    recurrenceTex,
    criticalExponent: crit,
    criticalExponentLabel: critText,
    limitations,
  };
  const baseSteps: MasterTheoremStep[] = [
    {
      title: "1. Identify parameters",
      everyday: `Each call splits work into ${a} smaller ${a === 1 ? "piece" : "pieces"}, each shrunk by a factor of ${b}, plus ${plainWork(d, k)} to combine the results.`,
      exam: `a = ${a} (>= 1), b = ${b} (> 1), d = ${d}, k = ${k}.`,
      tex: recurrenceTex,
    },
    {
      title: "2. Compute critical exponent c*",
      everyday: `This measures how fast the number of tiny leaf tasks grows as n increases.`,
      exam: `c* = ${logText} ${critText}, so the leaves do ${plainWork(critShown, 0)}.`,
      tex: texImplies(
        `c^* = \\log_{${b}}(${a}) ${same(crit, critShown) ? "=" : "\\approx"} ${critShown}`,
        `n^{c^*} ${same(crit, critShown) ? "=" : "\\approx"} ${texPower(critShown)}`,
      ),
    },
  ];

  if (same(d, crit)) {
    const resultTex = texTheta(critShown, k + 1);
    return {
      ...common,
      caseId: "case-2",
      caseLabel: k > 0 ? "Case 2 (Extended)" : "Case 2 (Balanced)",
      resultTex,
      steps: [
        ...baseSteps,
        {
          title: "3. Compare f(n) with n^(c*) → Case 2",
          everyday:
            "Every recursion level costs roughly the same amount of work, so total work is one level's cost times the number of levels (log n).",
          exam: `d equals c*, so the result is f(n) times one more log n. The power of log n goes from k = ${k} to ${k + 1}.`,
          tex: texImplies(`f(n) = ${texTheta(critShown, k)}`, `T(n) = ${resultTex}`),
        },
      ],
    };
  }

  const isLeafHeavy = d < crit;
  const gapText = equalsText(gap);
  const boundaryNote =
    gap < BOUNDARY_GAP
      ? `d = ${d} is almost c* = ${logText} ${critText}, but not equal, so ${isLeafHeavy ? "Case 1" : "Case 3"} applies. If you mean d = ${logText}, enter ${Number(crit.toFixed(10))} to get Case 2.`
      : undefined;

  if (isLeafHeavy) {
    const resultTex = texTheta(critShown, 0);
    // With a log factor, f(n) isn't O(n^d), so ε has to be smaller than the gap.
    const epsilon =
      k === 0
        ? `with ε ${gapText}`
        : `for every ε > 0 below c* - d ${gapText}. The log factor is too small to close the gap`;
    return {
      ...common,
      caseId: "case-1",
      caseLabel: "Case 1 (Leaf-heavy)",
      resultTex,
      boundaryNote,
      steps: [
        ...baseSteps,
        {
          title: "3. Compare f(n) with n^(c*) → Case 1",
          everyday:
            "Most work happens down at the bottom leaves of the recursion tree, so the leaf count dominates total runtime.",
          exam: `d = ${d} is less than c* ${critText}, so f(n) = O(n^(c* - ε)) ${epsilon}.`,
          tex: `T(n) = ${resultTex}`,
        },
      ],
    };
  }

  // Case 3: d > c*, so the regularity ratio a / b^d = b^(c* - d) is below 1.
  const ratio = a / Math.pow(b, d);
  const ratioText = `a / b^d = ${a} / ${plainPower(b, d)} ${ratio < 0.001 ? "< 0.001" : `${equalsText(ratio, 1)} < 1`}`;
  const resultTex = texTheta(d, k);
  return {
    ...common,
    caseId: "case-3",
    caseLabel: "Case 3 (Root-heavy)",
    resultTex,
    regularityNote: `${ratioText}, so it holds.${k > 0 ? " The log factor doesn't change that, because log(n/b) < log n." : ""}`,
    boundaryNote,
    steps: [
      ...baseSteps,
      {
        title: "3. Compare f(n) with n^(c*) → Case 3",
        everyday:
          "Most work happens right at the top call (the root) before recursing, so f(n) dominates everything underneath.",
        exam: `d = ${d} is greater than c* ${critText}, so f(n) = Ω(n^(c* + ε)) with ε ${gapText}. The regularity condition holds too: ${ratioText}.`,
        tex: `T(n) = ${resultTex}`,
      },
    ],
  };
}
