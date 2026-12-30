import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/cn";
import type { TraceStep } from "@/lib/engine/types";

export interface TraceTableColumn<TState> {
  readonly id: string;
  readonly header: string;
  readonly render: (step: TraceStep<TState>) => ReactNode;
  readonly className?: string;
}

export interface TraceTableProps<TState> {
  steps: readonly TraceStep<TState>[];
  columns: readonly TraceTableColumn<TState>[];
  activeStepIndex?: number;
  /** Optional limit for Pen & Paper reveal-next-step practice mode. */
  revealedCount?: number;
  caption?: string;
  /** Classes for the scrolling frame. Sets the maximum height. */
  frameClassName?: string;
  className?: string;
}

export function TraceTable<TState>({
  steps,
  columns,
  activeStepIndex,
  revealedCount,
  caption = "Execution trace table",
  frameClassName = "max-h-80",
  className,
}: TraceTableProps<TState>) {
  const visibleSteps =
    revealedCount !== undefined ? steps.slice(0, Math.max(0, revealedCount)) : steps;

  return (
    <Table className={className} frameClassName={frameClassName} aria-label={caption}>
      <TableHead>
        <TableRow>
          <TableHeaderCell className="w-12">Step</TableHeaderCell>
          {columns.map((col) => (
            <TableHeaderCell key={col.id} className={col.className}>
              {col.header}
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {visibleSteps.map((step) => {
          const isActive = activeStepIndex === step.index;
          return (
            <TableRow
              key={step.index}
              aria-current={isActive ? "step" : undefined}
              className={cn(isActive && "bg-primary-subtle")}
            >
              <TableCell className="tabular-nums font-mono text-xs text-muted">
                {step.index + 1}
              </TableCell>
              {columns.map((col) => (
                <TableCell key={col.id} className={cn("text-xs", col.className)}>
                  {col.render(step)}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
        {visibleSteps.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length + 1} className="text-center text-xs text-muted">
              No trace steps revealed yet.
            </TableCell>
          </TableRow>
        ) : null}
      </TableBody>
    </Table>
  );
}
