import {
  TSP_DEFAULT_SEED,
  TSP_MIN_CITIES,
  buildDistanceMatrix,
  formatCost,
  tourLength,
} from "@/lib/algorithms/smps/optimization/tsp/geometry";
import type {
  TspConvergencePoint,
  TspInput,
  TspMetadata,
  TspOxDetail,
  TspResult,
  TspState,
} from "@/lib/algorithms/smps/optimization/tsp/types";
import { createSeededRng } from "@/lib/engine/rng";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function geneticAlgorithm(cities, popSize, gens, mutRate):" },
  { lineNumber: 2, text: "pop = randomPermutations(popSize, seed)", indent: 1 },
  { lineNumber: 3, text: "for g = 1..gens:", indent: 1 },
  { lineNumber: 4, text: "sort pop by tourLength ascending; keep elites", indent: 2 },
  { lineNumber: 5, text: "pA, pB = tournamentSelect(pop)", indent: 2 },
  { lineNumber: 6, text: "child = orderCrossoverOX(pA, pB, slice)", indent: 2 },
  { lineNumber: 7, text: "with prob mutRate: swapTwoCities(child)", indent: 2 },
  { lineNumber: 8, text: "replace pop; update global best", indent: 2 },
  { lineNumber: 9, text: "return global best", indent: 1 },
];

const PYTHON_TEMPLATE = `import random

def order_crossover_ox(parent_a, parent_b, start, end):
    """Order Crossover (OX): copies parent_a[start:end+1], fills rest in parent_b order."""
    n = len(parent_a)
    child = [None] * n
    child[start : end + 1] = parent_a[start : end + 1]
    used = set(child[start : end + 1])
    write = (end + 1) % n
    for gene in parent_b[end + 1 :] + parent_b[: end + 1]:
        if gene not in used:
            child[write] = gene
            used.add(gene)
            write = (write + 1) % n
    return child
`;

/**
 * Pure Order Crossover (OX) operator for permutation chromosomes.
 * Copies `parentA[sliceStart..sliceEnd]` verbatim, then fills remaining slots
 * cyclically starting after `sliceEnd` using unused cities in `parentB` order.
 */
export function orderCrossoverOX(
  parentA: readonly number[],
  parentB: readonly number[],
  sliceStart: number,
  sliceEnd: number,
): number[] {
  const n = parentA.length;
  if (n === 0 || parentB.length !== n) {
    throw new Error("Order Crossover requires two equal-length non-empty tours.");
  }
  const start = Math.max(0, Math.min(n - 1, Math.trunc(sliceStart)));
  const end = Math.max(start, Math.min(n - 1, Math.trunc(sliceEnd)));

  const child = new Array<number>(n).fill(-1);
  const used = new Uint8Array(n);

  for (let i = start; i <= end; i += 1) {
    const gene = parentA[i];
    child[i] = gene;
    used[gene] = 1;
  }

  let writeIdx = (end + 1) % n;
  for (let offset = 1; offset <= n; offset += 1) {
    const gene = parentB[(end + offset) % n];
    if (used[gene] === 0) {
      child[writeIdx] = gene;
      used[gene] = 1;
      writeIdx = (writeIdx + 1) % n;
    }
  }
  return child;
}

