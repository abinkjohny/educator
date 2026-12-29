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
import {
  TSP_EXACT_MAX_CITIES,
  formatCost,
  runTspArena,
} from "@/lib/algorithms/smps/optimization/tsp";
import type {
  TspCity,
  TspOptions,
} from "@/lib/algorithms/smps/optimization/tsp/types";

export interface TspArenaPanelProps {
  cities: readonly TspCity[];
  options: TspOptions;
  activeSlug: string;
}

export function TspArenaPanel({
  cities,
  options,
  activeSlug,
}: TspArenaPanelProps) {
  const arena = useMemo(() => runTspArena(cities, options), [cities, options]);
  const minCost = Math.min(...arena.rows.map((r) => r.bestCost));

  return (
    <Card>
      <CardHeader>
        <CardTitle>TSP Arena Comparison (All 5 Solvers)</CardTitle>
        <CardDescription>
          Executed live on the same {cities.length} cities using deterministic seed{" "}
          <strong className="font-mono">{options.seed ?? 42}</strong>.{" "}
          {arena.exactCost !== null ? (
            <>
              Exact branch-and-bound optimal tour length:{" "}
              <strong className="font-mono text-foreground">
                {formatCost(arena.exactCost)}
              </strong>
              .
            </>
          ) : (
            <>
              Exact oracle disabled above {TSP_EXACT_MAX_CITIES} cities to keep
              browser execution instantaneous.
            </>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table aria-label="TSP Arena comparison table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Solver</TableHeaderCell>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell>Best Length</TableHeaderCell>
                <TableHeaderCell>Gap vs Exact</TableHeaderCell>
                <TableHeaderCell>Evaluations</TableHeaderCell>
                <TableHeaderCell>Iterations</TableHeaderCell>
                <TableHeaderCell>Inspect</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {arena.rows.map((row) => {
                const isWinner = Math.abs(row.bestCost - minCost) < 1e-6;
                return (
                  <TableRow key={row.slug}>
                    <TableCell className="font-medium text-foreground">
                      <span className="inline-flex items-center gap-2">
                        {row.name}
                        {isWinner ? <Badge variant="success">Best</Badge> : null}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={row.stochastic ? "accent" : "neutral"}>
                        {row.stochastic ? "Seeded" : "Deterministic"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {formatCost(row.bestCost)}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {row.optimalGapPct !== null
                        ? row.optimalGapPct < 0.05
                          ? "0.0% (Optimal)"
                          : `+${row.optimalGapPct.toFixed(1)}%`
                        : "n > 9"}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {row.evaluations}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {row.iterations}
                    </TableCell>
                    <TableCell>
                      {row.slug === activeSlug ? (
                        <span className="text-xs font-medium text-muted">Active</span>
                      ) : (
                        <Link
                          href={`/smps/optimization/tsp/${row.slug}`}
                          className="text-xs font-semibold text-primary-text hover:underline"
                        >
                          Open
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
