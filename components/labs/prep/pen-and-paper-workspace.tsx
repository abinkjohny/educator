"use client";

import Link from "next/link";
import { useState } from "react";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { ModeText } from "@/components/learning/mode-text";
import { PageHeader } from "@/components/shell/page-header";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { PEN_AND_PAPER_EXAMPLES } from "@/lib/prep";
import { cn } from "@/lib/cn";

export function PenAndPaperWorkspace() {
  const [selectedId, setSelectedId] = useState(PEN_AND_PAPER_EXAMPLES[0].id);
  const [revealedCount, setRevealedCount] = useState(1);
  const [hideAndPractice, setHideAndPractice] = useState(false);

  const example =
    PEN_AND_PAPER_EXAMPLES.find((e) => e.id === selectedId) ??
    PEN_AND_PAPER_EXAMPLES[0];

  const firstSnapshot = example.rows[0].snapshot;
  const columns = typeof firstSnapshot === "string" ? ["State Snapshot"] : Object.keys(firstSnapshot);
  const grouped = example.rows.some((row) => row.endStepNumber !== undefined);

  const selectExample = (id: string) => {
    setSelectedId(id);
    setRevealedCount(1);
    setHideAndPractice(false);
  };

  const visibleCount = hideAndPractice ? 0 : Math.min(revealedCount, example.rows.length);
  const allRevealed = !hideAndPractice && visibleCount >= example.rows.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pen &amp; Paper Worked Examples"
        summary={
          <ModeText
            everyday="Walk step by step through notebook-style worked solutions synced directly to real algorithm runs."
            exam="Practice reconstructing exact exam-ready trace tables, intermediate invariants, and boxed final answers without live animation."
          />
        }
      />

      <nav
        aria-label="Pen and Paper topics"
        className="flex flex-wrap items-center gap-2"
      >
        {PEN_AND_PAPER_EXAMPLES.map((item) => {
          const active = item.id === example.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectExample(item.id)}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "border-primary bg-primary-subtle text-primary-text"
                  : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
              )}
            >
              {item.title}
            </button>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>What is it?</CardTitle>
              <Badge variant="primary">{example.track.toUpperCase()}</Badge>
            </div>
            <CardDescription>{example.whatIsIt}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-foreground-secondary">
            <p>
              <strong className="text-foreground">Everyday analogy:</strong>{" "}
              {example.analogy}
            </p>
            <p>
              <strong className="text-foreground">Problem:</strong>{" "}
              {example.problemStatement}
            </p>
            <Link
              href={example.labHref}
              className="inline-block pt-1 text-xs font-semibold text-primary-text hover:underline"
            >
              Open interactive lab →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How to Draw It on Paper</CardTitle>
            <CardDescription>Follow these steps during an exam or interview.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-foreground-secondary">
            <ol className="list-decimal space-y-1 pl-4">
              {example.drawingInstructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="rounded-lg border border-border bg-surface-muted p-3">
              <p className="mb-1 font-semibold text-foreground">Common Mistakes</p>
              <ul className="list-disc space-y-1 pl-4">
                {example.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Trace Table</CardTitle>
              <CardDescription>
                Showing {visibleCount} / {example.rows.length} rows from the live trace.
                {grouped && " Each item row groups the updates for capacities 0 through W."}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="primary"
                disabled={allRevealed}
                onClick={() => {
                  setHideAndPractice(false);
                  setRevealedCount(Math.min(example.rows.length, visibleCount + 1));
                }}
              >
                Reveal next step
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setHideAndPractice(false);
                  setRevealedCount(example.rows.length);
                }}
              >
                Reveal all
              </Button>
              <Button
                size="sm"
                variant={hideAndPractice ? "primary" : "ghost"}
                aria-pressed={hideAndPractice}
                onClick={() => {
                  setRevealedCount(1);
                  setHideAndPractice(!hideAndPractice);
                }}
              >
                {hideAndPractice ? "Exit practice mode" : "Hide & practice"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {hideAndPractice ? (
            <div className="rounded-lg border border-dashed border-border-strong bg-surface-muted p-6 text-center text-sm text-muted">
              Trace hidden so you can solve <strong>{example.problemStatement}</strong> on paper first. Click <strong>Reveal next step</strong> when ready to check your work!
            </div>
          ) : (
            <Table aria-label={`${example.title} trace table`}>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>Action</TableHeaderCell>
                  {columns.map((column) => (
                    <TableHeaderCell key={column}>{column}</TableHeaderCell>
                  ))}
                  <TableHeaderCell>Note</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {example.rows.slice(0, visibleCount).map((row) => (
                  <TableRow key={row.stepNumber}>
                    <TableCell className="font-mono whitespace-nowrap">
                      {row.stepNumber}{row.endStepNumber && `–${row.endStepNumber}`}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{row.action}</TableCell>
                    {columns.map((column) => (
                      <TableCell key={column} className="font-mono text-xs">
                        {typeof row.snapshot === "string" ? row.snapshot : row.snapshot[column]}
                      </TableCell>
                    ))}
                    <TableCell className="text-xs text-foreground-secondary">{row.note}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {allRevealed ? (
            <div className="inline-block rounded-lg border-2 border-primary bg-primary-subtle px-4 py-2 text-sm font-bold text-primary-text">
              Final Answer: {example.finalAnswer}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Check Yourself</CardTitle>
        </CardHeader>
        <CardContent>
          <PracticeQuiz
            key={example.id}
            questions={[example.practiceQuestion]}
            algorithmName={example.title}
          />
        </CardContent>
      </Card>
    </div>
  );
}
