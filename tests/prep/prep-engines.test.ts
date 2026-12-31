import { describe, expect, it } from "vitest";
import { binarySearchDefinition } from "@/lib/algorithms/dsa";
import { astarDefinition, bfsDefinition, SEARCH_GRID_PRESETS } from "@/lib/algorithms/smps/path-search";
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
  it("generates worked examples matching live algorithm engine outputs", () => {
    expect(PEN_AND_PAPER_EXAMPLES.length).toBeGreaterThanOrEqual(8);

    const bs = PEN_AND_PAPER_EXAMPLES.find((e) => e.id === "pp-binary-search")!;
    const realBs = binarySearchDefinition.run({
      values: [4, 9, 15, 22, 31, 47, 58],
      target: 31,
    });
    expect(bs.finalAnswer).toContain(`index ${realBs.result}`);

    const grid = SEARCH_GRID_PRESETS[1].grid;
    const bfs = PEN_AND_PAPER_EXAMPLES.find((e) => e.id === "pp-bfs-weighted-trap")!;
    expect(bfs.finalAnswer).toContain(`cost=${bfsDefinition.run({ grid }).result.pathCost}`);

    const astar = PEN_AND_PAPER_EXAMPLES.find((e) => e.id === "pp-astar-manhattan")!;
    expect(astar.finalAnswer).toContain(
      `cost=${astarDefinition.run({ grid, options: { heuristic: "manhattan" } }).result.pathCost}`,
    );

    for (const ex of PEN_AND_PAPER_EXAMPLES) {
      expect(ex.rows.length).toBeGreaterThan(0);
      expect(ex.drawingInstructions.length).toBeGreaterThan(0);
      expect(ex.commonMistakes.length).toBeGreaterThan(0);
      expect(ex.finalAnswer.trim().length).toBeGreaterThan(0);
    }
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
