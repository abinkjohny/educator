import type { VizStateKey } from "@/lib/engine/types";

export interface VizStateMeta {
  readonly key: VizStateKey;
  readonly label: string;
  readonly marker: string;
  readonly cue: string;
  readonly className: string;
}

/**
 * Authoritative mapping from all 11 semantic algorithm visualization states
 * to M1 CSS variables, non-colour pattern utilities, and concise text markers.
 */
export const VIZ_STATE_META: Record<VizStateKey, VizStateMeta> = {
  default: {
    key: "default",
    label: "Unvisited",
    marker: "",
    cue: "Solid thin border",
    className:
      "border border-[var(--ed-viz-default-border)] bg-[var(--ed-viz-default-bg)] text-[var(--ed-viz-default-fg)]",
  },
  current: {
    key: "current",
    label: "Current",
    marker: "CUR",
    cue: "CUR · Bold outline",
    className:
      "border-2 border-[var(--ed-viz-current-border)] bg-[var(--ed-viz-current-bg)] text-[var(--ed-viz-current-fg)]",
  },
  frontier: {
    key: "frontier",
    label: "Frontier / OPEN",
    marker: "OPEN",
    cue: "OPEN · Dashed border",
    className:
      "ed-viz-pattern-frontier border-2 border-[var(--ed-viz-frontier-border)] bg-[var(--ed-viz-frontier-bg)] text-[var(--ed-viz-frontier-fg)]",
  },
  visited: {
    key: "visited",
    label: "Visited / CLOSED",
    marker: "CLOSED",
    cue: "CLOSED · Dotted fill",
    className:
      "ed-viz-pattern-visited border border-[var(--ed-viz-visited-border)] bg-[var(--ed-viz-visited-bg)] text-[var(--ed-viz-visited-fg)]",
  },
  path: {
    key: "path",
    label: "Final Path",
    marker: "PATH",
    cue: "PATH · Bold border",
    className:
      "border-2 border-[var(--ed-viz-path-border)] bg-[var(--ed-viz-path-bg)] text-[var(--ed-viz-path-fg)]",
  },
  start: {
    key: "start",
    label: "Start",
    marker: "S",
    cue: "S · Badge marker",
    className:
      "border-2 border-[var(--ed-viz-start-border)] bg-[var(--ed-viz-start-bg)] text-[var(--ed-viz-start-fg)]",
  },
  goal: {
    key: "goal",
    label: "Goal",
    marker: "G",
    cue: "G · Badge marker",
    className:
      "border-2 border-[var(--ed-viz-goal-border)] bg-[var(--ed-viz-goal-bg)] text-[var(--ed-viz-goal-fg)]",
  },
  wall: {
    key: "wall",
    label: "Wall",
    marker: "WALL",
    cue: "WALL · Diagonal hatch",
    className:
      "ed-viz-pattern-wall border border-[var(--ed-viz-wall-border)] bg-[var(--ed-viz-wall-bg)] text-[var(--ed-viz-wall-fg)]",
  },
  conflict: {
    key: "conflict",
    label: "Conflict",
    marker: "!",
    cue: "! · Cross-hatch",
    className:
      "ed-viz-pattern-conflict border-2 border-[var(--ed-viz-conflict-border)] bg-[var(--ed-viz-conflict-bg)] text-[var(--ed-viz-conflict-fg)]",
  },
  success: {
    key: "success",
    label: "Success",
    marker: "✓",
    cue: "✓ · Solid border",
    className:
      "border-2 border-[var(--ed-viz-success-border)] bg-[var(--ed-viz-success-bg)] text-[var(--ed-viz-success-fg)]",
  },
  failure: {
    key: "failure",
    label: "Failure",
    marker: "✕",
    cue: "✕ · Dotted border",
    className:
      "border-2 border-dotted border-[var(--ed-viz-failure-border)] bg-[var(--ed-viz-failure-bg)] text-[var(--ed-viz-failure-fg)]",
  },
};
