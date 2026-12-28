"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { generateBinarySearchTrace } from "@/lib/preview/binary-search";

const SAMPLE_ARRAY = [4, 11, 18, 25, 34, 42, 57, 68, 79] as const;
const TARGET_OPTIONS = [57, 18, 42, 31] as const;

export function InteractivePreview() {
  const { mode } = useLearningMode();
  const [target, setTarget] = useState<number>(57);
  const [stepIndex, setStepIndex] = useState(0);

  const trace = useMemo(
    () => generateBinarySearchTrace(SAMPLE_ARRAY, target),
    [target],
  );
  const current = trace[Math.min(stepIndex, trace.length - 1)];

  const handleTargetChange = (nextTarget: number) => {
    setTarget(nextTarget);
    setStepIndex(0);
  };

  return (
    <div
      aria-label="Interactive Binary Search preview"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-foreground">
            Live Preview · Binary Search
          </p>
          <p className="text-xs text-muted">
            Real trace execution · Target:{" "}
            <strong className="font-mono text-foreground">{target}</strong>
          </p>
        </div>
        <LearningModeSwitcher compact />
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted">Find:</span>
          {TARGET_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => handleTargetChange(value)}
              aria-pressed={target === value}
              className={[
                "cursor-pointer rounded-md border px-2 py-1 font-mono font-medium transition-colors",
                target === value
                  ? "border-primary bg-primary-subtle text-primary-text"
                  : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted",
              ].join(" ")}
            >
              {value}
            </button>
          ))}
        </div>

        <div
          className="grid grid-cols-9 gap-1.5"
          role="list"
          aria-label="Sorted array cells"
        >
          {SAMPLE_ARRAY.map((value, idx) => {
            const isEliminated = idx < current.low || idx > current.high;
            const isMid = current.mid === idx;
            const isFound = isMid && current.outcome === "found";

            let cellStyle =
              "border border-[var(--ed-viz-default-border)] bg-[var(--ed-viz-default-bg)] text-[var(--ed-viz-default-fg)]";
            let marker = "";
            if (isFound) {
              cellStyle =
                "border-2 border-[var(--ed-viz-path-border)] bg-[var(--ed-viz-path-bg)] text-[var(--ed-viz-path-fg)]";
              marker = "HIT";
            } else if (isMid) {
              cellStyle =
                "border-2 border-[var(--ed-viz-current-border)] bg-[var(--ed-viz-current-bg)] text-[var(--ed-viz-current-fg)]";
              marker = "MID";
            } else if (isEliminated) {
              cellStyle =
                "ed-viz-pattern-visited border border-dashed border-[var(--ed-viz-visited-border)] bg-[var(--ed-viz-visited-bg)] text-[var(--ed-viz-visited-fg)] opacity-65";
              marker = "SKIP";
            }

            return (
              <div
                key={value}
                role="listitem"
                className={`flex flex-col items-center justify-center rounded-lg px-1 py-2 text-center transition-colors ${cellStyle}`}
              >
                <span className="tabular-nums font-mono text-xs font-semibold sm:text-sm">
                  {value}
                </span>
                <span className="text-[10px] leading-tight opacity-85">
                  {marker || `[${idx}]`}
                </span>
              </div>
            );
          })}
        </div>

        <div className="rounded-lg border border-border bg-surface-muted p-3 text-xs leading-relaxed text-foreground-secondary">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <Badge
              variant={
                current.outcome === "found"
                  ? "success"
                  : current.outcome === "not_found"
                    ? "error"
                    : "primary"
              }
            >
              {mode === "everyday" ? "Everyday" : "Exam / Interview"}
            </Badge>
            <span className="tabular-nums font-mono text-muted">
              Step {stepIndex + 1} / {trace.length}
            </span>
          </div>
          <p>{mode === "everyday" ? current.everyday : current.exam}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              disabled={stepIndex === 0}
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Prev</span>
            </Button>
            <Button
              size="sm"
              onClick={() =>
                setStepIndex((prev) => Math.min(trace.length - 1, prev + 1))
              }
              disabled={stepIndex >= trace.length - 1}
            >
              <span>Next Step</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setStepIndex(0)}
            disabled={stepIndex === 0}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
