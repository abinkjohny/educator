"use client";

import { useMemo, useState } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { ComplexityTable, LabStudyTabs, PlainList } from "@/components/labs/lab-study-tabs";
import { ConvergenceChart } from "@/components/labs/smps/optimization/convergence-chart";
import { TspArenaPanel } from "@/components/labs/smps/optimization/tsp-arena-panel";
import { TspCanvas, type TspEditTool } from "@/components/labs/smps/optimization/tsp-canvas";
import { TspCityPosition } from "@/components/labs/smps/optimization/tsp-city-position";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
import { MathFormula } from "@/components/math/math-formula";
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
  TSP_DEFAULT_SEED,
  TSP_MAX_CITIES,
  TSP_MIN_CITIES,
  TSP_PRESETS,
  TSP_SOLVERS,
  addCity,
  formatCost,
  getTspSolverBySlug,
  moveCity,
  removeCity,
  solveTspExact,
  type TspCity,
  type TspOptions,
  type TspSolverSlug,
  type TspState,
} from "@/lib/algorithms/smps/optimization/tsp";
import { guaranteeLabel } from "@/lib/engine/metadata";

const TSP_NAV: readonly AlgorithmNavItem[] = TSP_SOLVERS.map(({ metadata }) => ({
  slug: metadata.slug,
  name: metadata.name,
  href: `/smps/optimization/tsp/${metadata.slug}`,
}));

const TRACE_COLUMNS: readonly TraceTableColumn<TspState>[] = [
  {
    id: "label",
    header: "Action",
    render: (step) => (
      <span className="font-medium text-foreground">{step.label}</span>
    ),
  },
  {
    id: "cost",
    header: "Best / Current",
    render: (step) => (
      <span className="font-mono tabular-nums text-muted">
        {formatCost(step.state.bestCost)} / {formatCost(step.state.currentCost)}
      </span>
    ),
  },
];

export interface TspWorkspaceProps {
  slug: TspSolverSlug;
}

