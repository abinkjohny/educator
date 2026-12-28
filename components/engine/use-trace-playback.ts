"use client";

import { useCallback, useEffect, useReducer, useSyncExternalStore } from "react";
import {
  createInitialPlaybackState,
  getStepIntervalMs,
  playbackReducer,
  type PlaybackSpeed,
  type PlaybackState,
} from "@/lib/engine/playback";
import type { TraceStep } from "@/lib/engine/types";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export interface UseTracePlaybackReturn<TState> {
  readonly state: PlaybackState;
  readonly currentStep: TraceStep<TState> | undefined;
  readonly prefersReducedMotion: boolean;
  readonly play: () => void;
  readonly pause: () => void;
  readonly togglePlay: () => void;
  readonly stepForward: () => void;
  readonly stepBack: () => void;
  readonly seek: (index: number) => void;
  readonly setSpeed: (speed: PlaybackSpeed) => void;
  readonly reset: () => void;
}

export function useTracePlayback<TState>(
  steps: readonly TraceStep<TState>[],
  initialSpeed: PlaybackSpeed = 1,
): UseTracePlaybackReturn<TState> {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const [state, dispatch] = useReducer(
    playbackReducer,
    undefined,
    () => createInitialPlaybackState(steps.length, initialSpeed),
  );

  useEffect(() => {
    dispatch({ type: "LOAD_TRACE", totalSteps: steps.length });
  }, [steps]);

  useEffect(() => {
    if (state.status !== "playing") {
      return;
    }
    const intervalMs = prefersReducedMotion
      ? Math.max(getStepIntervalMs(state.speed), 350)
      : getStepIntervalMs(state.speed);
    const id = window.setInterval(() => {
      dispatch({ type: "STEP_FORWARD" });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [state.status, state.speed, prefersReducedMotion]);

  const play = useCallback(() => dispatch({ type: "PLAY" }), []);
  const pause = useCallback(() => dispatch({ type: "PAUSE" }), []);
  const togglePlay = useCallback(() => {
    dispatch({ type: state.status === "playing" ? "PAUSE" : "PLAY" });
  }, [state.status]);
  const stepForward = useCallback(() => dispatch({ type: "STEP_FORWARD" }), []);
  const stepBack = useCallback(() => dispatch({ type: "STEP_BACK" }), []);
  const seek = useCallback((index: number) => dispatch({ type: "SEEK", index }), []);
  const setSpeed = useCallback(
    (speed: PlaybackSpeed) => dispatch({ type: "SET_SPEED", speed }),
    [],
  );
  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  const currentStep =
    steps.length > 0
      ? steps[Math.min(state.stepIndex, steps.length - 1)]
      : undefined;

  return {
    state,
    currentStep,
    prefersReducedMotion,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBack,
    seek,
    setSpeed,
    reset,
  };
}
