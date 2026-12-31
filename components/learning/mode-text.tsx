"use client";

import type { ReactNode } from "react";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { Badge } from "@/components/ui/badge";

/** Names the current explanation depth. */
export function ModeBadge({ className }: { className?: string }) {
  const { mode } = useLearningMode();
  return (
    <Badge variant={mode === "everyday" ? "primary" : "accent"} className={className}>
      {mode === "everyday" ? "Everyday" : "Exam / Interview"}
    </Badge>
  );
}

/** Text that changes with the explanation depth, after a badge that names the depth. */
export function ModeText({ everyday, exam }: { everyday: ReactNode; exam: ReactNode }) {
  const { mode } = useLearningMode();
  return (
    <>
      <ModeBadge className="mr-1.5" /> {mode === "everyday" ? everyday : exam}
    </>
  );
}