export function TspWorkspace({ slug }: TspWorkspaceProps) {
  const entry = getTspSolverBySlug(slug);
  const initialPreset = TSP_PRESETS[0];

  const [presetId, setPresetId] = useState(initialPreset.id);
  const [cities, setCities] = useState<readonly TspCity[]>(initialPreset.cities);
  const [editTool, setEditTool] = useState<TspEditTool>("drag");
  const [selectedCityId, setSelectedCityId] = useState<number | null>(null);
  const [seedInput, setSeedInput] = useState<string>(String(TSP_DEFAULT_SEED));
  const [initialTemp, setInitialTemp] = useState<number>(60);
  const [coolingRate, setCoolingRate] = useState<number>(0.985);
  const [mutationRate, setMutationRate] = useState<number>(0.18);
  const [evaporationRate, setEvaporationRate] = useState<number>(0.35);
  const [showPheromone, setShowPheromone] = useState<boolean>(true);

  const seed = useMemo(() => {
    const parsed = Number.parseInt(seedInput, 10);
    return Number.isFinite(parsed) ? parsed : TSP_DEFAULT_SEED;
  }, [seedInput]);

  const options: TspOptions = useMemo(
    () => ({
      seed,
      initialTemp,
      coolingRate,
      mutationRate,
      evaporationRate,
    }),
    [seed, initialTemp, coolingRate, mutationRate, evaporationRate],
  );

  const trace = useMemo(() => {
    if (!entry) return null;
    return entry.run({ cities, options });
  }, [entry, cities, options]);

  const exact = useMemo(() => solveTspExact(cities), [cities]);
  const playback = useTracePlayback(trace ? trace.steps : []);

  if (!entry || !trace) {
    return null;
  }

  const metadata = entry.metadata;
  const currentStep = playback.currentStep ?? trace.steps[0];
  const state = currentStep.state;

  const handleMoveCity = (id: number, x: number, y: number) =>
    setCities((prev) => moveCity(prev, id, x, y));

  const applyPreset = (id: string) => {
    const preset = TSP_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(preset.id);
    setCities(preset.cities);
    setSelectedCityId(null);
  };

  const isNnOpen =
    metadata.slug === "nearest-neighbor" && state.outcome !== "complete";

  return (
    <LabPage
      title={metadata.name}
      everyday={metadata.everyday.summary}
      exam={metadata.exam.formalDefinition}
      nav={
        <>
          <SmpsTrackNav active="tsp" />
          <AlgorithmNav
            label="TSP Arena solvers"
            items={TSP_NAV}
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
              <CardTitle>City Map Presets, Editor &amp; Seeded Controls</CardTitle>
              <CardDescription>
                {TSP_PRESETS.find((p) => p.id === presetId)?.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <label className="space-y-1 text-xs font-medium text-foreground">
                  Map Preset
                  <Select
                    aria-label="TSP map preset"
                    value={presetId}
                    onChange={(e) => applyPreset(e.target.value)}
                  >
                    {TSP_PRESETS.map((p) => (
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

                <div className="flex flex-wrap items-end gap-2 md:col-span-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSeedInput(String((seed + 17) % 10000))}
                  >
                    Next seed
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={cities.length >= TSP_MAX_CITIES}
                    onClick={() =>
                      setCities((prev) =>
                        addCity(prev, 18 + ((prev.length * 19) % 64), 20 + ((prev.length * 29) % 60)),
                      )
                    }
                  >
                    Add city
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={cities.length <= TSP_MIN_CITIES}
                    onClick={() => {
                      const targetId = selectedCityId ?? cities[cities.length - 1].id;
                      setCities((prev) => removeCity(prev, targetId));
                      setSelectedCityId(null);
                    }}
                  >
                    Remove city
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => applyPreset(presetId)}
                  >
                    Reset map
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted">Canvas tool:</span>
                {(["drag", "add", "remove"] as const).map((tool) => (
                  <Button
                    key={tool}
                    size="sm"
                    variant={editTool === tool ? "primary" : "outline"}
                    aria-pressed={editTool === tool}
                    onClick={() => setEditTool(tool)}
                  >
                    {tool === "drag"
                      ? "Drag city"
                      : tool === "add"
                        ? "Click to add"
                        : "Click to remove"}
                  </Button>
                ))}
              </div>

              <TspCityPosition
                cities={cities}
                selectedCityId={selectedCityId}
                onSelectCity={setSelectedCityId}
                onMoveCity={handleMoveCity}
              />

              {metadata.slug === "simulated-annealing" ? (
                <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-surface-muted p-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs font-medium text-foreground">
                    Initial Temp T0: <span className="font-mono">{initialTemp}</span>
                    <input
                      type="range"
                      aria-label="Initial temperature"
                      min={10}
                      max={180}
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
                      min={0.9}
                      max={0.995}
                      step={0.005}
                      value={coolingRate}
                      onChange={(e) => setCoolingRate(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>
              ) : null}

              {metadata.slug === "genetic-algorithm" ? (
                <div className="rounded-lg border border-border bg-surface-muted p-3">
                  <label className="block max-w-xs space-y-1 text-xs font-medium text-foreground">
                    Swap mutation rate:{" "}
                    <span className="font-mono">{(mutationRate * 100).toFixed(0)}%</span>
                    <input
                      type="range"
                      aria-label="Mutation rate"
                      min={0}
                      max={0.6}
                      step={0.02}
                      value={mutationRate}
                      onChange={(e) => setMutationRate(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>
              ) : null}

              {metadata.slug === "ant-colony" ? (
                <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface-muted p-3">
                  <label className="w-60 space-y-1 text-xs font-medium text-foreground">
                    Evaporation rho:{" "}
                    <span className="font-mono">{evaporationRate.toFixed(2)}</span>
                    <input
                      type="range"
                      aria-label="Pheromone evaporation rate"
                      min={0.1}
                      max={0.8}
                      step={0.05}
                      value={evaporationRate}
                      onChange={(e) => setEvaporationRate(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={showPheromone}
                      onChange={(e) => setShowPheromone(e.target.checked)}
                    />
                    Show pheromone overlay
                  </label>
                </div>
              ) : null}
            </CardContent>
          </Card>
        }
        visual={
          <>
            <TspCanvas
              cities={cities}
              currentTour={state.currentTour}
              bestTour={state.bestTour}
              activeEdges={state.activeEdges}
              rejectedEdges={state.rejectedEdges}
              pheromoneMatrix={state.pheromoneMatrix}
              showPheromone={showPheromone && metadata.slug === "ant-colony"}
              isOpenPath={isNnOpen}
              editTool={editTool}
              selectedCityId={selectedCityId}
              onSelectCity={setSelectedCityId}
              onAddCity={(x, y) => setCities((prev) => addCity(prev, x, y))}
              onMoveCity={handleMoveCity}
              onRemoveCity={(id) => {
                setCities((prev) => removeCity(prev, id));
                setSelectedCityId(null);
              }}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Best Length</p>
                <p className="font-mono text-base font-bold text-foreground">
                  {formatCost(state.bestCost)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Current</p>
                <p className="font-mono text-base font-bold text-foreground">
                  {formatCost(state.currentCost)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Evaluations</p>
                <p className="font-mono text-base font-bold text-foreground">
                  {state.evaluations}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface-muted p-2.5 text-xs">
                <p className="text-muted">Exact Optimal</p>
                <p className="font-mono text-base font-bold text-foreground">
                  {exact ? formatCost(exact.cost) : "n > 9"}
                </p>
              </div>
            </div>

            {metadata.slug === "simulated-annealing" &&
            state.temperature !== undefined ? (
              <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs">
                <MathFormula tex="P(\text{accept}) = e^{-\Delta / T}" />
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

            {metadata.slug === "genetic-algorithm" && state.oxDetail ? (
              <div className="space-y-1 rounded-lg border border-border bg-surface-muted p-3 text-xs">
                <p className="font-semibold text-foreground">
                  Sample Order Crossover (OX) slice [{state.oxDetail.sliceStart}..
                  {state.oxDetail.sliceEnd}]
                </p>
                <p className="font-mono text-foreground-secondary">
                  Parent A:{" "}
                  {state.oxDetail.parentA.map((i) => cities[i]?.label ?? i).join(" ")}
                </p>
                <p className="font-mono text-foreground-secondary">
                  Parent B:{" "}
                  {state.oxDetail.parentB.map((i) => cities[i]?.label ?? i).join(" ")}
                </p>
                <p className="font-mono font-semibold text-primary-text">
                  Child:{" "}
                  {state.oxDetail.child.map((i) => cities[i]?.label ?? i).join(" ")}
                </p>
              </div>
            ) : null}

            <ConvergenceChart
              history={state.history}
              exactCost={exact?.cost ?? null}
            />
          </>
        }
        comparison={<TspArenaPanel cities={cities} options={options} activeSlug={metadata.slug} />}
        studyTabs={
          <Card>
            <CardHeader>
              <CardTitle>Study Guide &amp; Practice</CardTitle>
            </CardHeader>
            <CardContent>
              <LabStudyTabs
                metadata={metadata}
                pythonFile={`tsp_${metadata.slug.replaceAll("-", "_")}.py`}
                complexity={{
                  label: "Complexity & Assumptions",
                  content: (
                    <div className="space-y-4">
                      <ComplexityTable
                        metadata={metadata}
                        extra={[
                          {
                            header: "Optimal",
                            value: guaranteeLabel(metadata.optimality),
                            className: "text-xs",
                          },
                        ]}
                      />
                      <PlainList items={metadata.exam.commonMistakes} />
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        }
      />
    </LabPage>
  );
}
