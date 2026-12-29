"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  SHELL_MISSIONS,
  evaluateMission,
  type ShellHistoryEntry,
  type VfsState,
} from "@/lib/shell";

export interface MissionPanelProps {
  vfs: VfsState;
  history: readonly ShellHistoryEntry[];
  mode: "everyday" | "exam";
  onInsertCommand: (cmd: string) => void;
}

export function MissionPanel({
  vfs,
  history,
  mode,
  onInsertCommand,
}: MissionPanelProps) {
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const completedCount = SHELL_MISSIONS.filter((m) =>
    evaluateMission(m, vfs, history),
  ).length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Guided Missions</CardTitle>
            <CardDescription>
              Step-by-step practice challenges with live filesystem verification.
            </CardDescription>
          </div>
          <Badge variant={completedCount === SHELL_MISSIONS.length ? "success" : "primary"}>
            {completedCount} / {SHELL_MISSIONS.length} Completed
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {SHELL_MISSIONS.map((mission) => {
          const done = evaluateMission(mission, vfs, history);
          const showHint = hintsOpen[mission.id] === true;
          return (
            <div
              key={mission.id}
              className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-surface-muted p-3 text-xs"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-foreground">{mission.title}</span>
                  <Badge variant={done ? "success" : "neutral"}>
                    {done ? "Completed" : "Pending"}
                  </Badge>
                </div>
                <p className="leading-relaxed text-foreground-secondary">{mission.prompt}</p>
                {showHint ? (
                  <p className="rounded border border-border bg-surface p-2 text-muted">
                    {mode === "everyday" ? mission.hint : mission.examConcept}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setHintsOpen((prev) => ({ ...prev, [mission.id]: !prev[mission.id] }))
                  }
                >
                  {showHint ? "Hide hint" : mode === "everyday" ? "Show hint" : "Exam concept"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onInsertCommand(mission.referenceCommand)}
                >
                  Insert example
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
