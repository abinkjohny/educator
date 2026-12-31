"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { ActivityTimelineVisualizer } from "@/components/labs/daa/activity-timeline-visualizer";
import { ComplexityExplorer } from "@/components/labs/daa/complexity-explorer";
import { KnapsackTableVisualizer } from "@/components/labs/daa/knapsack-table-visualizer";
import { MasterTheoremSolver } from "@/components/labs/daa/master-theorem-solver";
import { NQueensBoardVisualizer } from "@/components/labs/daa/nqueens-board-visualizer";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { CommonMistakes, ComplexityTable, LabStudyTabs } from "@/components/labs/lab-study-tabs";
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

const DAA_NAV: readonly AlgorithmNavItem[] = DAA_TOPICS.map(({ slug, name }) => ({
  slug,
  name,
  href: `/daa/${slug}`,
}));

const GREEDY_COLUMNS: readonly TraceTableColumn<ActivitySelectionState>[] = [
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
];

const KNAPSACK_COLUMNS: readonly TraceTableColumn<KnapsackState>[] = [
  {
    id: "label",
    header: "Cell / Phase",
    render: (step) => <span className="font-medium text-foreground">{step.label}</span>,
  },
];

const QUEENS_COLUMNS: readonly TraceTableColumn<NQueensState>[] = [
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
];

function DaaStudyTabs({
  metadata,
  overviewNote,
}: {
  metadata: DaaAlgorithmMetadata;
  overviewNote?: ReactNode;
}) {
  return (
    <LabStudyTabs
      metadata={metadata}
      pythonFile={`${metadata.slug}.py`}
      overviewNote={overviewNote}
      complexity={{
        label: "Complexity & Mistakes",
        content: (
          <div className="space-y-4">
            <ComplexityTable metadata={metadata} />
            <p className="text-xs text-muted">
              <strong>Assumptions:</strong> {metadata.complexity.assumptions}
            </p>
            <CommonMistakes metadata={metadata} />
          </div>
        ),
      }}
    />
  );
}

function GreedyLabPanel() {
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
    <LabLayout
      name="Activity Selection"
      steps={trace.steps}
      currentStep={currentStep}
      playback={playback}
      pseudocode={activitySelectionDefinition.pseudocode}
      columns={GREEDY_COLUMNS}
      trace="below"
      controls={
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
            <p className="text-sm text-foreground-secondary">
              {ACTIVITY_PRESETS.find((preset) => preset.activities === activities)?.description ??
                "Your own activities."}
            </p>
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
      }
      visual={<ActivityTimelineVisualizer state={currentStep.state} />}
      studyTabs={
        <DaaStudyTabs
          metadata={activitySelectionDefinition.metadata}
          overviewNote={
            <div className="space-y-2 rounded-lg border border-warning bg-warning-subtle p-4 text-xs leading-relaxed text-warning-text">
              <p className="font-semibold">{GREEDY_COUNTEREXAMPLE.title}</p>
              <p>{GREEDY_COUNTEREXAMPLE.problem}</p>
              <p>{GREEDY_COUNTEREXAMPLE.greedyChoice}</p>
              <p>{GREEDY_COUNTEREXAMPLE.optimalChoice}</p>
              <p className="font-medium">{GREEDY_COUNTEREXAMPLE.takeaway}</p>
            </div>
          }
        />
      }
    />
  );
}

function KnapsackLabPanel() {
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

  return (
    <LabLayout
      name="0/1 Knapsack"
      steps={trace.steps}
      currentStep={currentStep}
      playback={playback}
      pseudocode={knapsack01Definition.pseudocode}
      columns={KNAPSACK_COLUMNS}
      trace="below"
      controls={
        <Card>
          <CardHeader>
            <CardTitle>Knapsack Presets</CardTitle>
            <CardDescription>
              {preset.description}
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
      }
      visual={<KnapsackTableVisualizer state={currentStep.state} />}
      studyTabs={<DaaStudyTabs metadata={knapsack01Definition.metadata} />}
    />
  );
}

function NQueensLabPanel() {
  const [n, setN] = useState(4);

  const trace = useMemo(() => nQueensDefinition.run({ n }), [n]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  return (
    <LabLayout
      name="N-Queens"
      steps={trace.steps}
      currentStep={currentStep}
      playback={playback}
      pseudocode={nQueensDefinition.pseudocode}
      columns={QUEENS_COLUMNS}
      trace="below"
      controls={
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
      }
      visual={
        <NQueensBoardVisualizer
          state={currentStep.state}
          totalSolutions={trace.result.totalSolutions}
        />
      }
      studyTabs={<DaaStudyTabs metadata={nQueensDefinition.metadata} />}
    />
  );
}

export function DaaLabWorkspace({ slug }: { slug: DaaTopicSlug }) {
  const topic = getDaaTopicBySlug(slug);

  if (!topic) {
    return null;
  }

  return (
    <LabPage
      title={topic.name}
      everyday={topic.everydaySummary}
      exam={topic.examSummary}
      nav={<AlgorithmNav label="DAA topics" items={DAA_NAV} current={topic.slug} />}
    >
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
    </LabPage>
  );
}
