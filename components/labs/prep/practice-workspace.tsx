"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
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
import { CodeBlock } from "@/components/ui/code-block";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import {
  REVISION_MATRIX,
  UNIFIED_QUIZ_QUESTIONS,
  scoreQuizAttempt,
} from "@/lib/prep";
import { cn } from "@/lib/cn";

export function PracticeWorkspace() {
  const [trackFilter, setTrackFilter] = useState("all");
  const trackRef = useRef<HTMLSelectElement>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [matrixTrack, setMatrixTrack] = useState("all");

  const filteredQuestions = useMemo(
    () =>
      UNIFIED_QUIZ_QUESTIONS.filter((q) => {
        if (trackFilter !== "all" && q.track !== trackFilter) return false;
        if (categoryFilter !== "all" && q.category !== categoryFilter) return false;
        return true;
      }),
    [trackFilter, categoryFilter],
  );

  const score = useMemo(
    () => scoreQuizAttempt(filteredQuestions, answers),
    [filteredQuestions, answers],
  );

  const filteredMatrix = useMemo(
    () =>
      REVISION_MATRIX.filter(
        (row) => matrixTrack === "all" || row.track === matrixTrack,
      ),
    [matrixTrack],
  );

  const tabs = [
    {
      id: "quizzes",
      label: `Practice Quizzes (${UNIFIED_QUIZ_QUESTIONS.length})`,
      content: (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-border bg-surface-muted p-3">
            <div className="flex flex-wrap gap-3">
              <label className="space-y-1 text-xs font-medium text-foreground">
                Track
                <Select
                  ref={trackRef}
                  aria-label="Quiz track filter"
                  value={trackFilter}
                  onChange={(e) => setTrackFilter(e.target.value)}
                >
                  <option value="all">All tracks</option>
                  <option value="dsa">DSA</option>
                  <option value="daa">DAA</option>
                  <option value="smps">AI: SMPS</option>
                  <option value="shell">Linux Shell</option>
                </Select>
              </label>
              <label className="space-y-1 text-xs font-medium text-foreground">
                Category
                <Select
                  aria-label="Quiz category filter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All categories</option>
                  <option value="mcq">MCQ</option>
                  <option value="conceptual">Conceptual</option>
                  <option value="tracing">Tracing</option>
                  <option value="complexity">Complexity</option>
                  <option value="exam">Exam</option>
                  <option value="interview">Interview</option>
                </Select>
              </label>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <Badge variant={score.answered > 0 && score.accuracyPct >= 70 ? "success" : "primary"}>
                Score: {score.correct} / {score.answered} ({score.accuracyPct}%)
              </Badge>
              <Button size="sm" variant="ghost" onClick={() => setAnswers({})}>
                Reset answers
              </Button>
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <EmptyState
              onClear={() => {
                setTrackFilter("all");
                setCategoryFilter("all");
                trackRef.current?.focus();
              }}
            >
              No questions match these filters.
            </EmptyState>
          ) : null}
          <div className="space-y-4">
            {filteredQuestions.map((question, idx) => {
              const pick = answers[question.id];
              return (
                <fieldset
                  key={question.id}
                  className="space-y-3 rounded-lg border border-border bg-surface-muted p-4"
                >
                  <legend className="px-1 text-sm font-semibold text-foreground">
                    Q{idx + 1}. {question.prompt}
                  </legend>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="neutral">{question.track.toUpperCase()}</Badge>
                    <Badge variant="accent">{question.category}</Badge>
                    <span className="text-xs text-muted">{question.source}</span>
                  </div>
                  <div className="space-y-2">
                    {question.options.map((opt, optIdx) => {
                      const isPicked = pick === optIdx;
                      const isRight = optIdx === question.correctIndex;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          aria-pressed={isPicked}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [question.id]: optIdx }))
                          }
                          className={cn(
                            "w-full cursor-pointer rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                            isPicked && isRight
                              ? "border-success bg-success-subtle text-success-text"
                              : isPicked
                                ? "border-error bg-error-subtle text-error-text"
                                : "border-border bg-surface text-foreground hover:bg-surface-muted",
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-medium">{opt.label}</span>
                            {isPicked ? (
                              <Badge variant={isRight ? "success" : "error"}>
                                {isRight ? "Correct" : "Incorrect"}
                              </Badge>
                            ) : null}
                          </div>
                          {pick !== undefined && (isPicked || isRight) ? (
                            <p className="mt-1 text-xs">{opt.explanation}</p>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: "matrix",
      label: `Revision Matrix (${REVISION_MATRIX.length})`,
      content: (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label className="w-48 space-y-1 text-xs font-medium text-foreground">
              Filter by track
              <Select
                aria-label="Revision matrix track filter"
                value={matrixTrack}
                onChange={(e) => setMatrixTrack(e.target.value)}
              >
                <option value="all">All tracks</option>
                <option value="dsa">DSA</option>
                <option value="daa">DAA</option>
                <option value="smps">AI: SMPS</option>
              </Select>
            </label>
          </div>
          <p className="max-w-3xl text-xs text-foreground-secondary">
            <strong>Complete</strong> means that it finds an answer whenever there is one.{" "}
            <strong>Optimal</strong> means that it finds the best one. For sorting and searching,
            it means that no method based on comparisons grows more slowly in the worst case.{" "}
            <strong>N/A</strong> means that the question doesn&apos;t apply, for example because
            every valid coloring is equally good.
          </p>
          <Table aria-label="Algorithm revision matrix">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Algorithm</TableHeaderCell>
                <TableHeaderCell>Track</TableHeaderCell>
                <TableHeaderCell>Time (Best / Avg / Worst)</TableHeaderCell>
                <TableHeaderCell>Space</TableHeaderCell>
                <TableHeaderCell>Complete / Optimal</TableHeaderCell>
                <TableHeaderCell>Data Structure</TableHeaderCell>
                <TableHeaderCell>Common Pitfall</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredMatrix.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium text-foreground">
                    <Link href={row.labHref} className="text-primary-text hover:underline">
                      {row.algorithm}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant="neutral">{row.track.toUpperCase()}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {row.timeBest} / {row.timeAverage} / {row.timeWorst}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{row.space}</TableCell>
                  <TableCell className="text-xs">
                    {row.completeness} / {row.optimality}
                  </TableCell>
                  <TableCell className="text-xs">{row.dataStructure}</TableCell>
                  <TableCell className="text-xs text-muted">{row.pitfalls}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ),
    },
    {
      id: "python",
      label: "Python Templates",
      content: (
        <div className="space-y-4">
          <p className="text-xs text-muted">
            Read-only Python reference implementations sourced directly from the lab modules. Educator never executes arbitrary user-submitted Python code.
          </p>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {REVISION_MATRIX.map((row) => (
              <Card key={row.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">{row.algorithm}</CardTitle>
                    <Badge variant="neutral">{row.track.toUpperCase()}</Badge>
                  </div>
                  <CardDescription>
                    Time: {row.timeWorst} · Space: {row.space}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <CodeBlock
                    code={row.pythonTemplate}
                    language="python"
                    title={`${row.id}.py`}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Practice Quizzes &amp; Revision Matrix"
        summary={
          <ModeText
            everyday="Drill concepts gently with plain-English feedback for every answer choice, plus a quick cheat-sheet comparing every algorithm."
            exam="Cross-track exam/interview quiz bank, live Revision Matrix aggregated from all 33 implemented algorithms, and read-only Python templates."
          />
        }
      />

      <Tabs items={tabs} ariaLabel="Practice preparation sections" />
    </div>
  );
}
