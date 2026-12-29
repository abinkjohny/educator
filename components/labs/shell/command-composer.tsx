"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  COMPOSER_COMMANDS,
  COMPOSER_FLAGS,
  COMPOSER_OPERATORS,
  getCwdPathChips,
  safeQuoteLiteral,
  type VfsState,
} from "@/lib/shell";

export interface CommandComposerProps {
  vfs: VfsState;
  draft: string;
  onAppendToken: (token: string) => void;
  onClearDraft: () => void;
  onRunDraft: () => void;
}

export function CommandComposer({
  vfs,
  draft,
  onAppendToken,
  onClearDraft,
  onRunDraft,
}: CommandComposerProps) {
  const [literalText, setLiteralText] = useState("");
  const pathChips = getCwdPathChips(vfs);

  const handleInsertLiteral = () => {
    const trimmed = literalText.trim();
    if (!trimmed) return;
    onAppendToken(safeQuoteLiteral(trimmed));
    setLiteralText("");
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Click-to-Build Command Composer</CardTitle>
        <CardDescription>
          Click blocks below to assemble valid commands safely before pressing Run.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Commands
          </p>
          <div className="flex flex-wrap gap-1.5">
            {COMPOSER_COMMANDS.map((chip) => (
              <Button
                key={chip.token}
                size="sm"
                variant="outline"
                title={chip.description}
                onClick={() => onAppendToken(chip.token)}
                className="font-mono text-xs"
              >
                {chip.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              Flags
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COMPOSER_FLAGS.map((chip) => (
                <Button
                  key={chip.token}
                  size="sm"
                  variant="ghost"
                  title={chip.description}
                  onClick={() => onAppendToken(chip.token)}
                  className="border border-border font-mono text-xs"
                >
                  {chip.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              Pipes &amp; Redirection
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COMPOSER_OPERATORS.map((chip) => (
                <Button
                  key={chip.token}
                  size="sm"
                  variant="ghost"
                  title={chip.description}
                  onClick={() => onAppendToken(chip.token)}
                  className="border border-primary/40 font-mono text-xs text-primary-text"
                >
                  {chip.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Current Folder Paths ({vfs.cwd})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {pathChips.map((chip) => (
              <Button
                key={chip.token}
                size="sm"
                variant="outline"
                onClick={() => onAppendToken(chip.token)}
                className="font-mono text-xs"
              >
                {chip.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Input
            aria-label="Quoted text or filename"
            placeholder='Add text or name (e.g. Review BFS)'
            value={literalText}
            onChange={(e) => setLiteralText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleInsertLiteral();
              }
            }}
            className="max-w-xs font-mono text-xs"
          />
          <Button size="sm" variant="outline" onClick={handleInsertLiteral}>
            Add quoted text
          </Button>
          <Button size="sm" variant="ghost" onClick={onClearDraft} disabled={!draft}>
            Clear line
          </Button>
          <Button size="sm" variant="primary" onClick={onRunDraft} disabled={!draft.trim()}>
            Run composed
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
