"use client";

import { useRef, type KeyboardEvent } from "react";
import { BookOpen, GraduationCap } from "lucide-react";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { cn } from "@/lib/cn";
import type { LearningMode } from "@/lib/learning-mode";

interface ModeOption {
  value: LearningMode;
  label: string;
  shortLabel: string;
  icon: typeof BookOpen;
}

const MODE_OPTIONS: readonly ModeOption[] = [
  { value: "everyday", label: "Everyday", shortLabel: "Everyday", icon: BookOpen },
  {
    value: "exam",
    label: "Exam / Interview",
    shortLabel: "Exam",
    icon: GraduationCap,
  },
];

export interface LearningModeSwitcherProps {
  compact?: boolean;
  className?: string;
}

export function LearningModeSwitcher({
  compact = false,
  className,
}: LearningModeSwitcherProps) {
  const { mode, mounted, setMode } = useLearningMode();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeMode = mounted ? mode : "everyday";

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % MODE_OPTIONS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + MODE_OPTIONS.length) % MODE_OPTIONS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = MODE_OPTIONS.length - 1;
    }
    if (nextIndex === -1) {
      return;
    }
    event.preventDefault();
    const nextOption = MODE_OPTIONS[nextIndex];
    setMode(nextOption.value);
    buttonRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Explanation depth"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-muted p-0.5",
        className,
      )}
    >
      {MODE_OPTIONS.map(({ value, label, shortLabel, icon: Icon }, index) => {
        const isSelected = activeMode === value;
        return (
          <button
            key={value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => setMode(value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
              isSelected
                ? "bg-surface text-foreground shadow-sm"
                : "text-muted hover:text-foreground",
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{compact ? shortLabel : label}</span>
          </button>
        );
      })}
    </div>
  );
}
