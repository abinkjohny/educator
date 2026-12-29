"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { AndOrGraphVisualizer } from "@/components/labs/smps/advanced/and-or-graph-visualizer";
import { BlocksWorldVisualizer } from "@/components/labs/smps/advanced/blocks-world-visualizer";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import {
  AND_OR_PRESETS,
  BLOCKS_WORLD_PRESETS,
  PLANNING_NAV_ITEMS,
  aoStarDefinition,
  goalStackPlanningDefinition,
  type AoStarState,
  type GoalStackState,
  type PlanningSlug,
} from "@/lib/algorithms/smps/advanced/planning";
import { cn } from "@/lib/cn";

export interface PlanningWorkspaceProps {
  slug: PlanningSlug;
}

export function PlanningWorkspace({ slug }: PlanningWorkspaceProps) {
  if (slug === "ao-star") {
    return <AoStarView />;
  }
  return <BlocksWorldView />;
}

function AoStarView() {
  const { mode } = useLearningMode();
  const [presetId, setPresetId] = useState(AND_OR_PRESETS[0].id);
  const preset = AND_OR_PRESETS.find((p) => p.id === presetId) ?? AND_OR_PRESETS[0];
  const trace = useMemo(() => aoStarDefinition.run(preset), [preset]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];
  const metadata = aoStarDefinition.metadata;

  const columns: readonly TraceTableColumn<AoStarState>[] = useMemo(
    () => [
      { id: "label", header: "Action", render: (s) => <span className="font-medium text-foreground">{s.label}</span> },
      { id: "cost", header: "Root f", render: (s) => <span className="font-mono">{s.state.rootCost}</span> },
      { id: "why", header: mode === "everyday" ? "Everyday Note" : "Exam Note", render: (s) => (mode === "everyday" ? s.explanation.everyday : s.explanation.exam) },
    ],
    [mode],
  );

  return (
    <div className="space-y-6">
      <Header metadata={metadata} mode={mode} slug="ao-star" />
      <Card>
        <CardHeader>
          <CardTitle>AND-OR Graph Preset</CardTitle>
          <CardDescription>{preset.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Select aria-label="AND-OR graph preset" value={presetId} onChange={(e) => setPresetId(e.target.value)} className="max-w-sm">
            {AND_OR_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>{currentStep.label}</CardTitle>
              <CardDescription>{mode === "everyday" ? currentStep.explanation.everyday : currentStep.explanation.exam}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <AndOrGraphVisualizer preset={preset} state={currentStep.state} />
              <PlaybackControls playback={playback} ariaLabel="AO* Search playback controls" />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4 xl:col-span-5">
          <PseudocodePanel lines={aoStarDefinition.pseudocode} activeLine={currentStep.pseudocodeLine} />
          <div className="max-h-72 overflow-y-auto">
            <TraceTable steps={trace.steps} activeStepIndex={currentStep.index} columns={columns} caption="AO* execution trace" />
          </div>
        </div>
      </div>
      <StudyTabs metadata={metadata} />
    </div>
  );
}

function BlocksWorldView() {
  const { mode } = useLearningMode();
  const [presetId, setPresetId] = useState(BLOCKS_WORLD_PRESETS[0].id);
  const preset = BLOCKS_WORLD_PRESETS.find((p) => p.id === presetId) ?? BLOCKS_WORLD_PRESETS[0];
  const trace = useMemo(() => goalStackPlanningDefinition.run(preset), [preset]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];
  const metadata = goalStackPlanningDefinition.metadata;

  const columns: readonly TraceTableColumn<GoalStackState>[] = useMemo(
    () => [
      { id: "label", header: "Action", render: (s) => <span className="font-medium text-foreground">{s.label}</span> },
      { id: "stack", header: "Stack Depth", render: (s) => <span className="font-mono">{s.state.stack.length}</span> },
      { id: "why", header: mode === "everyday" ? "Everyday Note" : "Exam Note", render: (s) => (mode === "everyday" ? s.explanation.everyday : s.explanation.exam) },
    ],
    [mode],
  );

  return (
    <div className="space-y-6">
      <Header metadata={metadata} mode={mode} slug="goal-stack-planning" />
      <Card>
        <CardHeader>
          <CardTitle>Blocks World Scenario</CardTitle>
          <CardDescription>{preset.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Select aria-label="Blocks World scenario" value={presetId} onChange={(e) => setPresetId(e.target.value)} className="max-w-sm">
            {BLOCKS_WORLD_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
          <p className="font-mono text-xs text-muted">Goal literals: {preset.goal.join(" & ")}</p>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>{currentStep.label}</CardTitle>
              <CardDescription>{mode === "everyday" ? currentStep.explanation.everyday : currentStep.explanation.exam}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <BlocksWorldVisualizer blocks={preset.blocks} state={currentStep.state} />
              <PlaybackControls playback={playback} ariaLabel="Goal Stack Planning playback controls" />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4 xl:col-span-5">
          <PseudocodePanel lines={goalStackPlanningDefinition.pseudocode} activeLine={currentStep.pseudocodeLine} />
          <div className="max-h-72 overflow-y-auto">
            <TraceTable steps={trace.steps} activeStepIndex={currentStep.index} columns={columns} caption="Goal Stack Planning trace" />
          </div>
        </div>
      </div>
      <StudyTabs metadata={metadata} />
    </div>
  );
}

function Header({
  metadata,
  mode,
  slug,
}: {
  metadata: typeof aoStarDefinition.metadata;
  mode: "everyday" | "exam";
  slug: PlanningSlug;
}) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{metadata.name}</h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            {mode === "everyday" ? metadata.everyday.summary : metadata.exam.formalDefinition}
          </p>
        </div>
        <LearningModeSwitcher />
      </div>
      <SmpsTrackNav active="planning" />
      <nav aria-label="Decomposition and planning algorithms" className="flex flex-wrap gap-2">
        {PLANNING_NAV_ITEMS.map((item) => {
          const active = item.slug === slug;
          return (
            <Link
              key={item.slug}
              href={`/smps/advanced/planning/${item.slug}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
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
    </>
  );
}

function StudyTabs({ metadata }: { metadata: typeof aoStarDefinition.metadata }) {
  return (
    <Tabs
      ariaLabel={`${metadata.name} study sections`}
      items={[
        {
          id: "overview",
          label: "Everyday vs Exam",
          content: (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-4">
                <Badge variant="primary">Everyday</Badge>
                <p className="text-sm text-foreground">{metadata.everyday.summary}</p>
                <p className="text-xs text-foreground-secondary"><strong>Analogy:</strong> {metadata.everyday.analogy}</p>
              </div>
              <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-4">
                <Badge variant="accent">Exam / Interview</Badge>
                <p className="text-sm text-foreground">{metadata.exam.formalDefinition}</p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
                  {metadata.exam.properties.map((p) => (<li key={p}>{p}</li>))}
                </ul>
              </div>
            </div>
          ),
        },
        {
          id: "python",
          label: "Python Template",
          content: <CodeBlock code={metadata.pythonTemplate ?? ""} language="python" title={`${metadata.slug.replaceAll("-", "_")}.py`} />,
        },
        {
          id: "quiz",
          label: "Practice Quiz",
          content: <PracticeQuiz key={metadata.slug} questions={metadata.practiceQuestions} algorithmName={metadata.name} />,
        },
      ]}
    />
  );
}
