export type LearningMode = "everyday" | "exam";

export const LEARNING_MODE_STORAGE_KEY = "educator-learning-mode";
export const DEFAULT_LEARNING_MODE: LearningMode = "everyday";

export const LEARNING_MODES: readonly LearningMode[] = ["everyday", "exam"];

export function isLearningMode(value: unknown): value is LearningMode {
  return value === "everyday" || value === "exam";
}

export function readStoredLearningMode(): LearningMode {
  if (typeof window === "undefined") {
    return DEFAULT_LEARNING_MODE;
  }
  try {
    const stored = window.localStorage.getItem(LEARNING_MODE_STORAGE_KEY);
    return isLearningMode(stored) ? stored : DEFAULT_LEARNING_MODE;
  } catch {
    return DEFAULT_LEARNING_MODE;
  }
}

export function writeStoredLearningMode(mode: LearningMode): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(LEARNING_MODE_STORAGE_KEY, mode);
  } catch {
    // Gracefully ignore unavailable or quota-limited storage.
  }
}
