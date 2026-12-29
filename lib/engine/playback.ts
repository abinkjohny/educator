export type PlaybackStatus = "idle" | "playing" | "paused" | "complete";

export type PlaybackSpeed = 0.25 | 0.5 | 1 | 2 | 4;

export const PLAYBACK_SPEEDS: readonly PlaybackSpeed[] = [0.25, 0.5, 1, 2, 4] as const;

export const BASE_STEP_INTERVAL_MS = 700;

export function getStepIntervalMs(speed: PlaybackSpeed): number {
  return Math.round(BASE_STEP_INTERVAL_MS / speed);
}

export interface PlaybackState {
  readonly status: PlaybackStatus;
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly speed: PlaybackSpeed;
}

export type PlaybackAction =
  | { readonly type: "PLAY" }
  | { readonly type: "PAUSE" }
  | { readonly type: "TICK" }
  | { readonly type: "STEP_FORWARD" }
  | { readonly type: "STEP_BACK" }
  | { readonly type: "SEEK"; readonly index: number }
  | { readonly type: "SET_SPEED"; readonly speed: PlaybackSpeed }
  | { readonly type: "RESET" }
  | { readonly type: "LOAD_TRACE"; readonly totalSteps: number };

export function clampStepIndex(index: number, totalSteps: number): number {
  if (totalSteps <= 0) {
    return 0;
  }
  return Math.min(totalSteps - 1, Math.max(0, Math.trunc(index)));
}

export function createInitialPlaybackState(
  totalSteps: number,
  speed: PlaybackSpeed = 1,
): PlaybackState {
  const safeTotal = Math.max(0, Math.trunc(totalSteps));
  return {
    status: safeTotal <= 1 ? "complete" : "idle",
    stepIndex: 0,
    totalSteps: safeTotal,
    speed,
  };
}

export function playbackReducer(
  state: PlaybackState,
  action: PlaybackAction,
): PlaybackState {
  switch (action.type) {
    case "PLAY": {
      if (state.totalSteps <= 1) {
        return { ...state, status: "complete" };
      }
      if (state.stepIndex >= state.totalSteps - 1) {
        return { ...state, stepIndex: 0, status: "playing" };
      }
      return { ...state, status: "playing" };
    }
    case "PAUSE": {
      if (state.status !== "playing") {
        return state;
      }
      return { ...state, status: "paused" };
    }
    // Timer-driven advance: unlike STEP_FORWARD, it stays in "playing".
    case "TICK": {
      if (state.status !== "playing") {
        return state;
      }
      const nextIndex = clampStepIndex(state.stepIndex + 1, state.totalSteps);
      const isAtEnd = nextIndex >= state.totalSteps - 1;
      return {
        ...state,
        stepIndex: nextIndex,
        status: isAtEnd ? "complete" : "playing",
      };
    }
    case "STEP_FORWARD": {
      if (state.totalSteps <= 0) {
        return state;
      }
      const nextIndex = clampStepIndex(state.stepIndex + 1, state.totalSteps);
      const isAtEnd = nextIndex >= state.totalSteps - 1;
      return {
        ...state,
        stepIndex: nextIndex,
        status: isAtEnd ? "complete" : "paused",
      };
    }
    case "STEP_BACK": {
      const nextIndex = clampStepIndex(state.stepIndex - 1, state.totalSteps);
      return {
        ...state,
        stepIndex: nextIndex,
        status: nextIndex === 0 ? "idle" : "paused",
      };
    }
    case "SEEK": {
      if (state.totalSteps <= 0) {
        return state;
      }
      const nextIndex = clampStepIndex(action.index, state.totalSteps);
      const status: PlaybackStatus =
        nextIndex >= state.totalSteps - 1
          ? "complete"
          : nextIndex === 0
            ? "idle"
            : "paused";
      return { ...state, stepIndex: nextIndex, status };
    }
    case "SET_SPEED": {
      return { ...state, speed: action.speed };
    }
    case "RESET": {
      return createInitialPlaybackState(state.totalSteps, state.speed);
    }
    case "LOAD_TRACE": {
      return createInitialPlaybackState(action.totalSteps, state.speed);
    }
  }
}
