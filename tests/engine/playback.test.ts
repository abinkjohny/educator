import { describe, expect, it } from "vitest";
import {
  clampStepIndex,
  createInitialPlaybackState,
  getStepIntervalMs,
  playbackReducer,
} from "@/lib/engine/playback";

describe("M3 playback reducer", () => {
  it("clamps indices safely and calculates speed intervals", () => {
    expect(clampStepIndex(-4, 5)).toBe(0);
    expect(clampStepIndex(10, 5)).toBe(4);
    expect(clampStepIndex(2.9, 5)).toBe(2);
    expect(clampStepIndex(3, 0)).toBe(0);
    expect(getStepIntervalMs(2)).toBeLessThan(getStepIntervalMs(1));
    expect(getStepIntervalMs(0.5)).toBeGreaterThan(getStepIntervalMs(1));
  });

  it("keeps playing between ticks and ignores ticks after completion", () => {
    const initial = createInitialPlaybackState(3);
    const playing = playbackReducer(initial, { type: "PLAY" });
    const middle = playbackReducer(playing, { type: "TICK" });
    expect(middle).toMatchObject({ stepIndex: 1, status: "playing" });
    const end = playbackReducer(middle, { type: "TICK" });
    expect(end).toMatchObject({ stepIndex: 2, status: "complete" });
    expect(playbackReducer(end, { type: "TICK" })).toBe(end);
  });

  it.each([
    { type: "PAUSE" },
    { type: "STEP_FORWARD" },
    { type: "STEP_BACK" },
    { type: "SEEK", index: 3 },
    { type: "RESET" },
  ] as const)("ignores queued ticks after $type", (action) => {
    const playing = { ...createInitialPlaybackState(5), stepIndex: 2, status: "playing" } as const;
    const stopped = playbackReducer(playing, action);
    expect(stopped.status).not.toBe("playing");
    expect(playbackReducer(stopped, { type: "TICK" })).toBe(stopped);
  });

  it("handles play, pause, step, seek, replay, speed, reset, and trace reload", () => {
    let state = createInitialPlaybackState(4);
    expect(state).toEqual({ status: "idle", stepIndex: 0, totalSteps: 4, speed: 1 });

    state = playbackReducer(state, { type: "PLAY" });
    expect(state.status).toBe("playing");

    state = playbackReducer(state, { type: "PAUSE" });
    expect(state.status).toBe("paused");

    state = playbackReducer(state, { type: "STEP_FORWARD" });
    expect(state.stepIndex).toBe(1);
    expect(state.status).toBe("paused");

    state = playbackReducer(state, { type: "SEEK", index: 99 });
    expect(state.stepIndex).toBe(3);
    expect(state.status).toBe("complete");

    // Playing from the end replays from step 0.
    state = playbackReducer(state, { type: "PLAY" });
    expect(state.stepIndex).toBe(0);
    expect(state.status).toBe("playing");

    state = playbackReducer(state, { type: "SET_SPEED", speed: 2 });
    expect(state.speed).toBe(2);

    state = playbackReducer(state, { type: "RESET" });
    expect(state.stepIndex).toBe(0);
    expect(state.status).toBe("idle");
    expect(state.speed).toBe(2);

    state = playbackReducer(state, { type: "LOAD_TRACE", totalSteps: 1 });
    expect(state.totalSteps).toBe(1);
    expect(state.status).toBe("complete");
  });
});
