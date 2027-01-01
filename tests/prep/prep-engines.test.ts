import { describe, expect, it } from "vitest";
import {
  ACTIVITY_PRESETS,
  KNAPSACK_PRESETS,
  activitySelectionDefinition,
  knapsack01Definition,
} from "@/lib/algorithms/daa";
import {
  binarySearchDefinition,
  bubbleSortDefinition,
  insertionSortDefinition,
} from "@/lib/algorithms/dsa";
import {
  alphaBetaDefinition,
  getGameTreePresetById,
} from "@/lib/algorithms/smps/advanced/adversarial";
import {
  astarDefinition,
  bfsDefinition,
  coordKey,
  SEARCH_GRID_PRESETS,
} from "@/lib/algorithms/smps/path-search";
import {
  FLASHCARDS,
  GLOSSARY_TERMS,
  PEN_AND_PAPER_EXAMPLES,
  REVISION_MATRIX,
  UNIFIED_QUIZ_QUESTIONS,
  createInitialDeckState,
  filterFlashcards,
  getDeckStats,
  markFlashcard,
  resetFlashcardDeck,
  scoreQuizAttempt,
} from "@/lib/prep";

describe("M10 Pen-and-Paper trace alignment", () => {
  const bfsGrid = SEARCH_GRID_PRESETS.find((preset) => preset.id === "tiny-exam")!.grid;
  const astarGrid = SEARCH_GRID_PRESETS.find((preset) => preset.id === "weighted-trap")!.grid;
  const bfs = bfsDefinition.run({ grid: bfsGrid });
  const astar = astarDefinition.run({ grid: astarGrid, options: { heuristic: "manhattan" } });
  const binarySearch = binarySearchDefinition.run({
    values: [4, 9, 15, 22, 31, 47, 58],
    target: 31,
  });
  const greedyActivity = activitySelectionDefinition.run({
    activities: ACTIVITY_PRESETS[1].activities,
  });
  const alphaBeta = alphaBetaDefinition.run(getGameTreePresetById("classic-2-ply").root);
  const example = (id: string) => PEN_AND_PAPER_EXAMPLES.find((e) => e.id === id)!;
  const coordinateKeys = (text: string) =>
    Array.from(text.matchAll(/(\d+)\s*,\s*(\d+)/g), ([, row, col]) => `${row},${col}`);

  it("generates worked examples matching live algorithm engine outputs", () => {
    expect(PEN_AND_PAPER_EXAMPLES.length).toBeGreaterThanOrEqual(8);

    expect(example("pp-binary-search").finalAnswer).toContain(`index ${binarySearch.result}`);
    expect(example("pp-bfs-tiny-exam").finalAnswer).toContain(`cost=${bfs.result.pathCost}`);
    expect(example("pp-astar-manhattan").finalAnswer).toContain(`cost=${astar.result.pathCost}`);

    expect(coordinateKeys(example("pp-astar-manhattan").finalAnswer)).toEqual(
      astar.result.path.map(coordKey),
    );

    for (const ex of PEN_AND_PAPER_EXAMPLES) {
      expect(ex.rows.length).toBeGreaterThan(0);
      expect(ex.drawingInstructions.length).toBeGreaterThan(0);
      expect(ex.commonMistakes.length).toBeGreaterThan(0);
      expect(ex.finalAnswer.trim().length).toBeGreaterThan(0);
    }
  });

  it.each([
    ["pp-binary-search", binarySearch.steps],
    ["pp-bubble-sort", bubbleSortDefinition.run({ values: [7, 3, 5, 2] }).steps],
    ["pp-insertion-sort", insertionSortDefinition.run({ values: [8, 4, 6] }).steps],
    ["pp-greedy-activity", greedyActivity.steps],
    ["pp-bfs-tiny-exam", bfs.steps],
    ["pp-astar-manhattan", astar.steps],
    ["pp-alpha-beta", alphaBeta.steps],
  ] as const)("keeps every execution step in %s", (id, steps) => {
    expect(example(id).rows.map(({ stepNumber, action }) => [stepNumber, action])).toEqual(
      steps.map(({ label }, index) => [index + 1, label]),
    );
  });

  it("shows the saved key while insertion sort shifts an element", () => {
    const row = example("pp-insertion-sort").rows.find(({ stepNumber }) => stepNumber === 4)!;
    const snapshot = typeof row.snapshot === "string"
      ? row.snapshot
      : Object.values(row.snapshot).join(" ");
    expect(snapshot).toMatch(/\bkey\s*=\s*4\b/i);
  });

  it("shows the current BFS cell, FIFO queue and cells visited on discovery", () => {
    const rows = example("pp-bfs-tiny-exam").rows;
    for (const [index, { state }] of bfs.steps.entries()) {
      const snapshot = rows[index].snapshot;
      expect(rows[index].note).not.toMatch(/\bclosed\b/i);
      expect(typeof snapshot).toBe("object");
      if (typeof snapshot === "string") continue;
      expect(coordinateKeys(snapshot.Current)).toEqual(state.current ? [coordKey(state.current)] : []);
      expect(coordinateKeys(snapshot.Queue)).toEqual(state.open.map(coordKey));
      expect(coordinateKeys(snapshot.Visited).sort()).toEqual(Object.keys(state.scores).sort());
    }
  });

  it("shows alpha-beta bounds for the current node and the root's update", () => {
    const rows = example("pp-alpha-beta").rows;
    expect(rows[0].snapshot).toEqual({ Node: "A", α: "-∞", β: "+∞", Pruned: "—" });
    expect(rows.find(({ action }) => action === "Evaluate leaf C1 = 2")?.snapshot).toEqual({
      Node: "C1, A", α: "3, 3", β: "+∞, +∞", Pruned: "—",
    });
    expect(rows.find(({ action }) => action.startsWith("Prune"))?.snapshot).toEqual({
      Node: "C", α: "3", β: "2", Pruned: "C2, C3",
    });
  });

  it("shows A* scores for the current cell and each open cell", () => {
    const rows = example("pp-astar-manhattan").rows;
    for (const [index, { state }] of astar.steps.entries()) {
      const snapshot = rows[index].snapshot;
      expect(typeof snapshot).toBe("object");
      if (typeof snapshot === "string") continue;
      expect(coordinateKeys(snapshot.Current)).toEqual(state.current ? [coordKey(state.current)] : []);
      if (state.current) {
        const { g, h, f } = state.scores[coordKey(state.current)];
        expect([snapshot.g, snapshot.h, snapshot.f].map(Number)).toEqual([g, h, f]);
      }
      expect(coordinateKeys(snapshot.Open)).toEqual(state.open.map(coordKey));
      for (const score of ["g", "h", "f"] as const) {
        const pattern = new RegExp(`\\b${score}\\s*=\\s*(\\d+)`, "g");
        expect(Array.from(snapshot.Open.matchAll(pattern), ([, value]) => Number(value))).toEqual(
          state.open.map((cell) => state.scores[coordKey(cell)][score]),
        );
      }
    }
  });

  it("shows each completed Knapsack table row and accounts for every execution step", () => {
    const { capacity, items } = KNAPSACK_PRESETS[1];
    const { steps } = knapsack01Definition.run({ capacity, items });
    const rows = example("pp-knapsack-dp").rows;
    expect(rows).toHaveLength(items.length + 2);
    expect(rows.flatMap(({ stepNumber, endStepNumber }) =>
      Array.from({ length: (endStepNumber ?? stepNumber) - stepNumber + 1 }, (_, offset) =>
        stepNumber + offset,
      ),
    )).toEqual(steps.map((_, index) => index + 1));

    for (const [index, row] of rows.slice(0, -1).entries()) {
      const { state } = steps[(row.endStepNumber ?? row.stepNumber) - 1];
      expect(state.currentCell).toEqual(index === 0 ? null : { row: index, col: capacity });
      expect(typeof row.snapshot).toBe("string");
      const values = [...String(row.snapshot).matchAll(/\[\s*(\d+(?:\s*,\s*\d+)*)\s*\]/g)]
        .at(-1)?.[1];
      expect(values?.split(",").map(Number)).toEqual(state.table[index]);
    }
    expect(rows.at(-1)?.action).toBe(steps.at(-1)?.label);
  });
});

