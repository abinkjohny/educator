"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { ActivityTimelineVisualizer } from "@/components/labs/daa/activity-timeline-visualizer";
import { ComplexityExplorer } from "@/components/labs/daa/complexity-explorer";
import { KnapsackTableVisualizer } from "@/components/labs/daa/knapsack-table-visualizer";
import { MasterTheoremSolver } from "@/components/labs/daa/master-theorem-solver";
import { NQueensBoardVisualizer } from "@/components/labs/daa/nqueens-board-visualizer";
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
  ACTIVITY_PRESETS,
  DAA_TOPICS,
  KNAPSACK_PRESETS,
  activitySelectionDefinition,
  getDaaTopicBySlug,
  knapsack01Definition,
  nQueensDefinition,
  parseActivitiesInput,
  type ActivityItem,
  type ActivitySelectionState,
  type DaaAlgorithmMetadata,
  type DaaTopicSlug,
  type KnapsackState,
  type NQueensState,
} from "@/lib/algorithms/daa";
import { GREEDY_COUNTEREXAMPLE } from "@/lib/algorithms/daa/greedy";
import { cn } from "@/lib/cn";

function ParadigmStudyTabs({
  metadata,
  extraOverview,
}: {
  metadata: DaaAlgorithmMetadata;
  extraOverview?: ReactNode;
}) {
  const { mode } = useLearningMode();
  const items = [
    {
      id: "overview",
      label: "Everyday vs Exam",
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div
              className={cn(
                "space-y-2 rounded-lg border p-4",
                mode === "everyday"
                  ? "border-primary bg-primary-subtle"
                  : "border-border bg-surface-muted",
              )}
            >
              <Badge variant="primary">Everyday</Badge>
              <p className="text-sm leading-relaxed text-foreground">
                {metadata.everyday.summary}
              </p>
              <p className="text-xs text-foreground-secondary">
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
              <Badge variant="accent">Exam / Interview</Badge>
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
          {extraOverview}
        </div>
      ),
    },
    {
      id: "worked-example",
      label: "Worked Example",
      content: (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-foreground">
            {metadata.workedExample.title}
          </p>
          <p className="font-mono text-xs text-foreground-secondary">
            Input: {metadata.workedExample.inputLabel}
          </p>
          <p className="text-sm leading-relaxed text-foreground-secondary">
            {metadata.workedExample.summary}
          </p>
          <div className="inline-block rounded-md border-2 border-primary bg-primary-subtle px-3 py-1.5 font-mono text-sm font-semibold text-primary-text">
            {metadata.workedExample.finalAnswer}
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
                <TableHeaderCell>Best</TableHeaderCell>
                <TableHeaderCell>Average</TableHeaderCell>
                <TableHeaderCell>Worst</TableHeaderCell>
                <TableHeaderCell>Space</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono">{metadata.complexity.best}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.average}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.worst}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.space}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <p className="text-xs text-muted">
            <strong>Assumptions:</strong> {metadata.complexity.assumptions}
          </p>
          <div className="space-y-1.5 rounded-lg border border-border bg-surface-muted p-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground">
              Common Exam Mistakes
            </h4>
            <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
              {metadata.exam.commonMistakes.map((mistake) => (
                <li key={mistake}>{mistake}</li>
              ))}
            </ul>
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

function GreedyLabPanel() {
  const { mode } = useLearningMode();
  const initial = ACTIVITY_PRESETS[0].activities;
  const [activities, setActivities] = useState<readonly ActivityItem[]>(initial);
  const [rawInput, setRawInput] = useState(
    initial.map((a) => `${a.start}-${a.finish}`).join(", "),
  );
  const [error, setError] = useState<string | null>(null);

  const trace = useMemo(
    () => activitySelectionDefinition.run({ activities }),
    [activities],
  );
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  const columns: readonly TraceTableColumn<ActivitySelectionState>[] = useMemo(
    () => [
      {
        id: "label",
        header: "Action",
        render: (step) => <span className="font-medium text-foreground">{step.label}</span>,
      },
      {
        id: "selected",
        header: "Selected",
        render: (step) => (
          <span className="font-mono text-xs text-foreground-secondary">
            {step.state.selectedIds.join(", ") || "—"}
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

  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseActivitiesInput(rawInput);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError(null);
    setActivities(parsed.value);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Schedule Presets &amp; Custom Intervals</CardTitle>
          <CardDescription>
            Enter start-finish pairs (0–24), e.g. <code>1-4, 3-5, 5-7</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                size="sm"
                variant="outline"
                onClick={() => {
                  setActivities(preset.activities);
                  setRawInput(
                    preset.activities.map((a) => `${a.start}-${a.finish}`).join(", "),
                  );
                  setError(null);
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
          <form onSubmit={handleApply} className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              invalid={error !== null}
              aria-label="Custom activities input"
              placeholder="1-4, 3-5, 5-7"
            />
            <Button type="submit">Apply</Button>
          </form>
          {error ? (
            <p role="alert" className="text-xs font-medium text-error-text">
              {error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <ActivityTimelineVisualizer state={currentStep.state} />
          <Card>
            <CardContent className="p-4">
              <PlaybackControls
                playback={playback}
                ariaLabel="Activity Selection playback controls"
              />
            </CardContent>
          </Card>
        </div>
        <PseudocodePanel
          lines={activitySelectionDefinition.pseudocode}
          activeLine={currentStep.pseudocodeLine}
          title="Activity Selection Pseudocode"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Execution Trace Table</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-y-auto">
            <TraceTable
              steps={trace.steps}
              columns={columns}
              activeStepIndex={currentStep.index}
              caption="Activity Selection execution trace"
            />
          </div>
        </CardContent>
      </Card>

      <ParadigmStudyTabs
        metadata={activitySelectionDefinition.metadata}
        extraOverview={
          <div className="space-y-2 rounded-lg border border-warning bg-warning-subtle p-4 text-xs leading-relaxed text-warning-text">
            <p className="font-semibold">{GREEDY_COUNTEREXAMPLE.title}</p>
            <p>{GREEDY_COUNTEREXAMPLE.problem}</p>
            <p>{GREEDY_COUNTEREXAMPLE.greedyChoice}</p>
            <p>{GREEDY_COUNTEREXAMPLE.optimalChoice}</p>
            <p className="font-medium">{GREEDY_COUNTEREXAMPLE.takeaway}</p>
          </div>
        }
      />
    </div>
  );
}

function KnapsackLabPanel() {
  const { mode } = useLearningMode();
  const [presetId, setPresetId] = useState(KNAPSACK_PRESETS[0].id);
  const preset =
    KNAPSACK_PRESETS.find((p) => p.id === presetId) ?? KNAPSACK_PRESETS[0];

  const trace = useMemo(
    () =>
      knapsack01Definition.run({
        capacity: preset.capacity,
        items: preset.items,
      }),
    [preset],
  );
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  const columns: readonly TraceTableColumn<KnapsackState>[] = useMemo(
    () => [
      {
        id: "label",
        header: "Cell / Phase",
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
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Knapsack Presets</CardTitle>
          <CardDescription>
            Compare classic DP optimization, a case where Greedy fails, overweight
            items, and zero capacity.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {KNAPSACK_PRESETS.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={presetId === item.id ? "primary" : "outline"}
              onClick={() => setPresetId(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <KnapsackTableVisualizer state={currentStep.state} />
          <Card>
            <CardContent className="p-4">
              <PlaybackControls
                playback={playback}
                ariaLabel="0/1 Knapsack playback controls"
              />
            </CardContent>
          </Card>
        </div>
        <PseudocodePanel
          lines={knapsack01Definition.pseudocode}
          activeLine={currentStep.pseudocodeLine}
          title="0/1 Knapsack Pseudocode"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Execution Trace Table</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-y-auto">
            <TraceTable
              steps={trace.steps}
              columns={columns}
              activeStepIndex={currentStep.index}
              caption="0/1 Knapsack execution trace"
            />
          </div>
        </CardContent>
      </Card>

      <ParadigmStudyTabs metadata={knapsack01Definition.metadata} />
    </div>
  );
}

function NQueensLabPanel() {
  const { mode } = useLearningMode();
  const [n, setN] = useState(4);

  const trace = useMemo(() => nQueensDefinition.run({ n }), [n]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  const columns: readonly TraceTableColumn<NQueensState>[] = useMemo(
    () => [
      {
        id: "label",
        header: "Move",
        render: (step) => <span className="font-medium text-foreground">{step.label}</span>,
      },
      {
        id: "counts",
        header: "Nodes / Pruned",
        render: (step) => (
          <span className="tabular-nums font-mono text-muted">
            {step.state.visitedNodes} / {step.state.prunedBranches}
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
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Board Size (n × n)</CardTitle>
          <CardDescription>
            Choose n = 1..6. Notice n = 2 and n = 3 prove mathematically that 0
            solutions exist.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6].map((size) => (
            <Button
              key={size}
              size="sm"
              variant={n === size ? "primary" : "outline"}
              onClick={() => setN(size)}
            >
              n = {size}
              {size === 2 || size === 3 ? " (0 sol)" : ""}
            </Button>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <NQueensBoardVisualizer
            state={currentStep.state}
            totalSolutions={trace.result.totalSolutions}
          />
          <Card>
            <CardContent className="p-4">
              <PlaybackControls
                playback={playback}
                ariaLabel="N-Queens playback controls"
              />
            </CardContent>
          </Card>
        </div>
        <PseudocodePanel
          lines={nQueensDefinition.pseudocode}
          activeLine={currentStep.pseudocodeLine}
          title="N-Queens Pseudocode"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Execution Trace Table</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-y-auto">
            <TraceTable
              steps={trace.steps}
              columns={columns}
              activeStepIndex={currentStep.index}
              caption="N-Queens execution trace"
            />
          </div>
        </CardContent>
      </Card>

      <ParadigmStudyTabs metadata={nQueensDefinition.metadata} />
    </div>
  );
}

export function DaaLabWorkspace({ slug }: { slug: DaaTopicSlug }) {
  const { mode } = useLearningMode();
  const topic = getDaaTopicBySlug(slug);

  if (!topic) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {topic.name}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            {mode === "everyday" ? topic.everydaySummary : topic.examSummary}
          </p>
        </div>
        <LearningModeSwitcher />
      </div>

      <nav aria-label="DAA topics" className="flex flex-wrap items-center gap-2">
        {DAA_TOPICS.map((item) => {
          const active = item.slug === topic.slug;
          return (
            <Link
              key={item.slug}
              href={`/daa/${item.slug}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary-subtle text-primary-text"
                  : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
              )}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      {topic.slug === "complexity" ? (
        <ComplexityExplorer />
      ) : topic.slug === "greedy" ? (
        <GreedyLabPanel />
      ) : topic.slug === "dynamic-programming" ? (
        <KnapsackLabPanel />
      ) : topic.slug === "backtracking" ? (
        <NQueensLabPanel />
      ) : (
        <MasterTheoremSolver />
      )}
    </div>
  );
}
