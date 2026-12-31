"use client";

import type { ReactNode } from "react";
import { PracticeQuiz } from "@/components/labs/dsa/practice-quiz";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import type { PracticeQuestion, WorkedExample } from "@/lib/algorithms/dsa/types";
import { cn } from "@/lib/cn";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

/** What every lab's metadata has, in all tracks. */
export interface LabMetadata extends AlgorithmMetadata {
  readonly slug: string;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}

export interface LabStudyTabsProps {
  metadata: LabMetadata;
  /** Shown as the title of the Python template. */
  pythonFile: string;
  /** Content of the complexity tab. A lab without it has no such tab. */
  complexity?: { label: string; content: ReactNode };
  /** Shown below the two summaries. */
  overviewNote?: ReactNode;
  /** Parts that the lab doesn't show. */
  hide?: readonly ("worked-example" | "analogy-and-properties")[];
  /** Tighter text, and no highlight on the summary of the active mode. */
  compact?: boolean;
}

/**
 * The study tabs below a lab. All text comes from the algorithm's metadata. The
 * tracks looked slightly different before they shared these tabs, and still do:
 * see `compact`, `hide`, and the checks of `metadata.track`.
 */
export function LabStudyTabs({
  metadata,
  pythonFile,
  complexity,
  overviewNote,
  hide = [],
  compact = false,
}: LabStudyTabsProps) {
  const items: TabItem[] = [
    {
      id: "overview",
      label: "Everyday vs Exam",
      content: (
        <div className="space-y-4">
          <Summaries
            metadata={metadata}
            compact={compact}
            showDetails={!hide.includes("analogy-and-properties")}
          />
          {overviewNote}
        </div>
      ),
    },
  ];

  if (!hide.includes("worked-example")) {
    items.push({
      id: "worked-example",
      label: "Worked Example",
      content: <WorkedExampleText metadata={metadata} compact={compact} />,
    });
  }

  if (complexity) items.push({ id: "complexity", ...complexity });

  items.push(
    {
      id: "python",
      label: "Python Template",
      content: (
        <div className="space-y-2">
          {compact ? null : (
            <p className="text-xs text-muted">
              Read-only reference template. Educator never executes user-submitted Python code.
            </p>
          )}
          <CodeBlock code={metadata.pythonTemplate ?? ""} language="python" title={pythonFile} />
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
  );

  return (
    <Tabs key={metadata.slug} items={items} ariaLabel={`${metadata.name} study sections`} />
  );
}

function WorkedExampleText({ metadata, compact }: { metadata: LabMetadata; compact: boolean }) {
  const { title, inputLabel, summary, steps, finalAnswer } = metadata.workedExample;
  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p
        className={cn("font-mono text-xs", compact ? "text-muted" : "text-foreground-secondary")}
      >
        {compact ? null : "Input: "}
        {inputLabel}
      </p>
      <p
        className={cn(
          "text-sm text-foreground-secondary",
          metadata.track !== "smps" && "leading-relaxed",
        )}
      >
        {summary}
      </p>
      {steps ? (
        <div className="group space-y-2">
          {/* A narrow frame can end exactly between two columns, so nothing looks cut off.
              The frame is a region only while it can scroll, see ScrollArea. */}
          <p className="hidden text-xs text-muted group-has-[[role=region]]:block">
            Scroll the table sideways to see all {steps.columns.length} columns.
          </p>
          <Table aria-label="Steps of the worked example">
            <TableHead>
              <TableRow>
                {steps.columns.map((column) => (
                  <TableHeaderCell key={column}>{column}</TableHeaderCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {steps.rows.map((row) => (
                <TableRow key={row[0]}>
                  {row.map((cell, i) => (
                    <TableCell key={steps.columns[i]} className="whitespace-nowrap font-mono text-xs">
                      {cell}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
      <div className="inline-block rounded-md border-2 border-primary bg-primary-subtle px-3 py-1.5 font-mono text-sm font-semibold text-primary-text">
        {metadata.track === "dsa" ? "Final answer: " : null}
        {finalAnswer}
      </div>
    </div>
  );
}

function Summaries({
  metadata,
  compact,
  showDetails,
}: {
  metadata: LabMetadata;
  compact: boolean;
  showDetails: boolean;
}) {
  const { mode } = useLearningMode();
  const isDsa = metadata.track === "dsa";

  const card = (cardMode: typeof mode, badge: ReactNode, text: string, details: ReactNode) => {
    const active = mode === cardMode;
    return (
      <div
        className={cn(
          "space-y-2 rounded-lg border p-4",
          active && !compact
            ? "border-primary bg-primary-subtle"
            : "border-border bg-surface-muted",
        )}
      >
        {isDsa ? (
          <div className="flex items-center gap-2">
            {badge}
            {active ? (
              <span className="text-xs font-medium text-primary-text">Active mode</span>
            ) : null}
          </div>
        ) : (
          badge
        )}
        <p className={cn("text-sm text-foreground", !compact && "leading-relaxed")}>{text}</p>
        {showDetails ? details : null}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {card(
        "everyday",
        <Badge variant="primary">Everyday</Badge>,
        metadata.everyday.summary,
        <p className={cn("text-xs text-foreground-secondary", isDsa && "leading-relaxed")}>
          <strong>Analogy:</strong> {metadata.everyday.analogy}
        </p>,
      )}
      {card(
        "exam",
        <Badge variant="accent">Exam / Interview</Badge>,
        metadata.exam.formalDefinition,
        <PlainList items={metadata.exam.properties} />,
      )}
    </div>
  );
}

/** A small bulleted list inside a study tab. */
export function PlainList({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-4 text-xs text-foreground-secondary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export interface ComplexityTableProps {
  metadata: LabMetadata;
  /** Headers of the four columns that every algorithm has. */
  headers?: readonly [best: string, average: string, worst: string, space: string];
  /** Columns after those four. */
  extra?: readonly {
    readonly header: string;
    readonly value: string;
    readonly className?: string;
  }[];
}

export function ComplexityTable({
  metadata,
  headers = ["Best", "Average", "Worst", "Space"],
  extra = [],
}: ComplexityTableProps) {
  const { best, average, worst, space } = metadata.complexity;
  return (
    <Table aria-label={`${metadata.name} complexity table`}>
      <TableHead>
        <TableRow>
          {[...headers, ...extra.map(({ header }) => header)].map((header) => (
            <TableHeaderCell key={header}>{header}</TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          {[best, average, worst, space].map((value, index) => (
            <TableCell key={headers[index]} className="font-mono">
              {value}
            </TableCell>
          ))}
          {extra.map(({ header, value, className }) => (
            <TableCell key={header} className={className}>
              {value}
            </TableCell>
          ))}
        </TableRow>
      </TableBody>
    </Table>
  );
}

export function CommonMistakes({ metadata }: { metadata: LabMetadata }) {
  return (
    <div className="space-y-1.5 rounded-lg border border-border bg-surface-muted p-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
        Common Exam Mistakes
      </h3>
      <PlainList items={metadata.exam.commonMistakes} />
    </div>
  );
}
