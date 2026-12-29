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

  it("keeps playing on each timer tick until the last step", () => {
    let state = playbackReducer(createInitialPlaybackState(4), { type: "PLAY" });

    state = playbackReducer(state, { type: "TICK" });
    expect(state).toMatchObject({ status: "playing", stepIndex: 1 });
    state = playbackReducer(state, { type: "TICK" });
    expect(state).toMatchObject({ status: "playing", stepIndex: 2 });
    state = playbackReducer(state, { type: "TICK" });
    expect(state).toMatchObject({ status: "complete", stepIndex: 3 });
  });

  it("ignores ticks unless playing, and pauses when stepped by hand", () => {
    const idle = createInitialPlaybackState(4);
    expect(playbackReducer(idle, { type: "TICK" })).toBe(idle);

    const playing = playbackReducer(idle, { type: "PLAY" });
    const stepped = playbackReducer(playing, { type: "STEP_FORWARD" });
    expect(stepped).toMatchObject({ status: "paused", stepIndex: 1 });
    expect(playbackReducer(stepped, { type: "TICK" })).toBe(stepped);
  });
});