const METADATA: TspMetadata = {
  id: "smps-tsp-genetic-algorithm",
  slug: "genetic-algorithm",
  name: "Genetic Algorithm (OX)",
  track: "smps",
  category: "metaheuristic",
  stochastic: true,
  tagline: "Evolve a population of tours with Order Crossover, mutation, and elitism.",
  dataStructure: "Population of tour permutations + fitness scores",
  everyday: {
    summary:
      "Maintain a team of candidate routes. In each generation, copy the best routes unchanged (elitism), blend pairs of strong routes using Order Crossover so no city is repeated or skipped, and occasionally swap two stops to keep fresh ideas alive.",
    analogy:
      "A relay team mixing the best leg sequence from two maps without ever dropping or doubling a stop.",
  },
  exam: {
    formalDefinition:
      "A population-based evolutionary metaheuristic over permutations using tournament selection, Order Crossover (OX) to preserve relative ordering without duplicates, swap mutation, and elitism so best-so-far fitness never regresses.",
    properties: [
      "OX guarantees valid permutations whenever both parents are valid permutations.",
      "Elitism guarantees monotonically non-increasing best-so-far tour length.",
      "Reproducible from a single numeric seed via `createSeededRng`.",
      "Population diversity counters premature convergence better than single-point hill climbing.",
    ],
    commonMistakes: [
      "Using naive 1-point array crossover on TSP tours (produces duplicate and missing cities).",
      "Omitting elitism and accidentally discarding the shortest discovered tour.",
      "Setting mutation rate to 0% (stagnation) or 100% (random walk).",
    ],
    applications: [
      "Logistics routing, timetabling, scheduling, and multi-objective combinatorial design.",
    ],
  },
  complexity: {
    best: "O(G * P * n)",
    average: "O(G * P * n)",
    worst: "O(G * P * n)",
    space: "O(P * n)",
    assumptions: "G generations, population size P, n cities.",
  },
  completeness: {
    value: true,
    assumptions: "Every chromosome remains a valid Hamiltonian cycle across all generations.",
  },
  optimality: {
    value: false,
    assumptions: "Stochastic finite-generation metaheuristic; no global optimality guarantee.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Order Crossover (OX) slice preservation",
    inputLabel: "pA = [0,1,2,3,4,5], pB = [4,2,0,5,1,3], slice [1..3]",
    summary:
      "Copy [1,2,3] straight into child[1..3]. Starting after index 3 in pB yields unused cities [4,0,5] placed cyclically into indices 4, 5, 0.",
    finalAnswer: "child = [5,1,2,3,4,0] — every city appears exactly once.",
  },
  practiceQuestions: [
    {
      id: "ga-ox-q1",
      prompt: "Why does TSP use Order Crossover (OX) instead of standard single-point crossover?",
      options: [
        {
          label: "Standard single-point crossover can duplicate some cities and omit others.",
          explanation:
            "Correct. TSP tours must be valid permutations; OX copies a slice from parent A and inserts remaining unused cities in parent B's order.",
        },
        {
          label: "OX runs in O(1) time regardless of city count.",
          explanation:
            "Incorrect. OX scans all n positions in O(n) time.",
        },
        {
          label: "OX forces every tour to start at city 0.",
          explanation:
            "Incorrect. OX preserves relative city ordering, not a fixed origin constraint.",
        },
      ],
      correctIndex: 0,
    },
    {
      id: "ga-ox-q2",
      prompt: "What role does elitism play in a Genetic Algorithm?",
      options: [
        {
          label: "It copies the top-ranked tour(s) unchanged so the best-so-far cost never worsens.",
          explanation:
            "Correct. Without elitism, crossover or mutation can destroy the strongest solution found in an earlier generation.",
        },
        {
          label: "It removes the worst half of the cities from the map.",
          explanation:
            "Incorrect. Elitism filters candidate tours (individuals), never problem cities.",
        },
        {
          label: "It disables mutation completely.",
          explanation:
            "Incorrect. Mutation still runs on newly generated offspring.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function randomPermutation(n: number, rng: ReturnType<typeof createSeededRng>): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = rng.nextInt(0, i);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function runGeneticAlgorithmTsp(input: Readonly<TspInput>) {
  const trace = createTraceBuilder<TspInput, TspState, TspResult>(
    METADATA.id,
    input,
  );
  const cities = input.cities;
  const n = cities.length;
  const seed = Math.trunc(input.options?.seed ?? TSP_DEFAULT_SEED);

  if (n < TSP_MIN_CITIES) {
    trace.record({
      kind: "error",
      label: "Need at least 3 cities",
      state: {
        currentTour: [],
        bestTour: [],
        currentCost: 0,
        bestCost: 0,
        activeEdges: [],
        rejectedEdges: [],
        iteration: 0,
        evaluations: 0,
        history: [],
        outcome: "invalid",
      },
      explanation: {
        everyday: "A round trip requires at least three different cities.",
        exam: `Invalid input: |V| = ${n} < ${TSP_MIN_CITIES}.`,
      },
      pseudocodeLine: 1,
      highlights: ["failure"],
      isComplete: true,
    });
    return trace.finish({
      bestTour: [],
      bestCost: 0,
      metrics: {
        evaluations: 0,
        iterations: 0,
        initialCost: 0,
        bestCost: 0,
        improvements: 0,
      },
      history: [],
      seed,
      valid: false,
      reason: `At least ${TSP_MIN_CITIES} cities are required.`,
    });
  }

  const dist = buildDistanceMatrix(cities);
  const rng = createSeededRng(seed);
  const popSize = Math.max(8, Math.min(80, Math.trunc(input.options?.populationSize ?? 28)));
  const generations = Math.max(5, Math.min(120, Math.trunc(input.options?.generations ?? 45)));
  const mutationRate = Math.max(0, Math.min(0.8, input.options?.mutationRate ?? 0.18));
  const elitismCount = Math.max(1, Math.min(4, Math.trunc(input.options?.elitismCount ?? 2)));

  let population = Array.from({ length: popSize }, () => {
    const tour = randomPermutation(n, rng);
    return { tour, cost: tourLength(tour, dist) };
  });
  let evaluations = popSize;
  population.sort((a, b) => a.cost - b.cost);

  const initialCost = population[0].cost;
  let bestTour = [...population[0].tour];
  let bestCost = initialCost;
  let improvements = 0;
  const initAvg = population.reduce((acc, item) => acc + item.cost, 0) / popSize;
  const history: TspConvergencePoint[] = [
    { step: 0, currentCost: initAvg, bestCost, avgCost: initAvg },
  ];

  trace.record({
    kind: "init",
    label: `Gen 0: best ${formatCost(bestCost)} (pop ${popSize})`,
    state: {
      currentTour: [...bestTour],
      bestTour: [...bestTour],
      currentCost: population[0].cost,
      bestCost,
      activeEdges: [],
      rejectedEdges: [],
      iteration: 0,
      evaluations,
      history: [...history],
      outcome: "running",
    },
    explanation: {
      everyday: `Create ${popSize} random candidate routes using seed ${seed}. The luckiest start has length ${formatCost(bestCost)}.`,
      exam: `Initialized P=${popSize} random permutations; best L0=${formatCost(bestCost)}, avg=${formatCost(initAvg)}, seed=${seed}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "frontier"],
  });

  const tournamentPick = (): readonly number[] => {
    const a = population[rng.nextInt(0, popSize - 1)];
    const b = population[rng.nextInt(0, popSize - 1)];
    const c = population[rng.nextInt(0, popSize - 1)];
    let best = a;
    if (b.cost < best.cost) best = b;
    if (c.cost < best.cost) best = c;
    return best.tour;
  };

  for (let gen = 1; gen <= generations; gen += 1) {
    const nextPop = population.slice(0, elitismCount).map((ind) => ({
      tour: [...ind.tour],
      cost: ind.cost,
    }));
    let sampleOx: TspOxDetail | undefined;

    while (nextPop.length < popSize) {
      const parentA = tournamentPick();
      const parentB = tournamentPick();
      const s = rng.nextInt(0, n - 2);
      const e = rng.nextInt(s + 1, n - 1);
      const child = orderCrossoverOX(parentA, parentB, s, e);

      if (!sampleOx) {
        sampleOx = {
          parentA: [...parentA],
          parentB: [...parentB],
          sliceStart: s,
          sliceEnd: e,
          child: [...child],
        };
      }

      if (rng.next() < mutationRate) {
        const i = rng.nextInt(0, n - 1);
        const j = rng.nextInt(0, n - 1);
        if (i !== j) {
          const tmp = child[i];
          child[i] = child[j];
          child[j] = tmp;
        }
      }

      const cost = tourLength(child, dist);
      evaluations += 1;
      nextPop.push({ tour: child, cost });
    }

    nextPop.sort((a, b) => a.cost - b.cost);
    population = nextPop;
    const avgCost = population.reduce((acc, item) => acc + item.cost, 0) / popSize;
    let improved = false;
    if (population[0].cost < bestCost - 1e-9) {
      bestCost = population[0].cost;
      bestTour = [...population[0].tour];
      improvements += 1;
      improved = true;
    }

    history.push({ step: gen, currentCost: population[0].cost, bestCost, avgCost });

    trace.record({
      kind: improved ? "update" : "compare",
      label: improved
        ? `Gen ${gen}: new best ${formatCost(bestCost)}`
        : `Gen ${gen}: avg ${formatCost(avgCost)}`,
      state: {
        currentTour: [...population[0].tour],
        bestTour: [...bestTour],
        currentCost: population[0].cost,
        bestCost,
        activeEdges: [],
        rejectedEdges: [],
        iteration: gen,
        evaluations,
        oxDetail: sampleOx,
        history: [...history],
        outcome: "running",
      },
      explanation: {
        everyday: improved
          ? `Generation ${gen} blended two strong routes with Order Crossover and found a shorter route (${formatCost(bestCost)})!`
          : `Generation ${gen} kept the top ${elitismCount} route(s) and evolved offspring (average length ${formatCost(avgCost)}).`,
        exam: `Gen ${gen}: elite=${elitismCount}, OX slice [${sampleOx?.sliceStart ?? 0}..${sampleOx?.sliceEnd ?? 0}], genBest=${formatCost(population[0].cost)}, avg=${formatCost(avgCost)}, globalBest=${formatCost(bestCost)}.`,
      },
      pseudocodeLine: improved ? 8 : 6,
      highlights: improved ? ["path", "success"] : ["current", "frontier"],
    });
  }

  trace.record({
    kind: "complete",
    label: `Evolved best: ${formatCost(bestCost)}`,
    state: {
      currentTour: [...bestTour],
      bestTour: [...bestTour],
      currentCost: bestCost,
      bestCost,
      activeEdges: [],
      rejectedEdges: [],
      iteration: generations,
      evaluations,
      history: [...history],
      outcome: "complete",
    },
    explanation: {
      everyday: `Evolution finished after ${generations} generations! Best route found: ${formatCost(bestCost)} (improved by ${formatCost(initialCost - bestCost)}).`,
      exam: `Terminated at G=${generations}, evaluations=${evaluations}, best L*=${formatCost(bestCost)}, improvements=${improvements}.`,
    },
    pseudocodeLine: 9,
    highlights: ["path", "success"],
    isComplete: true,
  });

  return trace.finish({
    bestTour,
    bestCost,
    metrics: {
      evaluations,
      iterations: generations,
      initialCost,
      bestCost,
      improvements,
    },
    history,
    seed,
    valid: true,
  });
}

export const geneticAlgorithmTspDefinition: AlgorithmDefinition<
  TspInput,
  TspState,
  TspResult,
  TspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runGeneticAlgorithmTsp,
};
