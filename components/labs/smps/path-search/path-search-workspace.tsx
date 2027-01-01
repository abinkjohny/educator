"use client";

import { useMemo, useState } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { CommonMistakes, ComplexityTable, LabStudyTabs } from "@/components/labs/lab-study-tabs";
import { AlgorithmRacePanel } from "@/components/labs/smps/path-search/algorithm-race-panel";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
import {
  SearchGridVisualizer,
  type GridEditTool,
} from "@/components/labs/smps/path-search/search-grid-visualizer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  HEURISTIC_LIST,
  NEIGHBOR_ORDER,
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
  type SmpsAlgorithmMetadata,
} from "@/lib/algorithms/smps/path-search";
import { guaranteeLabel } from "@/lib/engine/metadata";

const PATH_SEARCH_NAV: readonly AlgorithmNavItem[] = PATH_SEARCH_ALGORITHMS.map(({ metadata }) => ({
  slug: metadata.slug,
  name: metadata.name,
  href: `/smps/path-search/${metadata.slug}`,
}));

/** The other algorithms pick the next cell by score, so the order doesn't show in their result. */
const SHOWS_NEIGHBOR_ORDER: readonly SearchAlgorithmSlug[] = ["bfs", "dfs", "db-dfs", "dfid", "ida-star"];

const TRACE_COLUMNS: readonly TraceTableColumn<SearchState>[] = [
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
];

function PathSearchComplexity({ metadata }: { metadata: SmpsAlgorithmMetadata }) {
  return (
    <div className="space-y-4">
      <ComplexityTable
        metadata={metadata}
        extra={[
          { header: "Complete", value: guaranteeLabel(metadata.completeness), className: "text-xs" },
          { header: "Optimal", value: guaranteeLabel(metadata.optimality), className: "text-xs" },
        ]}
      />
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
      <CommonMistakes metadata={metadata} />
    </div>
  );
}

export interface PathSearchWorkspaceProps {
  slug: SearchAlgorithmSlug;
}

export function PathSearchWorkspace({ slug }: PathSearchWorkspaceProps) {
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

  return (
    <LabPage
      title={metadata.name}
      everyday={metadata.everyday.summary}
      exam={metadata.exam.formalDefinition}
      nav={
        <>
          <SmpsTrackNav active="path-search" />
          <AlgorithmNav
            label="SMPS path search algorithms"
            items={PATH_SEARCH_NAV}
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
        trace="below"
        traceSummary={`${trace.steps.length} recorded steps`}
        controls={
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
        }
        stats={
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
        }
        visual={
          <SearchGridVisualizer
            grid={grid}
            state={currentStep.state}
            editTool={editTool}
            onCellClick={handleCellClick}
            showScores={showScores}
            note={
              SHOWS_NEIGHBOR_ORDER.includes(metadata.slug)
                ? `Neighbors are tried in this order: ${NEIGHBOR_ORDER}.`
                : undefined
            }
          />
        }
        comparison={
          <AlgorithmRacePanel
            grid={grid}
            heuristic={heuristic}
            depthLimit={depthLimit}
            weight={weight}
          />
        }
        studyTabs={
          <LabStudyTabs
            metadata={metadata}
            pythonFile={`${metadata.slug}.py`}
            complexity={{
              label: "Complexity & Assumptions",
              content: <PathSearchComplexity metadata={metadata} />,
            }}
          />
        }
      />
    </LabPage>
  );
}
