"use client";

import { useMemo, useState, type FormEvent } from "react";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { ModeBadge } from "@/components/learning/mode-text";
import { MathFormula } from "@/components/math/math-formula";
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
import {
  MASTER_THEOREM_NON_APPLICABLE,
  MASTER_THEOREM_QUESTIONS,
  MASTER_THEOREM_WORKED_EXAMPLE,
  solveMasterTheorem,
  type MasterTheoremInput,
} from "@/lib/algorithms/daa/master-theorem";
import {
  MASTER_THEOREM_PRESETS,
  parseBoundedFiniteNumber,
} from "@/lib/algorithms/daa/presets";

export function MasterTheoremSolver() {
  const { mode } = useLearningMode();
  const [params, setParams] = useState<MasterTheoremInput>({
    a: 2,
    b: 2,
    d: 1,
    k: 0,
  });
  const [rawA, setRawA] = useState("2");
  const [rawB, setRawB] = useState("2");
  const [rawD, setRawD] = useState("1");
  const [rawK, setRawK] = useState("0");
  const [error, setError] = useState<string | null>(null);

  const solution = useMemo(() => solveMasterTheorem(params), [params]);

  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const aRes = parseBoundedFiniteNumber(rawA, "a", 1, 64);
    if (!aRes.ok) {
      setError(aRes.error);
      return;
    }
    const bRes = parseBoundedFiniteNumber(rawB, "b", 1.01, 64);
    if (!bRes.ok) {
      setError(bRes.error);
      return;
    }
    const dRes = parseBoundedFiniteNumber(rawD, "d", 0, 12);
    if (!dRes.ok) {
      setError(dRes.error);
      return;
    }
    const kRes = parseBoundedFiniteNumber(rawK, "k", 0, 6, true);
    if (!kRes.ok) {
      setError(kRes.error);
      return;
    }
    setError(null);
    setParams({ a: aRes.value, b: bRes.value, d: dRes.value, k: kRes.value });
  };

  const applyPreset = (id: string) => {
    const preset = MASTER_THEOREM_PRESETS.find((item) => item.id === id);
    if (!preset) return;
    setError(null);
    setRawA(String(preset.a));
    setRawB(String(preset.b));
    setRawD(String(preset.d));
    setRawK(String(preset.k));
    setParams({ a: preset.a, b: preset.b, d: preset.d, k: preset.k });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Interactive Master Theorem Solver</CardTitle>
          <CardDescription>
            Solve divide-and-conquer recurrences of the form{" "}
            <MathFormula tex="T(n) = aT(n/b) + \Theta(n^d \log^k n)" />.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {MASTER_THEOREM_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                size="sm"
                variant="outline"
                onClick={() => applyPreset(preset.id)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <form
            onSubmit={handleApply}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
          >
            <label className="space-y-1 text-xs font-medium text-foreground-secondary">
              <span>a (subproblems, ≥ 1)</span>
              <Input
                value={rawA}
                onChange={(e) => setRawA(e.target.value)}
                aria-label="Parameter a"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground-secondary">
              <span>b (divisor, &gt; 1)</span>
              <Input
                value={rawB}
                onChange={(e) => setRawB(e.target.value)}
                aria-label="Parameter b"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground-secondary">
              <span>d (power of n, ≥ 0)</span>
              <Input
                value={rawD}
                onChange={(e) => setRawD(e.target.value)}
                aria-label="Parameter d"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground-secondary">
              <span>k (power of log n, int ≥ 0)</span>
              <Input
                value={rawK}
                onChange={(e) => setRawK(e.target.value)}
                aria-label="Parameter k"
              />
            </label>
            <Button type="submit">Solve</Button>
          </form>

          {error ? (
            <p role="alert" className="text-xs font-medium text-error-text">
              {error}
            </p>
          ) : null}

          <div className="space-y-4 rounded-xl border border-border bg-surface-muted p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant={solution.valid ? "primary" : "error"}>
                {solution.caseLabel}
              </Badge>
              <span className="font-mono text-xs text-muted">
                c* = log<sub>b</sub>(a) {solution.criticalExponentLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-border bg-surface p-3 text-center">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Recurrence
                </p>
                <MathFormula tex={solution.recurrenceTex} display />
              </div>
              <div className="rounded-lg border-2 border-primary bg-primary-subtle p-3 text-center">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-primary-text">
                  Closed-Form Solution
                </p>
                <MathFormula tex={`T(n) = ${solution.resultTex}`} display />
              </div>
            </div>

            {solution.boundaryNote ? (
              <p className="rounded-lg border border-warning bg-warning-subtle p-3 text-xs leading-relaxed text-warning-text">
                <strong>Close to the boundary:</strong> {solution.boundaryNote}
              </p>
            ) : null}

            {solution.regularityNote ? (
              <p className="text-xs text-foreground-secondary">
                <strong>Regularity check:</strong> {solution.regularityNote}
              </p>
            ) : null}

            <ModeBadge />
            <ol className="space-y-3">
              {solution.steps.map((step) => (
                <li
                  key={step.title}
                  className="space-y-1.5 rounded-lg border border-border bg-surface p-3 text-sm"
                >
                  <p className="font-semibold text-foreground">{step.title}</p>
                  <p className="text-xs leading-relaxed text-foreground-secondary">
                    {mode === "everyday" ? step.everyday : step.exam}
                  </p>
                  {step.tex ? (
                    <MathFormula tex={step.tex} display className="text-xs" />
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Conditions &amp; Limitations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-foreground-secondary">
            <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed">
              {solution.limitations.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Non-Applicable Gap Example</CardTitle>
            <CardDescription>
              When standard Master Theorem cannot classify a recurrence
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs leading-relaxed text-foreground-secondary">
            <MathFormula tex={MASTER_THEOREM_NON_APPLICABLE.exampleTex} display />
            <p>{MASTER_THEOREM_NON_APPLICABLE.reason}</p>
            <MathFormula tex={MASTER_THEOREM_NON_APPLICABLE.answerTex} display />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{MASTER_THEOREM_WORKED_EXAMPLE.title}</CardTitle>
          <CardDescription className="font-mono text-xs">
            {MASTER_THEOREM_WORKED_EXAMPLE.inputLabel}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-foreground-secondary">
          <p>{MASTER_THEOREM_WORKED_EXAMPLE.summary}</p>
          <div className="inline-block rounded-md border-2 border-primary bg-primary-subtle px-3 py-1.5 font-mono text-sm font-semibold text-primary-text">
            {MASTER_THEOREM_WORKED_EXAMPLE.finalAnswer}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Practice Quiz</CardTitle>
        </CardHeader>
        <CardContent>
          <PracticeQuiz
            questions={MASTER_THEOREM_QUESTIONS}
            algorithmName="Master Theorem"
          />
        </CardContent>
      </Card>
    </div>
  );
}
