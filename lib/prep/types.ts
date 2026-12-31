import type { PracticeQuestion } from "@/lib/algorithms/dsa/types";
import type { PageHref } from "@/lib/navigation";

export type PrepTrack = "dsa" | "daa" | "smps" | "shell";

export type QuizCategory =
  | "mcq"
  | "conceptual"
  | "tracing"
  | "complexity"
  | "exam"
  | "interview";

export interface PenAndPaperRow {
  readonly stepNumber: number;
  readonly action: string;
  readonly endStepNumber?: number;
  readonly snapshot: string | Readonly<Record<string, string>>;
  readonly note: string;
}

export interface PenAndPaperExample {
  readonly id: string;
  readonly title: string;
  readonly track: PrepTrack;
  readonly labHref: PageHref;
  readonly whatIsIt: string;
  readonly analogy: string;
  readonly problemStatement: string;
  readonly drawingInstructions: readonly string[];
  readonly rows: readonly PenAndPaperRow[];
  readonly finalAnswer: string;
  readonly commonMistakes: readonly string[];
  readonly practiceQuestion: PracticeQuestion;
}

export interface UnifiedQuizQuestion extends PracticeQuestion {
  readonly track: PrepTrack;
  readonly category: QuizCategory;
  readonly source: string;
}

export interface RevisionMatrixRow {
  readonly id: string;
  readonly algorithm: string;
  readonly track: PrepTrack;
  readonly timeBest: string;
  readonly timeAverage: string;
  readonly timeWorst: string;
  readonly space: string;
  readonly completeness: string;
  readonly optimality: string;
  readonly dataStructure: string;
  readonly pitfalls: string;
  readonly labHref: PageHref;
  readonly pythonTemplate: string;
}

export interface FlashcardItem {
  readonly id: string;
  readonly track: PrepTrack;
  readonly front: string;
  readonly everydayAnswer: string;
  readonly examAnswer: string;
  readonly labHref: PageHref;
}

export type FlashcardMark = "known" | "review_again";

export interface FlashcardDeckState {
  readonly marks: Readonly<Record<string, FlashcardMark>>;
}

export interface GlossaryTerm {
  readonly id: string;
  readonly term: string;
  readonly track: PrepTrack;
  readonly everyday: string;
  readonly formal: string;
  readonly labHref: PageHref;
}
