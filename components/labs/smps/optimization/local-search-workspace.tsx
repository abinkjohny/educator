"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { LabStudyTabs } from "@/components/labs/lab-study-tabs";
import { LandscapeVisualizer } from "@/components/labs/smps/optimization/landscape-visualizer";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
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
  LANDSCAPE_PRESETS,
  LOCAL_SEARCH_ALGORITHMS,
  LOCAL_SEARCH_DEFAULT_SEED,
  formatCoord,
  getLocalSearchBySlug,
  runLocalSearchComparison,
  type LandscapeCoord,
  type LocalSearchOptions,
  type LocalSearchSlug,
  type LocalSearchState,
  type MoveDirection,
} from "@/lib/algorithms/smps/optimization/local-search";

const LOCAL_SEARCH_NAV: readonly AlgorithmNavItem[] = LOCAL_SEARCH_ALGORITHMS.map(({ metadata }) => ({
  slug: metadata.slug,
  name: metadata.name,
  href: `/smps/optimization/local-search/${metadata.slug}`,
}));

const TRACE_COLUMNS: readonly TraceTableColumn<LocalSearchState>[] = [
  {
    id: "label",
    header: "Action",
    render: (step) => (
      <span className="font-medium text-foreground">{step.label}</span>
    ),
  },
  {
    id: "val",
    header: "Curr / Best",
    render: (step) => (
      <span className="font-mono tabular-nums text-muted">
        {step.state.currentValue} / {step.state.bestValue}
      </span>
    ),
  },
];

const ARROWS: Record<MoveDirection, string> = { up: "↑", right: "→", down: "↓", left: "←" };

/** Says for how many more moves each direction on the tabu list stays forbidden. */
function describeForbidden(tabuList: readonly MoveDirection[], tenure: number) {
  const directions = [...new Set(tabuList)].map((direction) => {
    const moves = tabuList.lastIndexOf(direction) + 1 + tenure - tabuList.length;
    return `${direction} for ${moves} more ${moves === 1 ? "move" : "moves"}`;
  });
  return `Forbidden now: ${directions.join(", ")}.`;
}

export interface LocalSearchWorkspaceProps {
  slug: LocalSearchSlug;
}

