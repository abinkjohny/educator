"use client";

import { useMemo, useState } from "react";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { ModeText } from "@/components/learning/mode-text";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import {
  ASYMPTOTIC_NOTATIONS,
  COMPLEXITY_CASE_COMPARISON,
  COMPLEXITY_CLASSES,
  COMPLEXITY_QUESTIONS,
  COMPLEXITY_WORKED_EXAMPLE,
  evaluateAllComplexities,
  evaluateComplexityLog10,
  type ComplexityClass,
} from "@/lib/algorithms/daa/complexity";

const N_PRESETS = [5, 10, 20, 50, 100] as const;

const STROKE_VAR: Record<ComplexityClass["colorTokenKey"], string> = {
  success: "var(--ed-viz-success-border)",
  path: "var(--ed-viz-path-border)",
  start: "var(--ed-viz-start-border)",
  frontier: "var(--ed-viz-frontier-border)",
  current: "var(--ed-viz-current-border)",
  warning: "var(--ed-warning)",
  conflict: "var(--ed-viz-conflict-border)",
  failure: "var(--ed-viz-failure-border)",
};

const SVG_W = 640;
const SVG_H = 260;
const PAD_L = 48;
const PAD_R = 92;
const PAD_T = 20;
const PAD_B = 34;

export function ComplexityExplorer() {
  const { mode } = useLearningMode();
  const [n, setN] = useState<number>(16);

  const evaluations = useMemo(() => evaluateAllComplexities(n), [n]);

  const chartData = useMemo(() => {
    const plotW = SVG_W - PAD_L - PAD_R;
    const plotH = SVG_H - PAD_T - PAD_B;
    const maxLog = Math.max(
      2,
      Math.min(18, evaluateComplexityLog10("quadratic", Math.max(10, n)) + 3),
    );
    const sampleCount = Math.min(24, Math.max(2, n));
    const xs = Array.from({ length: sampleCount }, (_, idx) => {
      if (sampleCount === 2) return idx === 0 ? 1 : n;
      return 1 + (idx * (n - 1)) / (sampleCount - 1);
    });

    const lines = COMPLEXITY_CLASSES.map((cls) => {
      const points = xs.map((xVal) => {
        const logY = Math.min(maxLog, Math.max(0, evaluateComplexityLog10(cls.id, xVal)));
        const x = PAD_L + ((xVal - 1) / Math.max(1, n - 1)) * plotW;
        const y = PAD_T + plotH - (logY / maxLog) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const lastPt = points[points.length - 1].split(",");
      return {
        cls,
        polyline: points.join(" "),
        endX: Number(lastPt[0]),
        endY: Number(lastPt[1]),
      };
    });

    return { plotW, plotH, maxLog, lines };
  }, [n]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ASYMPTOTIC_NOTATIONS.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-base">
                <span>{item.name}</span>
                <MathFormula tex={item.symbolTex} className="text-primary-text" />
              </CardTitle>
              <div className="pt-1">
                <MathFormula tex={item.formalTex} display className="text-xs" />
              </div>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-foreground-secondary">
              <ModeText everyday={item.everyday} exam={item.exam} />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Human-Scale Growth Comparison</CardTitle>
              <CardDescription>
                Log-scale chart (capped visually at 10^{Math.round(chartData.maxLog)} ops)
                and exact/estimated operation counts assuming 10⁹ operations/sec.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {N_PRESETS.map((presetN) => (
                <Button
                  key={presetN}
                  size="sm"
                  variant={n === presetN ? "primary" : "outline"}
                  onClick={() => setN(presetN)}
                >
                  n = {presetN}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="complexity-n-slider"
              className="text-sm font-medium text-foreground"
            >
              Input size n ={" "}
              <span className="tabular-nums font-mono text-primary-text">{n}</span>
            </label>
            <input
              id="complexity-n-slider"
              type="range"
              min={1}
              max={100}
              value={n}
              aria-label="Input size n"
              onChange={(event) => setN(Number(event.target.value))}
              className="min-w-40 flex-1 cursor-pointer accent-[var(--ed-primary)]"
            />
          </div>

          <ScrollArea
            label="Growth curves"
            className="rounded-lg border border-border bg-surface-muted p-3"
          >
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              role="img"
              aria-label={`Log-scale growth curves for 8 complexity classes up to n=${n}`}
              className="h-auto w-full min-w-[520px]"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = PAD_T + chartData.plotH * (1 - frac);
                const exp = Math.round(chartData.maxLog * frac);
                return (
                  <g key={frac}>
                    <line
                      x1={PAD_L}
                      y1={y}
                      x2={PAD_L + chartData.plotW}
                      y2={y}
                      stroke="var(--ed-border)"
                      strokeDasharray={frac === 0 ? undefined : "3 3"}
                    />
                    <text
                      x={PAD_L - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--ed-muted)"
                    >
                      10^{exp}
                    </text>
                  </g>
                );
              })}

              <line
                x1={PAD_L}
                y1={PAD_T}
                x2={PAD_L}
                y2={PAD_T + chartData.plotH}
                stroke="var(--ed-border-strong)"
              />

              <text
                x={PAD_L + chartData.plotW / 2}
                y={SVG_H - 8}
                textAnchor="middle"
                fontSize={11}
                fill="var(--ed-muted)"
              >
                Input size (n = 1 … {n})
              </text>

              {chartData.lines.map(({ cls, polyline, endX, endY }) => (
                <g key={cls.id}>
                  <polyline
                    points={polyline}
                    fill="none"
                    stroke={STROKE_VAR[cls.colorTokenKey]}
                    strokeWidth={2.2}
                    strokeDasharray={cls.strokeDasharray}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={endX}
                    cy={endY}
                    r={3.2}
                    fill={STROKE_VAR[cls.colorTokenKey]}
                  />
                </g>
              ))}
            </svg>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground-secondary">
              {COMPLEXITY_CLASSES.map((cls) => (
                <span key={cls.id} className="inline-flex items-center gap-1.5">
                  <svg width="24" height="8" aria-hidden="true">
                    <line
                      x1="0"
                      y1="4"
                      x2="24"
                      y2="4"
                      stroke={STROKE_VAR[cls.colorTokenKey]}
                      strokeWidth="2.5"
                      strokeDasharray={cls.strokeDasharray}
                    />
                  </svg>
                  <span className="font-mono font-medium text-foreground">
                    {cls.label}
                  </span>
                </span>
              ))}
            </div>
          </ScrollArea>

          <Table aria-label={`Complexity comparison at n=${n}`}>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Class</TableHeaderCell>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Ops at n = {n}</TableHeaderCell>
                <TableHeaderCell>Est. Time (10⁹/s)</TableHeaderCell>
                <TableHeaderCell>
                  {mode === "everyday" ? "Everyday Example" : "Exam / CS Example"}
                </TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {COMPLEXITY_CLASSES.map((cls, idx) => {
                const evalRow = evaluations[idx];
                return (
                  <TableRow key={cls.id}>
                    <TableCell>
                      <MathFormula tex={cls.tex} />
                    </TableCell>
                    <TableCell className="text-foreground-secondary">
                      {cls.everydayName}
                    </TableCell>
                    <TableCell className="tabular-nums font-mono text-xs">
                      {evalRow.opsLabel}
                    </TableCell>
                    <TableCell>
                      <Badge variant={evalRow.tractable ? "success" : "warning"}>
                        {evalRow.humanTimeLabel}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-foreground-secondary">
                      {mode === "everyday" ? cls.everydayExample : cls.examExample}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {COMPLEXITY_CASE_COMPARISON.map((item) => (
          <Card key={item.caseName}>
            <CardHeader>
              <CardTitle className="text-base">{item.caseName}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-foreground-secondary">
              <ModeText everyday={item.everyday} exam={item.exam} />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{COMPLEXITY_WORKED_EXAMPLE.title}</CardTitle>
          <CardDescription className="font-mono text-xs">
            {COMPLEXITY_WORKED_EXAMPLE.inputLabel}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-foreground-secondary">
          <p>{COMPLEXITY_WORKED_EXAMPLE.summary}</p>
          <div className="inline-block rounded-md border-2 border-primary bg-primary-subtle px-3 py-1.5 font-mono text-sm font-semibold text-primary-text">
            {COMPLEXITY_WORKED_EXAMPLE.finalAnswer}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Practice Quiz</CardTitle>
        </CardHeader>
        <CardContent>
          <PracticeQuiz
            questions={COMPLEXITY_QUESTIONS}
            algorithmName="Asymptotic Complexity"
          />
        </CardContent>
      </Card>
    </div>
  );
}
