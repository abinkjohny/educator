"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { PracticeQuestion } from "@/lib/algorithms/dsa/types";

export interface PracticeQuizProps {
  questions: readonly PracticeQuestion[];
  algorithmName: string;
}

export function PracticeQuiz({ questions, algorithmName }: PracticeQuizProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Test your understanding of {algorithmName}. Every option includes an
        explanation so you learn why answers are right or wrong.
      </p>

      {questions.map((question, qIndex) => {
        const chosenIndex = selected[question.id];
        const isAnswered = chosenIndex !== undefined;
        const isCorrect = chosenIndex === question.correctIndex;
        const revealAll = showAll[question.id] === true;

        return (
          <fieldset
            key={question.id}
            className="space-y-3 rounded-lg border border-border bg-surface-muted p-4"
          >
            <legend className="px-1 text-sm font-semibold text-foreground">
              Q{qIndex + 1}. {question.prompt}
            </legend>

            <div className="space-y-2">
              {question.options.map((option, optIndex) => {
                const isSelected = chosenIndex === optIndex;
                const isRightOption = optIndex === question.correctIndex;
                const showFeedback = isSelected || revealAll;

                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelected((prev) => ({
                        ...prev,
                        [question.id]: optIndex,
                      }))
                    }
                    className={cn(
                      "w-full cursor-pointer rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                      isSelected && isRightOption
                        ? "border-success bg-success-subtle text-success-text"
                        : isSelected && !isRightOption
                          ? "border-error bg-error-subtle text-error-text"
                          : revealAll && isRightOption
                            ? "border-success bg-success-subtle text-success-text"
                            : "border-border bg-surface text-foreground hover:bg-surface-muted",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium">{option.label}</span>
                      {isSelected ? (
                        <Badge variant={isRightOption ? "success" : "error"}>
                          {isRightOption ? "Correct" : "Incorrect"}
                        </Badge>
                      ) : revealAll && isRightOption ? (
                        <Badge variant="success">Answer</Badge>
                      ) : null}
                    </div>
                    {showFeedback ? (
                      <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                        {option.explanation}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {isAnswered ? (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {!isCorrect && !revealAll ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setShowAll((prev) => ({ ...prev, [question.id]: true }))
                    }
                  >
                    Explain all options
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSelected((prev) => {
                      const next = { ...prev };
                      delete next[question.id];
                      return next;
                    });
                    setShowAll((prev) => ({ ...prev, [question.id]: false }));
                  }}
                >
                  Reset question
                </Button>
              </div>
            ) : null}
          </fieldset>
        );
      })}
    </div>
  );
}
