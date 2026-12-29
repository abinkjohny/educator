import {
  TSP_DEFAULT_SEED,
  TSP_MIN_CITIES,
  buildDistanceMatrix,
  formatCost,
  normalizePheromoneMatrix,
  tourLength,
} from "@/lib/algorithms/smps/optimization/tsp/geometry";
import type {
  TspConvergencePoint,
  TspInput,
  TspMetadata,
  TspResult,
  TspState,
} from "@/lib/algorithms/smps/optimization/tsp/types";
import { createSeededRng } from "@/lib/engine/rng";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function antColony(cities, ants, iters, alpha, beta, rho):" },
  { lineNumber: 2, text: "initialize pheromone tau[i][j] = 1.0", indent: 1 },
  { lineNumber: 3, text: "for t = 1..iters:", indent: 1 },
  { lineNumber: 4, text: "each ant builds tour using P(j) ~ tau^alpha * (1/d)^beta", indent: 2 },
  { lineNumber: 5, text: "evaporate: tau = (1 - rho) * tau", indent: 2 },
  { lineNumber: 6, text: "deposit Q / L_k along each ant's tour edges", indent: 2 },
  { lineNumber: 7, text: "update global best tour", indent: 2 },
  { lineNumber: 8, text: "return global best", indent: 1 },
];

const PYTHON_TEMPLATE = `import random

def ant_colony_tsp(dist, ants=12, iters=30, alpha=1.0, beta=2.5, rho=0.4, seed=42):
    rng = random.Random(seed)
    n = len(dist)
    tau = [[1.0] * n for _ in range(n)]
    best, best_cost = None, float("inf")

    for _ in range(iters):
        tours = []
        for _ in range(ants):
            start = rng.randrange(n)
            tour, unvisited = [start], set(range(n)) - {start}
            while unvisited:
                u = tour[-1]
                weights = [(v, (tau[u][v] ** alpha) * ((1.0 / max(dist[u][v], 1e-6)) ** beta)) for v in unvisited]
                total = sum(w for _, w in weights)
                r, acc = rng.random() * total, 0.0
                nxt = weights[-1][0]
                for v, w in weights:
                    acc += w
                    if acc >= r:
                        nxt = v
                        break
                tour.append(nxt)
                unvisited.remove(nxt)
            length = sum(dist[tour[i]][tour[(i + 1) % n]] for i in range(n))
            tours.append((tour, length))
            if length < best_cost:
                best, best_cost = tour, length
        for i in range(n):
            for j in range(n):
                tau[i][j] = max(1e-4, tau[i][j] * (1.0 - rho))
        for tour, length in tours:
            dep = 100.0 / max(length, 1e-6)
            for i in range(n):
                a, b = tour[i], tour[(i + 1) % n]
                tau[a][b] += dep
                tau[b][a] += dep
    return best, best_cost
`;

