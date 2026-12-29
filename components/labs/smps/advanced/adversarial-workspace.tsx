"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { GameTreeVisualizer } from "@/components/labs/smps/advanced/game-tree-visualizer";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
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
import { cn } from "@/lib/cn";

export interface AdversarialWorkspaceProps {
  slug: AdversarialSlug;
}

export function AdversarialWorkspace({ slug }: AdversarialWorkspaceProps) {
  const { mode } = useLearningMode();
  const entry = getAdversarialBySlug(slug);
  const initialPreset = GAME_TREE_PRESETS[0];

  const [presetId, setPresetId] = useState(initialPreset.id);
  const [root, setRoot] = useState<GameNode>(initialPreset.root);

  const trace = useMemo(() => (entry ? entry.run(root) : null), [entry, root]);
  const comparison = useMemo(() => runAdversarialComparison(root), [root]);
  const leaves = useMemo(() => collectLeaves(root), [root]);
  const playback = useTracePlayback(trace ? trace.steps : []);

  const columns: readonly TraceTableColumn<AdversarialState>[] = useMemo(
    () => [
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
      {
        id: "why",
        header: mode === "everyday" ? "Everyday Note" : "Exam Note",
        render: (step) =>
          mode === "everyday"
            ? step.explanation.everyday
            : step.explanation.exam,
      },
    ],
    [mode],
  );

  if (!entry || !trace) return null;

  const metadata = entry.metadata;
  const currentStep = playback.currentStep ?? trace.steps[0];

  const applyPreset = (id: string) => {
    const preset = GAME_TREE_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(preset.id);
    setRoot(preset.root);
  };

  const studyTabs = [
    {
      id: "overview",
      label: "Everyday vs Exam",
      content: (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-4">
            <Badge variant="primary">Everyday</Badge>
            <p className="text-sm text-foreground">{metadata.everyday.summary}</p>
            <p className="text-xs text-foreground-secondary">
              <strong>Analogy:</strong> {metadata.everyday.analogy}
            </p>
          </div>
          <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-4">
            <Badge variant="accent">Exam / Interview</Badge>
            <p className="text-sm text-foreground">{metadata.exam.formalDefinition}</p>
            <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
              {metadata.exam.properties.map((p) => (
                <li key={p}>{p}</li>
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
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">{metadata.workedExample.title}</p>
          <p className="font-mono text-xs text-muted">{metadata.workedExample.inputLabel}</p>
          <p className="text-sm text-foreground-secondary">{metadata.workedExample.summary}</p>
          <div className="inline-block rounded-md border-2 border-primary bg-primary-subtle px-3 py-1.5 font-mono text-sm font-semibold text-primary-text">
            {metadata.workedExample.finalAnswer}
          </div>
        </div>
      ),
    },
    {
      id: "python",
      label: "Python Template",
      content: (
        <CodeBlock
          code={metadata.pythonTemplate ?? ""}
          language="python"
          title={`${metadata.slug.replaceAll("-", "_")}.py`}
        />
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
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

      <SmpsTrackNav active="adversarial" />

      <nav aria-label="Adversarial search algorithms" className="flex flex-wrap gap-2">
        {ADVERSARIAL_ALGORITHMS.map((alg) => {
          const active = alg.metadata.slug === metadata.slug;
          return (
            <Link
              key={alg.metadata.slug}
              href={`/smps/advanced/adversarial/${alg.metadata.slug}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "border-primary bg-primary-subtle text-primary-text"
                  : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
              )}
            >
              {alg.metadata.name}
            </Link>
          );
        })}
      </nav>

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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>{currentStep.label}</CardTitle>
              <CardDescription>
                {mode === "everyday"
                  ? currentStep.explanation.everyday
                  : currentStep.explanation.exam}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <GameTreeVisualizer
                root={root}
                state={currentStep.state}
                showBounds={metadata.slug === "alpha-beta"}
              />
              <PlaybackControls
                playback={playback}
                ariaLabel={`${metadata.name} playback controls`}
              />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4 xl:col-span-5">
          <PseudocodePanel
            lines={entry.pseudocode}
            activeLine={currentStep.pseudocodeLine}
          />
          <div className="max-h-72 overflow-y-auto">
            <TraceTable
              steps={trace.steps}
              activeStepIndex={currentStep.index}
              columns={columns}
              caption={`${metadata.name} execution trace`}
            />
          </div>
        </div>
      </div>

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

      <Tabs items={studyTabs} ariaLabel={`${metadata.name} study sections`} />
    </div>
  );
}
