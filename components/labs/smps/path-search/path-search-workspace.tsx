"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { AlgorithmRacePanel } from "@/components/labs/smps/path-search/algorithm-race-panel";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
import {
  SearchGridVisualizer,
  type GridEditTool,
} from "@/components/labs/smps/path-search/search-grid-visualizer";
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
  HEURISTIC_LIST,
  PATH_SEARCH_ALGORITHMS,
  SEARCH_GRID_PRESETS,
  getHeuristicMeta,
  getPathSearchBySlug,
  moveMarkerCell,
  toggleWallCell,
  toggleWeightCell,
  type GridCoord,
  type SearchAlgorithmSlug,
  type SearchGrid,
  type SearchHeuristicId,
  type SearchState,
} from "@/lib/algorithms/smps/path-search";
import { cn } from "@/lib/cn";

export interface PathSearchWorkspaceProps {
  slug: SearchAlgorithmSlug;
}

export function PathSearchWorkspace({ slug }: PathSearchWorkspaceProps) {
  const { mode } = useLearningMode();
  const entry = getPathSearchBySlug(slug);
  const initialPreset = SEARCH_GRID_PRESETS[0];

  const [presetId, setPresetId] = useState(initialPreset.id);
  const [grid, setGrid] = useState<SearchGrid>(initialPreset.grid);
  const [editTool, setEditTool] = useState<GridEditTool>("wall");
  const [heuristic, setHeuristic] = useState<SearchHeuristicId>("manhattan");
  const [depthLimit, setDepthLimit] = useState<number>(
    initialPreset.defaultDepthLimit,
  );
  const [weight, setWeight] = useState<number>(1.5);
  const [showScores, setShowScores] = useState<boolean>(false);

  const trace = useMemo(() => {
    if (!entry) return null;
    return entry.run({
      grid,
      options: { heuristic, depthLimit, weight },
    });
  }, [entry, grid, heuristic, depthLimit, weight]);

  const playback = useTracePlayback(trace ? trace.steps : []);

  const columns: readonly TraceTableColumn<SearchState>[] = useMemo(
    () => [
      {
        id: "label",
        header: "Action",
        render: (step) => (
          <span className="font-medium text-foreground">{step.label}</span>
        ),
      },
      {
        id: "metrics",
        header: "Exp / Open / Closed",
        render: (step) => (
          <span className="tabular-nums font-mono text-muted">
            {step.state.metrics.expanded} / {step.state.open.length} /{" "}
            {step.state.closed.length}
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

  if (!entry || !trace) {
    return null;
  }

  const metadata = entry.metadata;
  const currentStep = playback.currentStep ?? trace.steps[0];
  const heuristicMeta = getHeuristicMeta(heuristic);

  const handleCellClick = (cell: GridCoord) => {
    setGrid((prev) => {
      if (editTool === "wall") return toggleWallCell(prev, cell);
      if (editTool === "weight") return toggleWeightCell(prev, cell, 3);
      return moveMarkerCell(prev, editTool, cell);
    });
  };

  const applyPreset = (id: string) => {
    const preset = SEARCH_GRID_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(preset.id);
    setGrid(preset.grid);
    setDepthLimit(preset.defaultDepthLimit);
  };

  const studyTabs = [
    {
      id: "overview",
      label: "Everyday vs Exam",
      content: (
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
        <div className="space-y-3">
          <p className="text-sm font-semibold text-foreground">
            {metadata.workedExample.title}
          </p>
          <p className="font-mono text-xs text-foreground-secondary">
            Input: {metadata.workedExample.inputLabel}
          </p>
          <p className="text-sm text-foreground-secondary">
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
      label: "Complexity & Assumptions",
      content: (
        <div className="space-y-4">
          <Table aria-label={`${metadata.name} complexity table`}>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Best</TableHeaderCell>
                <TableHeaderCell>Average</TableHeaderCell>
                <TableHeaderCell>Worst</TableHeaderCell>
                <TableHeaderCell>Space</TableHeaderCell>
                <TableHeaderCell>Complete</TableHeaderCell>
                <TableHeaderCell>Optimal</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono">{metadata.complexity.best}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.average}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.worst}</TableCell>
                <TableCell className="font-mono">{metadata.complexity.space}</TableCell>
                <TableCell className="text-xs">
                  {metadata.completeness?.value === true
                    ? "Yes"
                    : metadata.completeness?.value === "conditional"
                      ? "Conditional"
                      : "No"}
                </TableCell>
                <TableCell className="text-xs">
                  {metadata.optimality?.value === true
                    ? "Yes"
                    : metadata.optimality?.value === "conditional"
                      ? "Conditional"
                      : "No"}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs text-foreground-secondary">
            <div className="rounded-lg border border-border bg-surface-muted p-3 space-y-1">
              <p className="font-semibold text-foreground">Completeness Assumption</p>
              <p>{metadata.completeness?.assumptions}</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-muted p-3 space-y-1">
              <p className="font-semibold text-foreground">Optimality Assumption</p>
              <p>{metadata.optimality?.assumptions}</p>
            </div>
          </div>
          <div className="space-y-1.5 rounded-lg border border-border bg-surface-muted p-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground">
              Common Exam Mistakes
            </h4>
            <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
              {metadata.exam.commonMistakes.map((m) => (
                <li key={m}>{m}</li>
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

      <SmpsTrackNav active="path-search" />

      <nav
        aria-label="SMPS path search algorithms"
        className="flex flex-wrap items-center gap-2"
      >
        {PATH_SEARCH_ALGORITHMS.map((alg) => {
          const active = alg.metadata.slug === metadata.slug;
          return (
            <Link
              key={alg.metadata.slug}
              href={`/smps/path-search/${alg.metadata.slug}`}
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
          <CardTitle>Map Presets, Editor &amp; Algorithm Controls</CardTitle>
          <CardDescription>
            {SEARCH_GRID_PRESETS.find((p) => p.id === presetId)?.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {SEARCH_GRID_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                size="sm"
                variant={presetId === preset.id ? "primary" : "outline"}
                onClick={() => applyPreset(preset.id)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground-secondary">
                Grid Edit Tool
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "wall", label: "Wall" },
                    { id: "weight", label: "Mud (3)" },
                    { id: "start", label: "Start" },
                    { id: "goal", label: "Goal" },
                  ] as const
                ).map((tool) => (
                  <Button
                    key={tool.id}
                    size="sm"
                    variant={editTool === tool.id ? "primary" : "outline"}
                    onClick={() => setEditTool(tool.id)}
                  >
                    {tool.label}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setGrid((prev) => ({ ...prev, walls: [], weights: {} }))
                  }
                >
                  Clear
                </Button>
              </div>
            </div>

            <label className="space-y-1.5 text-xs font-medium text-foreground-secondary">
              <span>Heuristic (used by Greedy / A* / WA* / IDA* / Race)</span>
              <Select
                aria-label="Search heuristic"
                value={heuristic}
                onChange={(e) =>
                  setHeuristic(e.target.value as SearchHeuristicId)
                }
              >
                {HEURISTIC_LIST.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </Select>
              <p className="text-[11px] font-normal text-muted">
                {heuristicMeta.note}
              </p>
            </label>

            <label className="space-y-1.5 text-xs font-medium text-foreground-secondary">
              <span>
                DB-DFS Depth Limit:{" "}
                <strong className="font-mono text-foreground">
                  L = {depthLimit}
                </strong>
              </span>
              <input
                type="range"
                min={1}
                max={30}
                value={depthLimit}
                aria-label="DB-DFS depth limit"
                onChange={(e) => setDepthLimit(Number(e.target.value))}
                className="w-full cursor-pointer accent-[var(--ed-primary)]"
              />
            </label>

            <label className="space-y-1.5 text-xs font-medium text-foreground-secondary">
              <span>
                Weighted A* Factor:{" "}
                <strong className="font-mono text-foreground">
                  w = {weight.toFixed(1)}
                </strong>
              </span>
              <input
                type="range"
                min={1}
                max={5}
                step={0.5}
                value={weight}
                aria-label="Weighted A* weight"
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full cursor-pointer accent-[var(--ed-primary)]"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 pt-1 text-[11px] font-normal text-foreground-secondary">
                <input
                  type="checkbox"
                  checked={showScores}
                  onChange={(e) => setShowScores(e.target.checked)}
                />
                <span>Show cell f-scores</span>
              </label>
            </label>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-[11px] text-muted">Outcome</p>
          <p className="font-mono text-sm font-semibold text-foreground">
            {currentStep.state.outcome === "found"
              ? "Found"
              : currentStep.state.outcome === "cutoff"
                ? "Cutoff"
                : currentStep.state.outcome === "not_found"
                  ? "Unreachable"
                  : currentStep.state.outcome === "step_limit"
                    ? "Step cap"
                    : "Searching"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-[11px] text-muted">Expanded</p>
          <p className="tabular-nums font-mono text-sm font-semibold text-foreground">
            {currentStep.state.metrics.expanded}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-[11px] text-muted">OPEN / CLOSED</p>
          <p className="tabular-nums font-mono text-sm font-semibold text-foreground">
            {currentStep.state.open.length} / {currentStep.state.closed.length}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-[11px] text-muted">Path Cost</p>
          <p className="tabular-nums font-mono text-sm font-semibold text-foreground">
            {currentStep.state.outcome === "found"
              ? currentStep.state.metrics.pathCost
              : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-[11px] text-muted">
            {currentStep.state.threshold !== undefined
              ? "Threshold"
              : currentStep.state.depthLimit !== undefined
                ? "Depth Limit"
                : "Max Frontier"}
          </p>
          <p className="tabular-nums font-mono text-sm font-semibold text-foreground">
            {currentStep.state.threshold !== undefined
              ? currentStep.state.threshold
              : currentStep.state.depthLimit !== undefined
                ? currentStep.state.depthLimit
                : currentStep.state.metrics.maxFrontier}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <SearchGridVisualizer
            grid={grid}
            state={currentStep.state}
            editTool={editTool}
            onCellClick={handleCellClick}
            showScores={showScores}
          />
          <Card>
            <CardContent className="p-4">
              <PlaybackControls
                playback={playback}
                ariaLabel={`${metadata.name} playback controls`}
              />
            </CardContent>
          </Card>
        </div>
        <PseudocodePanel
          lines={entry.pseudocode}
          activeLine={currentStep.pseudocodeLine}
          title={`${metadata.name} Pseudocode`}
        />
      </div>

      <AlgorithmRacePanel
        grid={grid}
        heuristic={heuristic}
        depthLimit={depthLimit}
        weight={weight}
      />

      <Card>
        <CardHeader>
          <CardTitle>Execution Trace Table</CardTitle>
          <CardDescription>{trace.steps.length} recorded steps</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-y-auto">
            <TraceTable
              steps={trace.steps}
              columns={columns}
              activeStepIndex={currentStep.index}
              caption={`${metadata.name} execution trace`}
            />
          </div>
        </CardContent>
      </Card>

      <Tabs
        key={metadata.slug}
        items={studyTabs}
        ariaLabel={`${metadata.name} study sections`}
      />
    </div>
  );
}
