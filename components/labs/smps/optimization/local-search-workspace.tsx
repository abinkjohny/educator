"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { LandscapeVisualizer } from "@/components/labs/smps/optimization/landscape-visualizer";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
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
} from "@/lib/algorithms/smps/optimization/local-search";
import { cn } from "@/lib/cn";

export interface LocalSearchWorkspaceProps {
  slug: LocalSearchSlug;
}

export function LocalSearchWorkspace({ slug }: LocalSearchWorkspaceProps) {
  const { mode } = useLearningMode();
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

  const columns: readonly TraceTableColumn<LocalSearchState>[] = useMemo(
    () => [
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
  const state = currentStep.state;

  const applyPreset = (id: string) => {
    const next = LANDSCAPE_PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(next.id);
    setStartCoord(next.start);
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
            title={`${metadata.slug.replaceAll("-", "_")}.py`}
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

      <SmpsTrackNav active="local-search" />

      <nav
        aria-label="Local and stochastic search algorithms"
        className="flex flex-wrap items-center gap-2"
      >
        {LOCAL_SEARCH_ALGORITHMS.map((alg) => {
          const active = alg.metadata.slug === metadata.slug;
          return (
            <Link
              key={alg.metadata.slug}
              href={`/smps/optimization/local-search/${alg.metadata.slug}`}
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
          ) : null}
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
                  aria-label="Tabu memory queue"
                  className="space-y-1.5 rounded-lg border border-border bg-surface-muted p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      Tabu FIFO Memory ({state.tabuKeys.length}/{tabuTenure})
                    </span>
                    {state.aspiratedKey ? (
                      <Badge variant="success">Aspiration override</Badge>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {state.tabuKeys.length === 0 ? (
                      <span className="text-muted">Empty</span>
                    ) : (
                      state.tabuKeys.map((key) => {
                        const [r, c] = key.split(",").map(Number);
                        return (
                          <Badge key={key} variant="error">
                            {landscape.kind === "1d" ? `x=${c}` : `(${r},${c})`}
                          </Badge>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : null}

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
          <div className="max-h-80 overflow-y-auto">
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

      <Card>
        <CardHeader>
          <CardTitle>Study Guide &amp; Practice</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs items={studyTabs} ariaLabel={`${metadata.name} study sections`} />
        </CardContent>
      </Card>
    </div>
  );
}
