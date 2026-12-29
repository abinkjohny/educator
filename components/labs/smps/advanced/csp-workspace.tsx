"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { MapColoringVisualizer } from "@/components/labs/smps/advanced/map-coloring-visualizer";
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
  CSP_ALGORITHMS,
  CSP_MAP_PRESETS,
  getCspBySlug,
  runCspComparison,
  type CspSlug,
  type CspState,
} from "@/lib/algorithms/smps/advanced/csp";
import { cn } from "@/lib/cn";

export interface CspWorkspaceProps {
  slug: CspSlug;
}

export function CspWorkspace({ slug }: CspWorkspaceProps) {
  const { mode } = useLearningMode();
  const entry = getCspBySlug(slug);
  const initialMap = CSP_MAP_PRESETS[0];

  const [mapId, setMapId] = useState(initialMap.id);
  const [colorCount, setColorCount] = useState(initialMap.defaultColors);

  const map = CSP_MAP_PRESETS.find((m) => m.id === mapId) ?? initialMap;
  const trace = useMemo(
    () => (entry ? entry.run({ map, colorCount }) : null),
    [entry, map, colorCount],
  );
  const comparison = useMemo(
    () => runCspComparison(map, colorCount),
    [map, colorCount],
  );
  const playback = useTracePlayback(trace ? trace.steps : []);

  const columns: readonly TraceTableColumn<CspState>[] = useMemo(
    () => [
      { id: "label", header: "Action", render: (s) => <span className="font-medium text-foreground">{s.label}</span> },
      { id: "stats", header: "BT / Checks", render: (s) => <span className="font-mono">{s.state.backtracks} / {s.state.checks}</span> },
      { id: "why", header: mode === "everyday" ? "Everyday Note" : "Exam Note", render: (s) => (mode === "everyday" ? s.explanation.everyday : s.explanation.exam) },
    ],
    [mode],
  );

  if (!entry || !trace) return null;

  const metadata = entry.metadata;
  const currentStep = playback.currentStep ?? trace.steps[0];
  const state = currentStep.state;

  const handleMapChange = (id: string) => {
    const next = CSP_MAP_PRESETS.find((m) => m.id === id);
    if (!next) return;
    setMapId(next.id);
    setColorCount(next.defaultColors);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{metadata.name}</h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            {mode === "everyday" ? metadata.everyday.summary : metadata.exam.formalDefinition}
          </p>
        </div>
        <LearningModeSwitcher />
      </div>

      <SmpsTrackNav active="csp" />

      <nav aria-label="CSP map coloring solvers" className="flex flex-wrap gap-2">
        {CSP_ALGORITHMS.map((alg) => {
          const active = alg.metadata.slug === metadata.slug;
          return (
            <Link
              key={alg.metadata.slug}
              href={`/smps/advanced/csp/${alg.metadata.slug}`}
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
          <CardTitle>Map Preset &amp; Palette Size</CardTitle>
          <CardDescription>{map.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <label className="w-72 space-y-1 text-xs font-medium text-foreground">
            Map Preset
            <Select aria-label="CSP map preset" value={mapId} onChange={(e) => handleMapChange(e.target.value)}>
              {CSP_MAP_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </Select>
          </label>
          <label className="w-40 space-y-1 text-xs font-medium text-foreground">
            Colors Available
            <Select aria-label="Color count" value={String(colorCount)} onChange={(e) => setColorCount(Number(e.target.value))}>
              <option value="2">2 (R, G)</option>
              <option value="3">3 (R, G, B)</option>
              <option value="4">4 (R, G, B, Y)</option>
            </Select>
          </label>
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
              <MapColoringVisualizer map={map} state={state} />
              <div aria-label="Variable domains" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {map.regions.map((r) => {
                  const dom = state.domains[r.id] ?? [];
                  const assigned = state.assignments[r.id];
                  return (
                    <div key={r.id} className="rounded-lg border border-border bg-surface-muted p-2 text-xs">
                      <p className="font-semibold text-foreground">
                        {r.label} {assigned ? `= ${assigned}` : ""}
                      </p>
                      <p className="font-mono text-muted">
                        D: {dom.length > 0 ? `{${dom.join(",")}}` : "∅"}
                      </p>
                    </div>
                  );
                })}
              </div>
              <PlaybackControls playback={playback} ariaLabel={`${metadata.name} playback controls`} />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4 xl:col-span-5">
          <PseudocodePanel lines={entry.pseudocode} activeLine={currentStep.pseudocodeLine} />
          <div className="max-h-72 overflow-y-auto">
            <TraceTable steps={trace.steps} activeStepIndex={currentStep.index} columns={columns} caption={`${metadata.name} execution trace`} />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>CSP 3-Solver Comparison on {map.name} ({colorCount} colors)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table aria-label="CSP solver comparison table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Solver</TableHeaderCell>
                <TableHeaderCell>Result</TableHeaderCell>
                <TableHeaderCell>Nodes Visited</TableHeaderCell>
                <TableHeaderCell>Constraint Checks</TableHeaderCell>
                <TableHeaderCell>Backtracks</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {comparison.map((row) => (
                <TableRow key={row.slug}>
                  <TableCell className="font-medium text-foreground">{row.name}</TableCell>
                  <TableCell>
                    <Badge variant={row.solved ? "success" : "error"}>
                      {row.solved ? "Solved" : "Unsolvable"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono">{row.nodesVisited}</TableCell>
                  <TableCell className="font-mono">{row.checks}</TableCell>
                  <TableCell className="font-mono">{row.backtracks}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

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
                </div>
                <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-4">
                  <Badge variant="accent">Exam / Interview</Badge>
                  <p className="text-sm text-foreground">{metadata.exam.formalDefinition}</p>
                </div>
              </div>
            ),
          },
          {
            id: "python",
            label: "Python Template",
            content: <CodeBlock code={metadata.pythonTemplate ?? ""} language="python" title={`csp_${metadata.slug.replaceAll("-", "_")}.py`} />,
          },
          {
            id: "quiz",
            label: "Practice Quiz",
            content: <PracticeQuiz key={metadata.slug} questions={metadata.practiceQuestions} algorithmName={metadata.name} />,
          },
        ]}
      />
    </div>
  );
}