const METADATA: TspMetadata = {
  id: "smps-tsp-ant-colony",
  slug: "ant-colony",
  name: "Ant Colony Optimization",
  track: "smps",
  category: "metaheuristic",
  stochastic: true,
  tagline: "Swarm intelligence: virtual ants reinforce shorter routes with pheromone trails.",
  dataStructure: "Symmetric pheromone matrix + probabilistic tour builders",
  everyday: {
    summary:
      "Send a group of virtual ants across the map. Each ant prefers roads that are short and smell strongly of pheromone. Old scent evaporates, while shorter round trips lay down stronger fresh scent so later ants converge on good loops.",
    analogy:
      "Real ants finding the shortest path to food by leaving stronger scent trails on quicker trips.",
  },
  exam: {
    formalDefinition:
      "A swarm-intelligence metaheuristic where artificial ants construct Hamiltonian tours probabilistically using P(i->j) proportional to tau(i,j)^alpha * eta(i,j)^beta with visibility eta = 1/d(i,j). After each iteration pheromones evaporate by factor (1 - rho) and ants deposit Q / L_k symmetrically.",
    properties: [
      "Reproducible from a numeric seed via `createSeededRng`.",
      "Alpha controls pheromone weight (exploitation); beta controls inverse-distance weight (greedy heuristic).",
      "Evaporation rho prevents premature lock-in on early suboptimal routes.",
      "Pheromone floor guarantees strictly positive, finite weights.",
    ],
    commonMistakes: [
      "Setting rho = 0 (no evaporation), which freezes the colony on the first decent tour.",
      "Forgetting to guard distance = 0 when computing visibility 1 / d(i, j).",
      "Confusing ACO with exact shortest-path algorithms like Dijkstra.",
    ],
    applications: [
      "Dynamic routing, telecom networks, vehicle scheduling, and distributed optimization.",
    ],
  },
  complexity: {
    best: "O(iters * ants * n^2)",
    average: "O(iters * ants * n^2)",
    worst: "O(iters * ants * n^2)",
    space: "O(n^2)",
    assumptions: "n cities storing symmetric n x n pheromone matrix tau.",
  },
  completeness: {
    value: true,
    assumptions: "Each ant visits every unvisited city until completing a valid cycle.",
  },
  optimality: {
    value: false,
    assumptions: "Probabilistic swarm metaheuristic; no guaranteed global optimum.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Pheromone feedback loop",
    inputLabel: "alpha = 1, beta = 2.5, rho = 0.35",
    summary:
      "Short edges receive larger Q / L_k deposits and attract more ants on the next round while unused edges steadily evaporate.",
    finalAnswer: "Visible bright pheromone highways emerge around the winning cycle.",
  },
  practiceQuestions: [
    {
      id: "aco-q1",
      prompt: "Why does Ant Colony Optimization evaporate pheromones every iteration?",
      options: [
        {
          label: "To let poor early trails fade so the colony does not lock prematurely onto a suboptimal tour.",
          explanation:
            "Correct. Evaporation forgets old suboptimal choices and keeps exploration alive.",
        },
        {
          label: "To shrink the number of cities over time.",
          explanation:
            "Incorrect. Evaporation only reduces edge pheromone values tau[i][j], never vertices.",
        },
        {
          label: "To force all edges to have identical distance.",
          explanation:
            "Incorrect. Euclidean distances stay constant throughout the algorithm.",
        },
      ],
      correctIndex: 0,
    },
    {
      id: "aco-q2",
      prompt: "What happens if beta is increased relative to alpha?",
      options: [
        {
          label: "Ants weigh short edge visibility (1/d) more heavily, acting closer to greedy Nearest Neighbor.",
          explanation:
            "Correct. Higher beta amplifies the inverse-distance heuristic term relative to pheromone memory.",
        },
        {
          label: "Ants completely ignore edge lengths.",
          explanation:
            "Incorrect. That happens when beta = 0, not when beta increases.",
        },
        {
          label: "The algorithm becomes guaranteed optimal.",
          explanation:
            "Incorrect. Purely greedy selection does not guarantee global TSP optimality.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runAntColonyTsp(input: Readonly<TspInput>) {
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
  const antCount = Math.max(4, Math.min(30, Math.trunc(input.options?.antCount ?? 12)));
  const iterations = Math.max(5, Math.min(80, Math.trunc(input.options?.iterations ?? 28)));
  const alpha = Math.max(0.2, Math.min(4, input.options?.alpha ?? 1));
  const beta = Math.max(0.2, Math.min(5, input.options?.beta ?? 2.5));
  const rho = Math.max(0.05, Math.min(0.9, input.options?.evaporationRate ?? 0.35));
  const depositQ = 100;
  const minTau = 1e-4;

  const tau: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(1));
  let bestTour: number[] = [];
  let bestCost = Infinity;
  let initialCost = 0;
  let evaluations = 0;
  let improvements = 0;
  const history: TspConvergencePoint[] = [];

  trace.record({
    kind: "init",
    label: `Initialize ${antCount} ants, uniform pheromone`,
    state: {
      currentTour: [],
      bestTour: [],
      currentCost: 0,
      bestCost: Infinity,
      activeEdges: [],
      rejectedEdges: [],
      iteration: 0,
      evaluations: 0,
      pheromoneMatrix: normalizePheromoneMatrix(tau),
      history: [],
      outcome: "running",
    },
    explanation: {
      everyday: `Every road starts with the same faint scent. Release ${antCount} virtual ants for ${iterations} rounds (seed ${seed}).`,
      exam: `Initialized tau[i][j]=1.0, ants=${antCount}, alpha=${alpha}, beta=${beta}, rho=${rho}, seed=${seed}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "frontier"],
  });

  for (let iter = 1; iter <= iterations; iter += 1) {
    const roundTours: Array<{ tour: number[]; cost: number }> = [];
    let roundBestTour: number[] = [];
    let roundBestCost = Infinity;
    let improved = false;

    for (let k = 0; k < antCount; k += 1) {
      const start = rng.nextInt(0, n - 1);
      const visited = new Uint8Array(n);
      visited[start] = 1;
      const tour: number[] = [start];

      while (tour.length < n) {
        const curr = tour[tour.length - 1];
        const candidates: number[] = [];
        const weights: number[] = [];
        let weightSum = 0;

        for (let next = 0; next < n; next += 1) {
          if (visited[next] === 1) continue;
          const visibility = 1 / Math.max(dist[curr][next], 1e-4);
          const w = Math.pow(Math.max(tau[curr][next], minTau), alpha) * Math.pow(visibility, beta);
          const safeW = Number.isFinite(w) && w > 0 ? w : minTau;
          candidates.push(next);
          weights.push(safeW);
          weightSum += safeW;
        }

        let pick = candidates[candidates.length - 1];
        let roll = rng.next() * weightSum;
        for (let idx = 0; idx < candidates.length; idx += 1) {
          roll -= weights[idx];
          if (roll <= 0) {
            pick = candidates[idx];
            break;
          }
        }
        visited[pick] = 1;
        tour.push(pick);
      }

      const cost = tourLength(tour, dist);
      evaluations += 1;
      roundTours.push({ tour, cost });

      if (cost < roundBestCost - 1e-9) {
        roundBestCost = cost;
        roundBestTour = tour;
      }
      if (cost < bestCost - 1e-9) {
        if (initialCost === 0) {
          initialCost = cost;
        }
        bestCost = cost;
        bestTour = [...tour];
        improvements += 1;
        improved = true;
      }
    }

    // Evaporate uniformly then deposit Q / L_k along every ant's symmetric edges.
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const nextTau = Math.max(minTau, tau[i][j] * (1 - rho));
        tau[i][j] = nextTau;
        tau[j][i] = nextTau;
      }
    }
    for (const entry of roundTours) {
      const deltaTau = depositQ / Math.max(entry.cost, 1e-4);
      for (let i = 0; i < n; i += 1) {
        const a = entry.tour[i];
        const b = entry.tour[(i + 1) % n];
        tau[a][b] += deltaTau;
        tau[b][a] += deltaTau;
      }
    }

    const avgCost = roundTours.reduce((acc, item) => acc + item.cost, 0) / antCount;
    history.push({ step: iter, currentCost: roundBestCost, bestCost, avgCost });

    trace.record({
      kind: improved ? "update" : "relax",
      label: improved
        ? `Round ${iter}: new best ${formatCost(bestCost)}`
        : `Round ${iter}: round best ${formatCost(roundBestCost)}`,
      state: {
        currentTour: [...roundBestTour],
        bestTour: [...bestTour],
        currentCost: roundBestCost,
        bestCost,
        activeEdges: [],
        rejectedEdges: [],
        iteration: iter,
        evaluations,
        pheromoneMatrix: normalizePheromoneMatrix(tau),
        history: [...history],
        outcome: "running",
      },
      explanation: {
        everyday: improved
          ? `Round ${iter}: an ant found a shorter route (${formatCost(bestCost)}) and reinforced it with fresh pheromone!`
          : `Round ${iter}: scent evaporated by ${(rho * 100).toFixed(0)}% and ${antCount} ants refreshed their trails (average ${formatCost(avgCost)}).`,
        exam: `Iter ${iter}: evaporated (1-${rho}), deposited Q/L_k, roundBest=${formatCost(roundBestCost)}, avg=${formatCost(avgCost)}, globalBest=${formatCost(bestCost)}.`,
      },
      pseudocodeLine: improved ? 7 : 6,
      highlights: improved ? ["path", "success"] : ["visited", "frontier"],
    });
  }

  trace.record({
    kind: "complete",
    label: `Colony best: ${formatCost(bestCost)}`,
    state: {
      currentTour: [...bestTour],
      bestTour: [...bestTour],
      currentCost: bestCost,
      bestCost,
      activeEdges: [],
      rejectedEdges: [],
      iteration: iterations,
      evaluations,
      pheromoneMatrix: normalizePheromoneMatrix(tau),
      history: [...history],
      outcome: "complete",
    },
    explanation: {
      everyday: `All ${iterations} rounds complete! The colony converged around a best route of length ${formatCost(bestCost)}.`,
      exam: `ACO finished after ${iterations} iterations (${evaluations} ant tours); best L*=${formatCost(bestCost)}.`,
    },
    pseudocodeLine: 8,
    highlights: ["path", "success"],
    isComplete: true,
  });

  return trace.finish({
    bestTour,
    bestCost,
    metrics: {
      evaluations,
      iterations,
      initialCost: initialCost || bestCost,
      bestCost,
      improvements,
    },
    history,
    seed,
    valid: true,
  });
}

export const antColonyTspDefinition: AlgorithmDefinition<
  TspInput,
  TspState,
  TspResult,
  TspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runAntColonyTsp,
};
