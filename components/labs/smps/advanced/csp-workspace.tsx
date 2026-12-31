"use client";

import { useMemo, useState } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { LabStudyTabs } from "@/components/labs/lab-study-tabs";
import { MapColoringVisualizer } from "@/components/labs/smps/advanced/map-coloring-visualizer";
import { SmpsTrackNav } from "@/components/labs/smps/smps-track-nav";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  CSP_ALGORITHMS,
  CSP_MAP_PRESETS,
  getCspBySlug,
  runCspComparison,
  type CspSlug,
  type CspState,
} from "@/lib/algorithms/smps/advanced/csp";

const CSP_NAV: readonly AlgorithmNavItem[] = CSP_ALGORITHMS.map(({ metadata }) => ({
  slug: metadata.slug,
  name: metadata.name,
  href: `/smps/advanced/csp/${metadata.slug}`,
}));

const TRACE_COLUMNS: readonly TraceTableColumn<CspState>[] = [
  { id: "label", header: "Action", render: (s) => <span className="font-medium text-foreground">{s.label}</span> },
  { id: "stats", header: "BT / Checks", render: (s) => <span className="font-mono">{s.state.backtracks} / {s.state.checks}</span> },
];

export interface CspWorkspaceProps {
  slug: CspSlug;
}

export function CspWorkspace({ slug }: CspWorkspaceProps) {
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
    <LabPage
      title={metadata.name}
      everyday={metadata.everyday.summary}
      exam={metadata.exam.formalDefinition}
      nav={
        <>
          <SmpsTrackNav active="csp" />
          <AlgorithmNav
            label="CSP map coloring solvers"
            items={CSP_NAV}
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
        }
        visual={
          <>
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
          </>
        }
        comparison={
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
        }
        studyTabs={
          <LabStudyTabs
            metadata={metadata}
            pythonFile={`csp_${metadata.slug.replaceAll("-", "_")}.py`}
            hide={["worked-example", "analogy-and-properties"]}
            compact
          />
        }
      />
    </LabPage>
  );
}
