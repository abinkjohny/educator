"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { PATH_SEARCH_ALGORITHMS } from "@/lib/algorithms/smps/path-search";
import type {
  SearchGrid,
  SearchHeuristicId,
} from "@/lib/algorithms/smps/path-search/types";

export interface AlgorithmRacePanelProps {
  grid: SearchGrid;
  heuristic: SearchHeuristicId;
  depthLimit: number;
  weight: number;
}

export function AlgorithmRacePanel({
  grid,
  heuristic,
  depthLimit,
  weight,
}: AlgorithmRacePanelProps) {
  const rows = useMemo(() => {
    return PATH_SEARCH_ALGORITHMS.map((alg) => {
      const trace = alg.run({
        grid,
        options: {
          heuristic,
          depthLimit,
          weight,
        },
      });
      return {
        slug: alg.metadata.slug,
        name: alg.metadata.name,
        category: alg.metadata.category,
        optimality: alg.metadata.optimality?.value,
        result: trace.result,
      };
    });
  }, [grid, heuristic, depthLimit, weight]);

  const foundRows = rows.filter((r) => r.result.found);
  const minCost =
    foundRows.length > 0
      ? Math.min(...foundRows.map((r) => r.result.pathCost))
      : null;
  const minExpanded =
    foundRows.length > 0
      ? Math.min(...foundRows.map((r) => r.result.expanded))
      : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Algorithm Race Comparison (All 9 Algorithms)</CardTitle>
        <CardDescription>
          Executed live on your exact active grid using heuristic{" "}
          <strong className="font-mono">{heuristic}</strong>, DB-DFS limit{" "}
          <strong className="font-mono">L={depthLimit}</strong>, and Weighted A*{" "}
          <strong className="font-mono">w={weight}</strong>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table aria-label="Algorithm race comparison table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Algorithm</TableHeaderCell>
                <TableHeaderCell>Outcome</TableHeaderCell>
                <TableHeaderCell>Path Cost</TableHeaderCell>
                <TableHeaderCell>Hops</TableHeaderCell>
                <TableHeaderCell>Expanded</TableHeaderCell>
                <TableHeaderCell>Max Frontier</TableHeaderCell>
                <TableHeaderCell>Trace Steps</TableHeaderCell>
                <TableHeaderCell>Optimal?</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => {
                const isBestCost =
                  row.result.found &&
                  minCost !== null &&
                  row.result.pathCost === minCost;
                const isFewestExpanded =
                  row.result.found &&
                  minExpanded !== null &&
                  row.result.expanded === minExpanded;

                return (
                  <TableRow key={row.slug}>
                    <TableCell className="whitespace-nowrap font-medium">
                      <Link
                        href={`/smps/path-search/${row.slug}`}
                        className="text-primary-text hover:underline"
                      >
                        {row.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          row.result.found
                            ? "success"
                            : row.result.outcome === "cutoff"
                              ? "warning"
                              : "error"
                        }
                      >
                        {row.result.found
                          ? "Found"
                          : row.result.outcome === "cutoff"
                            ? "Cutoff"
                            : row.result.outcome === "step_limit"
                              ? "Step cap"
                              : "Not found"}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums font-mono text-xs">
                      {row.result.found ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span>{row.result.pathCost}</span>
                          {isBestCost ? (
                            <Badge variant="success">Best cost</Badge>
                          ) : null}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums font-mono text-xs">
                      {row.result.found ? row.result.pathLength : "—"}
                    </TableCell>
                    <TableCell className="tabular-nums font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{row.result.expanded}</span>
                        {isFewestExpanded ? (
                          <Badge variant="primary">Fewest exp.</Badge>
                        ) : null}
                      </span>
                    </TableCell>
                    <TableCell className="tabular-nums font-mono text-xs">
                      {row.result.maxFrontier}
                    </TableCell>
                    <TableCell className="tabular-nums font-mono text-xs">
                      {row.result.stepCount}
                    </TableCell>
                    <TableCell className="text-xs text-muted">
                      {row.optimality === true
                        ? "Yes*"
                        : row.optimality === "conditional"
                          ? "Cond.*"
                          : "No"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <p className="mt-3 text-[11px] text-muted">
          *See each algorithm&apos;s Complexity &amp; Mistakes tab for exact
          completeness and optimality assumptions (unit costs, non-negative
          weights, admissible/consistent heuristics, or weight w = 1).
        </p>
      </CardContent>
    </Card>
  );
}
