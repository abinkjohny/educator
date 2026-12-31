"use client";

import { useMemo, useState } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { LabStudyTabs } from "@/components/labs/lab-study-tabs";
import { GameTreeVisualizer } from "@/components/labs/smps/advanced/game-tree-visualizer";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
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
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import {
  ADVERSARIAL_ALGORITHMS,
  GAME_TREE_PRESETS,
  collectLeaves,
  getAdversarialBySlug,
  runAdversarialComparison,
  updateLeafValue,
  type AdversarialSlug,
  type AdversarialState,
  type GameNode,
} from "@/lib/algorithms/smps/advanced/adversarial";

const ADVERSARIAL_NAV: readonly AlgorithmNavItem[] = ADVERSARIAL_ALGORITHMS.map(({ metadata }) => ({
  slug: metadata.slug,
  name: metadata.name,
  href: `/smps/advanced/adversarial/${metadata.slug}`,
}));

const TRACE_COLUMNS: readonly TraceTableColumn<AdversarialState>[] = [
  {
    id: "label",
    header: "Action",
    render: (step) => (
      <span className="font-medium text-foreground">{step.label}</span>
    ),
  },
  {
    id: "stats",
    header: "Eval / Pruned",
    render: (step) => (
      <span className="font-mono tabular-nums text-muted">
        {step.state.evaluatedLeaves.length} / {step.state.prunedLeaves.length}
      </span>
    ),
  },
];

export interface AdversarialWorkspaceProps {
  slug: AdversarialSlug;
}

export function AdversarialWorkspace({ slug }: AdversarialWorkspaceProps) {
  const entry = getAdversarialBySlug(slug);
  const initialPreset = GAME_TREE_PRESETS[0];

  const [presetId, setPresetId] = useState(initialPreset.id);
  const [root, setRoot] = useState<GameNode>(initialPreset.root);

  const trace = useMemo(() => (entry ? entry.run(root) : null), [entry, root]);
  const comparison = useMemo(() => runAdversarialComparison(root), [root]);
  const leaves = useMemo(() => collectLeaves(root), [root]);
  const playback = useTracePlayback(trace ? trace.steps : []);

  if (!entry || !trace) return null;

  const metadata = entry.metadata;
  const currentStep = playback.currentStep ?? trace.steps[0];

  const applyPreset = (id: string) => {
    const preset = GAME_TREE_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(preset.id);
    setRoot(preset.root);
  };

  return (
    <LabPage
      title={metadata.name}
      everyday={metadata.everyday.summary}
      exam={metadata.exam.formalDefinition}
      nav={
        <>
          <SmpsTrackNav active="adversarial" />
          <AlgorithmNav
            label="Adversarial search algorithms"
            items={ADVERSARIAL_NAV}
            current={metadata.slug}
            compact
          />
        </>
      }
    >
      <LabLayout
        name={metadata.name}
        steps={trace.steps}
        currentStep={currentStep}
        playback={playback}
        pseudocode={entry.pseudocode}
        columns={TRACE_COLUMNS}
        trace="beside"
        traceFrameClassName="max-h-72"
        controls={
          <Card>
            <CardHeader>
              <CardTitle>Game Tree Presets &amp; Editable Leaves</CardTitle>
              <CardDescription>
                {GAME_TREE_PRESETS.find((p) => p.id === presetId)?.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-end gap-3">
                <label className="w-72 space-y-1 text-xs font-medium text-foreground">
                  Tree Preset
                  <Select
                    aria-label="Game tree preset"
                    value={presetId}
                    onChange={(e) => applyPreset(e.target.value)}
                  >
                    {GAME_TREE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </label>
                <Button size="sm" variant="outline" onClick={() => applyPreset(presetId)}>
                  Reset leaves
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
                {leaves.map((leaf) => (
                  <label key={leaf.id} className="space-y-1 text-[11px] font-medium text-muted">
                    {leaf.label}
                    <Input
                      type="number"
                      aria-label={`Leaf ${leaf.label} value`}
                      value={leaf.value ?? 0}
                      onChange={(e) => {
                        const num = Number.parseInt(e.target.value, 10);
                        setRoot((prev) =>
                          updateLeafValue(prev, leaf.id, Number.isFinite(num) ? num : 0),
                        );
                      }}
                    />
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        }
        visual={
          <GameTreeVisualizer
            root={root}
            state={currentStep.state}
            showBounds={metadata.slug === "alpha-beta"}
          />
        }
        comparison={
          <Card>
            <CardHeader>
              <CardTitle>Minimax vs Alpha-Beta Equivalence Check</CardTitle>
              <CardDescription>
                Both algorithms always return the exact same root score; move ordering
                controls how many leaves Alpha-Beta skips.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table aria-label="Adversarial search comparison table">
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Algorithm</TableHeaderCell>
                    <TableHeaderCell>Root Value</TableHeaderCell>
                    <TableHeaderCell>Leaves Evaluated</TableHeaderCell>
                    <TableHeaderCell>Leaves Pruned</TableHeaderCell>
                    <TableHeaderCell>Principal Variation</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {comparison.map((row) => (
                    <TableRow key={row.slug}>
                      <TableCell className="font-medium text-foreground">{row.name}</TableCell>
                      <TableCell className="font-mono font-bold">{row.rootValue}</TableCell>
                      <TableCell className="font-mono">
                        {row.evaluatedLeaves} / {row.totalLeaves}
                      </TableCell>
                      <TableCell className="font-mono">
                        {row.prunedLeaves > 0 ? (
                          <Badge variant="success">{row.prunedLeaves} pruned</Badge>
                        ) : (
                          "0"
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {row.principalVariation.join(" → ")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        }
        studyTabs={
          <LabStudyTabs
            metadata={metadata}
            pythonFile={`${metadata.slug.replaceAll("-", "_")}.py`}
            compact
          />
        }
      />
    </LabPage>
  );
}
