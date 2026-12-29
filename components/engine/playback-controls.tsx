"use client";

import type { KeyboardEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/cn";
import { canUseShortcut } from "@/lib/keyboard";
import {
  PLAYBACK_SPEEDS,
  type PlaybackSpeed,
} from "@/lib/engine/playback";
import type { UseTracePlaybackReturn } from "@/components/engine/use-trace-playback";

export interface PlaybackControlsProps<TState> {
  playback: UseTracePlaybackReturn<TState>;
  ariaLabel?: string;
  showNarration?: boolean;
  showSpeed?: boolean;
  compact?: boolean;
  className?: string;
}

export function PlaybackControls<TState>({
  playback,
  ariaLabel = "Algorithm playback controls",
  showNarration = true,
  showSpeed = true,
  compact = false,
  className,
}: PlaybackControlsProps<TState>) {
  const { mode } = useLearningMode();
  const {
    state,
    currentStep,
    prefersReducedMotion,
    togglePlay,
    stepForward,
    stepBack,
    seek,
    setSpeed,
    reset,
  } = playback;

  const isPlaying = state.status === "playing";
  const maxIndex = Math.max(0, state.totalSteps - 1);
  const canStepBack = state.stepIndex > 0;
  const canStepForward = state.stepIndex < maxIndex;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canUseShortcut(event)) {
      return;
    }

    if (event.key === " ") {
      event.preventDefault();
      togglePlay();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepForward();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepBack();
    } else if (event.key === "Home") {
      event.preventDefault();
      reset();
    } else if (event.key === "End") {
      event.preventDefault();
      seek(maxIndex);
    }
  };

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      // Focusable by click, so the shortcuts work without adding a tab stop.
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className={cn("space-y-3", className)}
    >
      {showNarration && currentStep ? (
        <div
          aria-live="polite"
          className="rounded-lg border border-border bg-surface-muted p-3 text-xs leading-relaxed text-foreground-secondary"
        >
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <Badge variant={currentStep.isComplete ? "success" : "primary"}>
              {mode === "everyday" ? "Everyday" : "Exam / Interview"}
            </Badge>
            <span className="tabular-nums font-mono text-muted">
              Step {state.stepIndex + 1} / {Math.max(1, state.totalSteps)}
            </span>
          </div>
          <p>
            {mode === "everyday"
              ? currentStep.explanation.everyday
              : currentStep.explanation.exam}
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          onClick={reset}
          disabled={!canStepBack && state.status !== "playing"}
          aria-label="Reset playback"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {!compact ? <span>Reset</span> : null}
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={stepBack}
          disabled={!canStepBack}
          aria-label="Previous step"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </Button>

        <Button
          size="sm"
          onClick={togglePlay}
          disabled={state.totalSteps <= 1}
          aria-label={
            isPlaying
              ? "Pause playback"
              : state.status === "complete"
                ? "Replay playback"
                : "Play playback"
          }
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isPlaying ? "Pause" : state.status === "complete" ? "Replay" : "Play"}</span>
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={stepForward}
          disabled={!canStepForward}
          aria-label="Next step"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>

        {state.totalSteps > 1 ? (
          <input
            type="range"
            min={0}
            max={maxIndex}
            value={state.stepIndex}
            aria-label="Trace step scrubber"
            aria-valuetext={`Step ${state.stepIndex + 1} of ${state.totalSteps}`}
            onChange={(event) => seek(Number(event.target.value))}
            className="min-w-28 flex-1 cursor-pointer accent-[var(--ed-primary)]"
          />
        ) : null}

        {showSpeed ? (
          <label className="inline-flex items-center gap-1.5 text-xs text-muted">
            <span className="sr-only">Playback speed</span>
            <Select
              aria-label="Playback speed"
              value={String(state.speed)}
              onChange={(event) =>
                setSpeed(Number(event.target.value) as PlaybackSpeed)
              }
              className="h-8 w-20 px-2 text-xs"
            >
              {PLAYBACK_SPEEDS.map((speed) => (
                <option key={speed} value={String(speed)}>
                  {speed}x
                </option>
              ))}
            </Select>
          </label>
        ) : null}
      </div>

      {prefersReducedMotion ? (
        <p className="text-[11px] text-muted">
          Reduced motion enabled — playback steps cleanly without rapid animation.
        </p>
      ) : null}
    </div>
  );
}