describe("M10 Quizzes, Scoring & Revision Matrix", () => {
  it("provides explanations for every right and wrong quiz option", () => {
    expect(UNIFIED_QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(30);
    for (const q of UNIFIED_QUIZ_QUESTIONS) {
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      for (const opt of q.options) {
        expect(opt.explanation.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("scores partial and full quiz attempts accurately", () => {
    const sample = UNIFIED_QUIZ_QUESTIONS.slice(0, 4);
    const answers = {
      [sample[0].id]: sample[0].correctIndex,
      [sample[1].id]: (sample[1].correctIndex + 1) % sample[1].options.length,
    };
    const score = scoreQuizAttempt(sample, answers);
    expect(score).toEqual({
      answered: 2,
      correct: 1,
      total: 4,
      accuracyPct: 50,
    });
  });

  it("aggregates all 33 implemented algorithms inside REVISION_MATRIX", () => {
    expect(REVISION_MATRIX.length).toBe(33);
    const ids = new Set(REVISION_MATRIX.map((r) => r.id));
    expect(ids.size).toBe(33);
    for (const row of REVISION_MATRIX) {
      expect(row.labHref.startsWith("/")).toBe(true);
      expect(row.timeWorst.length).toBeGreaterThan(0);
      expect(row.space.length).toBeGreaterThan(0);
      expect(row.pythonTemplate.length).toBeGreaterThan(0);
    }
  });

  it("calls optimality not applicable only where every answer is equally good", () => {
    const notApplicable = REVISION_MATRIX.filter(({ optimality }) => optimality === "N/A");
    expect(notApplicable.map(({ algorithm }) => algorithm)).toEqual([
      "Backtracking: N-Queens",
      "Backtracking Search",
      "Forward Checking",
      "MRV + Forward Checking",
    ]);
  });
});

describe("M10 Flashcards & Paired Glossary", () => {
  it("transitions flashcard marks and filters missed-card revision queues", () => {
    let deck = createInitialDeckState();
    expect(getDeckStats(FLASHCARDS, deck)).toEqual({
      total: FLASHCARDS.length,
      known: 0,
      reviewAgain: 0,
      unseen: FLASHCARDS.length,
    });

    deck = markFlashcard(deck, FLASHCARDS[0].id, "known");
    deck = markFlashcard(deck, FLASHCARDS[1].id, "review_again");

    const stats = getDeckStats(FLASHCARDS, deck);
    expect(stats.known).toBe(1);
    expect(stats.reviewAgain).toBe(1);

    const missed = filterFlashcards(FLASHCARDS, deck, { track: "all", missedOnly: true });
    expect(missed.map((c) => c.id)).toEqual([FLASHCARDS[1].id]);

    expect(getDeckStats(FLASHCARDS, resetFlashcardDeck()).unseen).toBe(FLASHCARDS.length);
  });

  it("keeps Glossary term IDs unique with valid internal lab paths", () => {
    expect(GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(25);
    const ids = new Set(GLOSSARY_TERMS.map((t) => t.id));
    expect(ids.size).toBe(GLOSSARY_TERMS.length);
    for (const term of GLOSSARY_TERMS) {
      expect(term.everyday.trim().length).toBeGreaterThan(0);
      expect(term.formal.trim().length).toBeGreaterThan(0);
      expect(term.labHref.startsWith("/")).toBe(true);
    }
  });
});
