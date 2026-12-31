"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { LabStudyTabs, type LabStudyTabsProps } from "@/components/labs/lab-study-tabs";
import { AndOrGraphVisualizer } from "@/components/labs/smps/advanced/and-or-graph-visualizer";
import { BlocksWorldVisualizer } from "@/components/labs/smps/advanced/blocks-world-visualizer";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  AND_OR_PRESETS,
  BLOCKS_WORLD_PRESETS,
  PLANNING_NAV_ITEMS,
  aoStarDefinition,
  goalStackPlanningDefinition,
  type AoStarState,
  type GoalStackState,
  type PlanningMetadata,
  type PlanningSlug,
} from "@/lib/algorithms/smps/advanced/planning";

const PLANNING_NAV: readonly AlgorithmNavItem[] = PLANNING_NAV_ITEMS.map(({ slug, name }) => ({
  slug,
  name,
  href: `/smps/advanced/planning/${slug}`,
}));

const AO_STAR_COLUMNS: readonly TraceTableColumn<AoStarState>[] = [
  { id: "label", header: "Action", render: (s) => <span className="font-medium text-foreground">{s.label}</span> },
  { id: "cost", header: "Root f", render: (s) => <span className="font-mono">{s.state.rootCost}</span> },
];

const GOAL_STACK_COLUMNS: readonly TraceTableColumn<GoalStackState>[] = [
  { id: "label", header: "Action", render: (s) => <span className="font-medium text-foreground">{s.label}</span> },
  { id: "stack", header: "Stack Depth", render: (s) => <span className="font-mono">{s.state.stack.length}</span> },
];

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
  const [presetId, setPresetId] = useState(AND_OR_PRESETS[0].id);
  const preset = AND_OR_PRESETS.find((p) => p.id === presetId) ?? AND_OR_PRESETS[0];
  const trace = useMemo(() => aoStarDefinition.run(preset), [preset]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];
  const metadata = aoStarDefinition.metadata;

  return (
    <PlanningLab metadata={metadata}>
      <LabLayout
        name={metadata.name}
        steps={trace.steps}
        currentStep={currentStep}
        playback={playback}
        pseudocode={aoStarDefinition.pseudocode}
        columns={AO_STAR_COLUMNS}
        trace="beside"
        traceFrameClassName="max-h-72"
        controls={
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
        }
        visual={<AndOrGraphVisualizer preset={preset} state={currentStep.state} />}
      />
    </PlanningLab>
  );
}

function BlocksWorldView() {
  const [presetId, setPresetId] = useState(BLOCKS_WORLD_PRESETS[0].id);
  const preset = BLOCKS_WORLD_PRESETS.find((p) => p.id === presetId) ?? BLOCKS_WORLD_PRESETS[0];
  const trace = useMemo(() => goalStackPlanningDefinition.run(preset), [preset]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];
  const metadata = goalStackPlanningDefinition.metadata;

  return (
    <PlanningLab metadata={metadata} hide={["worked-example"]}>
      <LabLayout
        name={metadata.name}
        steps={trace.steps}
        currentStep={currentStep}
        playback={playback}
        pseudocode={goalStackPlanningDefinition.pseudocode}
        columns={GOAL_STACK_COLUMNS}
        trace="beside"
        traceFrameClassName="max-h-72"
        controls={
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
        }
        visual={<BlocksWorldVisualizer blocks={preset.blocks} state={currentStep.state} />}
      />
    </PlanningLab>
  );
}

function PlanningLab({
  metadata,
  hide,
  children,
}: {
  metadata: PlanningMetadata;
  hide?: LabStudyTabsProps["hide"];
  children: ReactNode;
}) {
  return (
    <LabPage
      title={metadata.name}
      everyday={metadata.everyday.summary}
      exam={metadata.exam.formalDefinition}
      nav={
        <>
          <SmpsTrackNav active="planning" />
          <AlgorithmNav
            label="Decomposition and planning algorithms"
            items={PLANNING_NAV}
            current={metadata.slug}
            compact
          />
        </>
      }
    >
      {children}
      <LabStudyTabs
        metadata={metadata}
        pythonFile={`${metadata.slug.replaceAll("-", "_")}.py`}
        hide={hide}
        compact
      />
    </LabPage>
  );
}
