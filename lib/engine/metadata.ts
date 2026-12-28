import type { PseudocodeLine } from "@/lib/engine/types";

export type TrackId = "dsa" | "daa" | "smps" | "shell";

export interface ComplexityProfile {
  readonly best: string;
  readonly average: string;
  readonly worst: string;
  readonly space: string;
  readonly assumptions: string;
}

export interface GuaranteeNote {
  readonly value: boolean | "conditional";
  readonly assumptions: string;
}

export interface EverydayMetadata {
  readonly summary: string;
  readonly analogy: string;
}

export interface ExamMetadata {
  readonly formalDefinition: string;
  readonly properties: readonly string[];
  readonly commonMistakes: readonly string[];
  readonly applications: readonly string[];
}

export interface AlgorithmMetadata {
  readonly id: string;
  readonly name: string;
  readonly track: TrackId;
  readonly dataStructure: string;
  readonly everyday: EverydayMetadata;
  readonly exam: ExamMetadata;
  readonly complexity: ComplexityProfile;
  readonly completeness?: GuaranteeNote;
  readonly optimality?: GuaranteeNote;
  readonly pseudocode: readonly PseudocodeLine[];
  readonly pythonTemplate?: string;
}
