"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useScrollable } from "@/components/ui/scroll-area";
import type { ShellHistoryEntry } from "@/lib/shell";

export interface TerminalPanelProps {
  cwd: string;
  draft: string;
  onDraftChange: (value: string) => void;
  entries: readonly ShellHistoryEntry[];
  historyCommands: readonly string[];
  mode: "everyday" | "exam";
  onSubmitCommand: (raw: string) => void;
  onClearTranscript: () => void;
}

export function TerminalPanel({
  cwd,
  draft,
  onDraftChange,
  entries,
  historyCommands,
  mode,
  onSubmitCommand,
  onClearTranscript,
}: TerminalPanelProps) {
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const outputRef = useRef<HTMLDivElement>(null);
  const outputScrollable = useScrollable(outputRef);
  const latest = entries.length > 0 ? entries[entries.length - 1] : null;

  // Entries are only added when the learner runs a command, so this shows the
  // result without moving the output while they read further up.
  useLayoutEffect(() => {
    const output = outputRef.current;
    if (output) output.scrollTop = output.scrollHeight;
  }, [entries]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSubmitCommand(draft);
    setHistoryIdx(-1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (historyCommands.length === 0) return;
      const nextIdx =
        historyIdx === -1
          ? historyCommands.length - 1
          : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      onDraftChange(historyCommands[nextIdx]);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= historyCommands.length) {
        setHistoryIdx(-1);
        onDraftChange("");
      } else {
        setHistoryIdx(nextIdx);
        onDraftChange(historyCommands[nextIdx]);
      }
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Sandboxed Terminal</CardTitle>
            <CardDescription>
              Browser-only simulation — zero host OS execution or real filesystem access.
            </CardDescription>
          </div>
          <Button size="sm" variant="ghost" onClick={onClearTranscript}>
            Clear output
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          ref={outputRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          tabIndex={outputScrollable ? 0 : undefined}
          className="max-h-72 min-h-[190px] space-y-3 overflow-y-auto -outline-offset-2! rounded-xl border border-border bg-surface-muted p-4 font-mono text-xs"
        >
          {entries.length === 0 ? (
            <p className="text-muted">
              Type <strong className="text-foreground">help</strong> or click blocks in the
              Command Composer below to get started.
            </p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-primary-text">
                    student@educator:{entry.cwdBefore}$
                  </span>
                  <span className="text-foreground">{entry.raw}</span>
                  {entry.blocked ? (
                    <Badge variant="error">Blocked</Badge>
                  ) : !entry.ok ? (
                    <Badge variant="warning">Error</Badge>
                  ) : null}
                </div>
                {entry.stdout ? (
                  <pre className="whitespace-pre-wrap break-words text-foreground-secondary">
                    {entry.stdout}
                  </pre>
                ) : null}
                {entry.stderr ? (
                  <pre className="whitespace-pre-wrap break-words text-error-text">
                    {entry.stderr}
                  </pre>
                ) : null}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="shell-command-input"
            className="font-mono text-xs font-semibold text-primary-text"
          >
            {cwd}$
          </label>
          <Input
            id="shell-command-input"
            aria-label="Shell command input"
            value={draft}
            onChange={(e) => {
              onDraftChange(e.target.value);
              setHistoryIdx(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command (e.g. ls -la, tree, grep -n ERROR logs/study.log)"
            className="min-w-[220px] flex-1 font-mono text-xs"
          />
          <Button type="submit" size="sm" variant="primary">
            Run
          </Button>
        </form>

        {latest ? (
          <div className="rounded-lg border border-border bg-surface p-3 text-xs">
            <div className="mb-1 flex items-center gap-2">
              <Badge variant={mode === "everyday" ? "primary" : "accent"}>
                {mode === "everyday" ? "Everyday" : "Exam / Interview"}
              </Badge>
              <span className="font-semibold text-foreground">Instant Explanation</span>
            </div>
            <p className="leading-relaxed text-foreground-secondary">
              {mode === "everyday"
                ? latest.explanation.everyday
                : latest.explanation.exam}
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
