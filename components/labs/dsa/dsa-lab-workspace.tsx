"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { ArrayBarVisualizer } from "@/components/labs/dsa/array-bar-visualizer";
import { BinarySearchVisualizer } from "@/components/labs/dsa/binary-search-visualizer";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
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
import { Input } from "@/components/ui/input";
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
  DSA_ALGORITHMS,
  DSA_PRESETS,
  getDsaAlgorithmBySlug,
  parseNumberArrayInput,
  parseTargetInput,
  type BinarySearchAlgorithmDefinition,
  type DsaAlgorithmMetadata,
  type DsaAlgorithmSlug,
  type SortingAlgorithmDefinition,
  type SortingState,
} from "@/lib/algorithms/dsa";
import type { BinarySearchState } from "@/lib/algorithms/dsa/binary-search";
import { cn } from "@/lib/cn";

export interface DsaLabWorkspaceProps {
  slug: DsaAlgorithmSlug;
}

function getDefaultValuesForSlug(slug: DsaAlgorithmSlug): number[] {
  const classic = DSA_PRESETS[0].values;
  if (slug === "binary-search") {
    return [...classic].sort((a, b) => a - b);
  }
  return [...classic];
}

function SortingLabPanel({
  definition,
  values,
}: {
  definition: SortingAlgorithmDefinition;
  values: readonly number[];
}) {
  const { mode } = useLearningMode();
  const trace = useMemo(() => definition.run({ values }), [definition, values]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  const columns: readonly TraceTableColumn<SortingState>[] = useMemo(
    () => [
      {
        id: "label",
        header: "Operation",
        render: (step) => <span className="font-medium text-foreground">{step.label}</span>,
      },
      {
        id: "array",
        header: "Array Snapshot",
        render: (step) => (
          <span className="tabular-nums font-mono text-foreground-secondary">
            [{step.state.array.join(", ")}]
          </span>
        ),
      },
      {
        id: "metrics",
        header: "Cmp / Writes",
        render: (step) => (
          <span className="tabular-nums font-mono text-muted">
            {step.state.metrics.comparisons} / {step.state.metrics.writes}
          </span>
        ),
      },
      {
        id: "why",
        header: mode === "everyday" ? "Everyday Note" : "Exam Note",
        render: (step) =>
          mode === "everyday" ? step.explanation.everyday : step.explanation.exam,
      },
    ],
    [mode],
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <ArrayBarVisualizer
            state={currentStep.state}
            label={`${definition.metadata.name} visualization`}
            isComplete={currentStep.isComplete}
          />
          <Card>
            <CardContent className="p-4">
              <PlaybackControls
                playback={playback}
                ariaLabel={`${definition.metadata.name} playback controls`}
              />
            </CardContent>
          </Card>
        </div>

        <PseudocodePanel
          lines={definition.pseudocode}
          activeLine={currentStep.pseudocodeLine}
          title={`${definition.metadata.name} Pseudocode`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Execution Trace Table</CardTitle>
          <CardDescription>
            Generated directly from the pure {definition.metadata.name} execution
            trace ({trace.steps.length} steps).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-y-auto">
            <TraceTable
              steps={trace.steps}
              columns={columns}
              activeStepIndex={currentStep.index}
              caption={`${definition.metadata.name} execution trace table`}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function BinarySearchLabPanel({
  definition,
  values,
  target,
  onSortAscending,
}: {
  definition: BinarySearchAlgorithmDefinition;
  values: readonly number[];
  target: number;
  onSortAscending: () => void;
}) {
  const { mode } = useLearningMode();
  const trace = useMemo(
    () => definition.run({ values, target }),
    [definition, values, target],
  );
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  const columns: readonly TraceTableColumn<BinarySearchState>[] = useMemo(
    () => [
      {
        id: "bounds",
        header: "lo / mid / hi",
        render: (step) => (
          <span className="tabular-nums font-mono text-foreground">
            {step.state.low} / {step.state.mid ?? "—"} / {step.state.high}
          </span>
        ),
      },
      {
        id: "label",
        header: "Check",
        render: (step) => <span className="font-medium text-foreground">{step.label}</span>,
      },
      {
        id: "why",
        header: mode === "everyday" ? "Everyday Note" : "Exam Note",
        render: (step) =>
          mode === "everyday" ? step.explanation.everyday : step.explanation.exam,
      },
    ],
    [mode],
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <BinarySearchVisualizer
            values={values}
            target={target}
            state={currentStep.state}
            onSortAscending={onSortAscending}
          />
          <Card>
            <CardContent className="p-4">
              <PlaybackControls
                playback={playback}
                ariaLabel="Binary Search playback controls"
              />
            </CardContent>
          </Card>
        </div>

        <PseudocodePanel
          lines={definition.pseudocode}
          activeLine={currentStep.pseudocodeLine}
          title="Binary Search Pseudocode"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Execution Trace Table</CardTitle>
          <CardDescription>
            Every probe shows the exact search window and invariant update (
            {trace.steps.length} steps).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-y-auto">
            <TraceTable
              steps={trace.steps}
              columns={columns}
              activeStepIndex={currentStep.index}
              caption="Binary Search execution trace table"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetadataTabs({ metadata }: { metadata: DsaAlgorithmMetadata }) {
  const { mode } = useLearningMode();

  const items = [
    {
      id: "overview",
      label: "Everyday vs Exam",
      content: (
        <div className="grid gap-4 md:grid-cols-2">
          <div
            className={cn(
              "space-y-2 rounded-lg border p-4",
              mode === "everyday"
                ? "border-primary bg-primary-subtle"
                : "border-border bg-surface-muted",
            )}
          >
            <div className="flex items-center gap-2">
              <Badge variant="primary">Everyday</Badge>
              {mode === "everyday" ? (
                <span className="text-xs font-medium text-primary-text">
                  Active mode
                </span>
              ) : null}
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {metadata.everyday.summary}
            </p>
            <p className="text-xs leading-relaxed text-foreground-secondary">
              <strong>Analogy:</strong> {metadata.everyday.analogy}
            </p>
          </div>

          <div
            className={cn(
              "space-y-2 rounded-lg border p-4",
              mode === "exam"
                ? "border-primary bg-primary-subtle"
                : "border-border bg-surface-muted",
            )}
          >
            <div className="flex items-center gap-2">
              <Badge variant="accent">Exam / Interview</Badge>
              {mode === "exam" ? (
                <span className="text-xs font-medium text-primary-text">
                  Active mode
                </span>
              ) : null}
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {metadata.exam.formalDefinition}
            </p>
            <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
              {metadata.exam.properties.map((prop) => (
                <li key={prop}>{prop}</li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "worked-example",
      label: "Worked Example",
      content: (
        <div className="space-y-3">
          <div className="text-sm font-semibold text-foreground">
            {metadata.workedExample.title}
          </div>
          <p className="font-mono text-xs text-foreground-secondary">
            Input: {metadata.workedExample.inputLabel}
          </p>
          <p className="text-sm leading-relaxed text-foreground-secondary">
            {metadata.workedExample.summary}
          </p>
          <div className="inline-block rounded-md border-2 border-primary bg-primary-subtle px-3 py-1.5 font-mono text-sm font-semibold text-primary-text">
            Final answer: {metadata.workedExample.finalAnswer}
          </div>
        </div>
      ),
    },
    {
      id: "complexity",
      label: "Complexity & Mistakes",
      content: (
        <div className="space-y-4">
          <Table aria-label={`${metadata.name} complexity table`}>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Best Time</TableHeaderCell>
                <TableHeaderCell>Average Time</TableHeaderCell>
                <TableHeaderCell>Worst Time</TableHeaderCell>
                <TableHeaderCell>Aux Space</TableHeaderCell>
                <TableHeaderCell>Data Structure</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono">{metadata.complexity.best}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.average}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.worst}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.space}</TableCell>
                <TableCell>{metadata.dataStructure}</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <p className="text-xs leading-relaxed text-muted">
            <strong>Assumptions:</strong> {metadata.complexity.assumptions}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-3">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                Common Exam Mistakes
              </h4>
              <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
                {metadata.exam.commonMistakes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-3">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                Guarantees &amp; Applications
              </h4>
              {metadata.completeness ? (
                <p className="text-xs text-foreground-secondary">
                  <strong>Complete:</strong>{" "}
                  {metadata.completeness.value === true ? "Yes" : String(metadata.completeness.value)}{" "}
                  — {metadata.completeness.assumptions}
                </p>
              ) : null}
              {metadata.optimality ? (
                <p className="text-xs text-foreground-secondary">
                  <strong>Optimal:</strong>{" "}
                  {metadata.optimality.value === true ? "Yes" : "No"} —{" "}
                  {metadata.optimality.assumptions}
                </p>
              ) : null}
              <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
                {metadata.exam.applications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "python",
      label: "Python Template",
      content: (
        <div className="space-y-2">
          <p className="text-xs text-muted">
            Read-only reference template. Educator never executes user-submitted
            Python code.
          </p>
          <CodeBlock
            code={metadata.pythonTemplate ?? ""}
            language="python"
            title={`${metadata.slug}.py`}
          />
        </div>
      ),
    },
    {
      id: "quiz",
      label: "Practice Quiz",
      content: (
        <PracticeQuiz
          key={metadata.slug}
          questions={metadata.practiceQuestions}
          algorithmName={metadata.name}
        />
      ),
    },
  ];

  return (
    <Tabs
      key={metadata.slug}
      items={items}
      ariaLabel={`${metadata.name} study sections`}
    />
  );
}

export function DsaLabWorkspace({ slug }: DsaLabWorkspaceProps) {
  const entry = getDsaAlgorithmBySlug(slug);
  const { mode } = useLearningMode();
  const initialValues = getDefaultValuesForSlug(slug);

  const [values, setValues] = useState<number[]>(initialValues);
  const [rawArray, setRawArray] = useState<string>(initialValues.join(", "));
  const [arrayError, setArrayError] = useState<string | null>(null);

  const [target, setTarget] = useState<number>(DSA_PRESETS[0].defaultTarget);
  const [rawTarget, setRawTarget] = useState<string>(
    String(DSA_PRESETS[0].defaultTarget),
  );
  const [targetError, setTargetError] = useState<string | null>(null);

  if (!entry) {
    return null;
  }

  const metadata = entry.definition.metadata;
  const isSearch = entry.category === "searching";

  const handleApplyInput = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedValues = parseNumberArrayInput(rawArray);
    if (!parsedValues.ok) {
      setArrayError(parsedValues.error);
      return;
    }
    setArrayError(null);

    if (isSearch) {
      const parsedTarget = parseTargetInput(rawTarget);
      if (!parsedTarget.ok) {
        setTargetError(parsedTarget.error);
        return;
      }
      setTargetError(null);
      setTarget(parsedTarget.value);
    }

    setValues(parsedValues.value);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = DSA_PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }
    const nextValues = isSearch
      ? [...preset.values].sort((a, b) => a - b)
      : [...preset.values];
    setValues(nextValues);
    setRawArray(nextValues.join(", "));
    setArrayError(null);
    if (isSearch) {
      setTarget(preset.defaultTarget);
      setRawTarget(String(preset.defaultTarget));
      setTargetError(null);
    }
  };

  const handleSortAscending = () => {
    const sorted = [...values].sort((a, b) => a - b);
    setValues(sorted);
    setRawArray(sorted.join(", "));
    setArrayError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">DSA Lab · M4</Badge>
            <Badge variant="neutral">
              {isSearch ? "Searching" : "Sorting"}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {metadata.name}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            {mode === "everyday"
              ? metadata.everyday.summary
              : metadata.exam.formalDefinition}
          </p>
        </div>
        <LearningModeSwitcher />
      </div>

      <nav
        aria-label="DSA algorithms"
        className="flex flex-wrap items-center gap-2"
      >
        {DSA_ALGORITHMS.map((item) => {
          const active = item.slug === entry.slug;
          return (
            <Link
              key={item.slug}
              href={`/dsa/${item.slug}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary-subtle text-primary-text"
                  : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
              )}
            >
              {item.definition.metadata.name}
            </Link>
          );
        })}
      </nav>

      <Card>
        <CardHeader>
          <CardTitle>Input &amp; Edge-Case Presets</CardTitle>
          <CardDescription>
            Choose a curated preset or enter up to 16 integers separated by
            commas or spaces.
            {isSearch ? " Presets are auto-sorted for Binary Search." : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {DSA_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                size="sm"
                variant="outline"
                onClick={() => handleSelectPreset(preset.id)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <form
            onSubmit={handleApplyInput}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <label className="flex-1 space-y-1 text-xs font-medium text-foreground-secondary">
              <span>Array integers (e.g., 38, 12, -4, 0, 29)</span>
              <Input
                value={rawArray}
                invalid={arrayError !== null}
                onChange={(event) => setRawArray(event.target.value)}
                aria-label="Custom array input"
                placeholder="38, 12, 45, 7, 29"
              />
            </label>

            {isSearch ? (
              <label className="space-y-1 text-xs font-medium text-foreground-secondary sm:w-32">
                <span>Target</span>
                <Input
                  value={rawTarget}
                  invalid={targetError !== null}
                  onChange={(event) => setRawTarget(event.target.value)}
                  aria-label="Search target input"
                  placeholder="29"
                />
              </label>
            ) : null}

            <Button type="submit" size="md">
              Apply
            </Button>
          </form>

          {arrayError ? (
            <p role="alert" className="text-xs font-medium text-error-text">
              {arrayError}
            </p>
          ) : null}
          {targetError ? (
            <p role="alert" className="text-xs font-medium text-error-text">
              {targetError}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {entry.category === "sorting" ? (
        <SortingLabPanel definition={entry.definition} values={values} />
      ) : (
        <BinarySearchLabPanel
          definition={entry.definition}
          values={values}
          target={target}
          onSortAscending={handleSortAscending}
        />
      )}

      <MetadataTabs metadata={metadata} />
    </div>
  );
}