export function LocalSearchWorkspace({ slug }: LocalSearchWorkspaceProps) {
  const entry = getLocalSearchBySlug(slug);
  const initialPreset = LANDSCAPE_PRESETS[0];

  const [presetId, setPresetId] = useState(initialPreset.id);
  const [startCoord, setStartCoord] = useState<LandscapeCoord>(initialPreset.start);
  const [seedInput, setSeedInput] = useState(String(LOCAL_SEARCH_DEFAULT_SEED));
  const [restarts, setRestarts] = useState(6);
  const [initialTemp, setInitialTemp] = useState(50);
  const [coolingRate, setCoolingRate] = useState(0.96);
  const [tabuTenure, setTabuTenure] = useState(6);

  const landscape =
    LANDSCAPE_PRESETS.find((p) => p.id === presetId) ?? initialPreset;

  const seed = useMemo(() => {
    const parsed = Number.parseInt(seedInput, 10);
    return Number.isFinite(parsed) ? parsed : LOCAL_SEARCH_DEFAULT_SEED;
  }, [seedInput]);

  const options: LocalSearchOptions = useMemo(
    () => ({
      start: startCoord,
      seed,
      restarts,
      initialTemp,
      coolingRate,
      tabuTenure,
    }),
    [startCoord, seed, restarts, initialTemp, coolingRate, tabuTenure],
  );

  const trace = useMemo(() => {
    if (!entry) return null;
    return entry.run({ landscape, options });
  }, [entry, landscape, options]);

  const comparisonRows = useMemo(
    () => runLocalSearchComparison(landscape, options),
    [landscape, options],
  );

  const playback = useTracePlayback(trace ? trace.steps : []);

  if (!entry || !trace) {
    return null;
  }

  const metadata = entry.metadata;
  const currentStep = playback.currentStep ?? trace.steps[0];
  const state = currentStep.state;
  const tabuList = state.tabuList ?? [];

  const applyPreset = (id: string) => {
    const next = LANDSCAPE_PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(next.id);
    setStartCoord(next.start);
  };

  return (
    <LabPage
      title={metadata.name}
      everyday={metadata.everyday.summary}
      exam={metadata.exam.formalDefinition}
      nav={
        <>
          <SmpsTrackNav active="local-search" />
          <AlgorithmNav
            label="Local and stochastic search algorithms"
            items={LOCAL_SEARCH_NAV}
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
        controls={
          <Card>
            <CardHeader>
              <CardTitle>Landscape Trap Presets &amp; Parameters</CardTitle>
              <CardDescription>
                {landscape.description} Click any node/cell on the landscape to move
                the starting coordinate.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <label className="space-y-1 text-xs font-medium text-foreground">
                  Landscape Preset
                  <Select
                    aria-label="Landscape preset"
                    value={presetId}
                    onChange={(e) => applyPreset(e.target.value)}
                  >
                    {LANDSCAPE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </label>

                <label className="space-y-1 text-xs font-medium text-foreground">
                  Seed (deterministic PRNG)
                  <Input
                    type="number"
                    aria-label="Random seed"
                    value={seedInput}
                    onChange={(e) => setSeedInput(e.target.value)}
                  />
                </label>

                <div className="flex items-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSeedInput(String((seed + 13) % 10000))}
                  >
                    Next seed
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setStartCoord(landscape.start)}
                  >
                    Reset start
                  </Button>
                </div>
              </div>

              {metadata.slug === "random-restart" ? (
                <label className="block max-w-xs space-y-1 text-xs font-medium text-foreground">
                  Restarts: <span className="font-mono">{restarts}</span>
                  <input
                    type="range"
                    aria-label="Number of restarts"
                    min={2}
                    max={12}
                    value={restarts}
                    onChange={(e) => setRestarts(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
              ) : null}

              {metadata.slug === "simulated-annealing" ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs font-medium text-foreground">
                    Initial Temp T0: <span className="font-mono">{initialTemp}</span>
                    <input
                      type="range"
                      aria-label="Initial temperature"
                      min={10}
                      max={140}
                      step={5}
                      value={initialTemp}
                      onChange={(e) => setInitialTemp(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-foreground">
                    Cooling rate: <span className="font-mono">{coolingRate.toFixed(3)}</span>
                    <input
                      type="range"
                      aria-label="Cooling rate"
                      min={0.8}
                      max={0.99}
                      step={0.01}
                      value={coolingRate}
                      onChange={(e) => setCoolingRate(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>
              ) : null}

              {metadata.slug === "tabu-search" ? (
                <div className="space-y-1">
                  <label className="block max-w-xs space-y-1 text-xs font-medium text-foreground">
                    Tabu tenure: <span className="font-mono">{tabuTenure}</span>
                    <input
                      type="range"
                      aria-label="Tabu tenure"
                      min={1}
                      max={12}
                      value={tabuTenure}
                      onChange={(e) => setTabuTenure(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                  {landscape.kind === "1d" ? (
                    <p className="text-xs text-muted">
                      On a 1D map, every tenure gives the same path, because the search can
                      never turn back. Try a 2D map to compare tenures.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </CardContent>
          </Card>
        }
        visual={
          <>
            <LandscapeVisualizer
              landscape={landscape}
              current={state.current}
              best={state.best}
              visitedKeys={state.visitedKeys}
              tabuKeys={state.tabuKeys}
              candidate={state.candidate}
              onSelectStart={setStartCoord}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Current</p>
                <p className="font-mono text-sm font-bold text-foreground">
                  {formatCoord(state.current, landscape)} = {state.currentValue}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Best Seen</p>
                <p className="font-mono text-sm font-bold text-foreground">
                  {formatCoord(state.best, landscape)} = {state.bestValue}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Global Max</p>
                <p className="font-mono text-sm font-bold text-foreground">
                  {formatCoord(landscape.globalMax, landscape)} ={" "}
                  {landscape.globalMaxValue}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Status</p>
                <p className="font-mono text-sm font-bold text-foreground">
                  {state.reason.replaceAll("_", " ")}
                </p>
              </div>
            </div>

            {metadata.slug === "simulated-annealing" &&
            state.temperature !== undefined ? (
              <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs">
                <MathFormula tex="P(\text{accept}) = e^{\Delta / T}" />
                <span className="font-mono text-foreground">
                  T = {state.temperature.toFixed(2)}
                </span>
                {state.acceptanceProb !== undefined ? (
                  <span className="font-mono text-foreground">
                    P = {state.acceptanceProb.toFixed(3)}
                  </span>
                ) : null}
              </div>
            ) : null}

            {metadata.slug === "tabu-search" ? (
              <div
                role="group"
                aria-label="Tabu list"
                className="space-y-1.5 rounded-lg border border-border bg-surface-muted p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    Tabu list, oldest first ({tabuList.length}/{tabuTenure})
                  </span>
                  {state.aspiratedKey ? (
                    <Badge variant="success">Aspiration override</Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tabuList.length === 0 ? (
                    <span className="text-muted">Empty</span>
                  ) : (
                    tabuList.map((direction, i) => (
                      <Badge key={i} variant="error">
                        <span aria-hidden="true">{ARROWS[direction]}</span> {direction}
                      </Badge>
                    ))
                  )}
                </div>
                {tabuList.length > 0 && state.reason === "running" ? (
                  <p className="text-foreground-secondary">
                    {describeForbidden(tabuList, tabuTenure)}
                  </p>
                ) : null}
              </div>
            ) : null}
          </>
        }
        comparison={
          <Card>
            <CardHeader>
              <CardTitle>Solver Comparison on {landscape.name}</CardTitle>
              <CardDescription>
                All 4 local and stochastic algorithms run live on the exact same
                start coordinate ({formatCoord(startCoord, landscape)}) and seed{" "}
                <strong className="font-mono">{seed}</strong>.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table aria-label="Local search solver comparison table">
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Algorithm</TableHeaderCell>
                    <TableHeaderCell>Best Value</TableHeaderCell>
                    <TableHeaderCell>Global Max?</TableHeaderCell>
                    <TableHeaderCell>Stop Reason</TableHeaderCell>
                    <TableHeaderCell>Evaluations</TableHeaderCell>
                    <TableHeaderCell>Inspect</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {comparisonRows.map((row) => (
                    <TableRow key={row.slug}>
                      <TableCell className="font-medium text-foreground">
                        {row.name}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {row.bestValue} / {landscape.globalMaxValue}
                      </TableCell>
                      <TableCell>
                        <Badge variant={row.reachedGlobalMax ? "success" : "warning"}>
                          {row.reachedGlobalMax ? "Reached" : "Trapped / Short"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {row.stopReason.replaceAll("_", " ")}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {row.evaluations}
                      </TableCell>
                      <TableCell>
                        {row.slug === metadata.slug ? (
                          <span className="text-xs text-muted">Active</span>
                        ) : (
                          <Link
                            href={`/smps/optimization/local-search/${row.slug}`}
                            className="text-xs font-semibold text-primary-text hover:underline"
                          >
                            Open
                          </Link>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        }
        studyTabs={
          <Card>
            <CardHeader>
              <CardTitle>Study Guide &amp; Practice</CardTitle>
            </CardHeader>
            <CardContent>
              <LabStudyTabs
                metadata={metadata}
                pythonFile={`${metadata.slug.replaceAll("-", "_")}.py`}
              />
            </CardContent>
          </Card>
        }
      />
    </LabPage>
  );
}
