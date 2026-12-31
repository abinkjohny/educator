"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { TraceTableColumn } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { AlgorithmNav, type AlgorithmNavItem } from "@/components/labs/algorithm-nav";
import { ArrayBarVisualizer, type BarMark } from "@/components/labs/dsa/array-bar-visualizer";
import { BinarySearchVisualizer } from "@/components/labs/dsa/binary-search-visualizer";
import { LabLayout, LabPage } from "@/components/labs/lab-layout";
import { ComplexityTable, LabStudyTabs, PlainList } from "@/components/labs/lab-study-tabs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DSA_ALGORITHMS,
  DSA_PRESETS,
  getDsaAlgorithmBySlug,
  parseNumberArrayInput,
  parseTargetInput,
  type BinarySearchAlgorithmDefinition,
  type DsaAlgorithmMetadata,
  type DsaAlgorithmSlug,
  type SortingAlgorithmDefinition,
  type SortingState,
} from "@/lib/algorithms/dsa";
import type { BinarySearchState } from "@/lib/algorithms/dsa/binary-search";

export interface DsaLabWorkspaceProps {
  slug: DsaAlgorithmSlug;
}

const DSA_NAV: readonly AlgorithmNavItem[] = DSA_ALGORITHMS.map(({ slug, definition }) => ({
  slug,
  name: definition.metadata.name,
  href: `/dsa/${slug}`,
}));

interface SortView {
  readonly legend: readonly BarMark[];
  readonly note?: string;
}

/** How the picture explains each sort. */
const SORT_VIEWS: Record<Exclude<DsaAlgorithmSlug, "binary-search">, SortView> = {
  "bubble-sort": { legend: ["CUR", "SWAP", "RNG", "OK"] },
  "insertion-sort": {
    legend: ["CUR", "NEW", "OLD", "OK"],
    note: "The key waits outside the array while larger values move one slot to the right. The dashed bar is the slot that is free for the next value.",
  },
  "merge-sort": {
    legend: ["CUR", "NEW", "OLD", "RNG", "OK"],
    note: "A merge first copies both halves to Left and Right. It then compares the first value left in each copy and writes the smaller one back into the array. Dashed bars are old values that the merge will overwrite.",
  },
  "quick-sort": { legend: ["CUR", "SWAP", "PIV", "RNG", "OK"] },
};

const SORTING_COLUMNS: readonly TraceTableColumn<SortingState>[] = [
  {
    id: "label",
    header: "Operation",
    render: (step) => <span className="font-medium text-foreground">{step.label}</span>,
  },
  {
    id: "array",
    header: "Array Snapshot",
    render: (step) => (
      <span className="tabular-nums font-mono text-foreground-secondary">
        [{step.state.array.join(", ")}]
        {step.state.held?.map(({ name, values, used }) => (
          <span key={name} className="block text-muted">
            {name}: {values.slice(used).join(", ") || "none left"}
          </span>
        ))}
      </span>
    ),
  },
  {
    id: "metrics",
    header: "Cmp / Writes",
    render: (step) => (
      <span className="tabular-nums font-mono text-muted">
        {step.state.metrics.comparisons} / {step.state.metrics.writes}
      </span>
    ),
  },
];

const SEARCH_COLUMNS: readonly TraceTableColumn<BinarySearchState>[] = [
  {
    id: "bounds",
    header: "lo / mid / hi",
    render: (step) => (
      <span className="tabular-nums font-mono text-foreground">
        {step.state.low} / {step.state.mid ?? "—"} / {step.state.high}
      </span>
    ),
  },
  {
    id: "label",
    header: "Check",
    render: (step) => <span className="font-medium text-foreground">{step.label}</span>,
  },
];

function getDefaultValuesForSlug(slug: DsaAlgorithmSlug): number[] {
  const classic = DSA_PRESETS[0].values;
  if (slug === "binary-search") {
    return [...classic].sort((a, b) => a - b);
  }
  return [...classic];
}

function SortingLabPanel({
  definition,
  values,
  view,
}: {
  definition: SortingAlgorithmDefinition;
  values: readonly number[];
  view: SortView;
}) {
  const trace = useMemo(() => definition.run({ values }), [definition, values]);
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  return (
    <div className="space-y-4">
      <LabLayout
        name={definition.metadata.name}
        steps={trace.steps}
        currentStep={currentStep}
        playback={playback}
        pseudocode={definition.pseudocode}
        columns={SORTING_COLUMNS}
        trace="below"
        traceSummary={`${trace.steps.length} recorded steps`}
        visual={
          <ArrayBarVisualizer
            state={currentStep.state}
            legend={view.legend}
            note={view.note}
            label={`${definition.metadata.name} visualization`}
            isComplete={currentStep.isComplete}
          />
        }
      />
    </div>
  );
}

function BinarySearchLabPanel({
  definition,
  values,
  target,
  onSortAscending,
}: {
  definition: BinarySearchAlgorithmDefinition;
  values: readonly number[];
  target: number;
  onSortAscending: () => void;
}) {
  const trace = useMemo(
    () => definition.run({ values, target }),
    [definition, values, target],
  );
  const playback = useTracePlayback(trace.steps);
  const currentStep = playback.currentStep ?? trace.steps[0];

  return (
    <div className="space-y-4">
      <LabLayout
        name={definition.metadata.name}
        steps={trace.steps}
        currentStep={currentStep}
        playback={playback}
        pseudocode={definition.pseudocode}
        columns={SEARCH_COLUMNS}
        trace="below"
        traceSummary={
          <>
            Every probe shows the exact search window and invariant update ({trace.steps.length}{" "}
            steps).
          </>
        }
        visual={
          <BinarySearchVisualizer
            values={values}
            target={target}
            state={currentStep.state}
            onSortAscending={onSortAscending}
          />
        }
      />
    </div>
  );
}

function DsaComplexity({ metadata }: { metadata: DsaAlgorithmMetadata }) {
  return (
    <div className="space-y-4">
      <ComplexityTable
        metadata={metadata}
        headers={["Best Time", "Average Time", "Worst Time", "Aux Space"]}
        extra={[{ header: "Data Structure", value: metadata.dataStructure }]}
      />

      <p className="text-xs leading-relaxed text-muted">
        <strong>Assumptions:</strong> {metadata.complexity.assumptions}
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
            Common Exam Mistakes
          </h3>
          <PlainList items={metadata.exam.commonMistakes} />
        </div>

        <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
            Guarantees &amp; Applications
          </h3>
          {metadata.completeness ? (
            <p className="text-xs text-foreground-secondary">
              <strong>Complete:</strong>{" "}
              {metadata.completeness.value === true ? "Yes" : String(metadata.completeness.value)}{" "}
              — {metadata.completeness.assumptions}
            </p>
          ) : null}
          {metadata.optimality ? (
            <p className="text-xs text-foreground-secondary">
              <strong>Optimal:</strong>{" "}
              {metadata.optimality.value === true ? "Yes" : "No"} —{" "}
              {metadata.optimality.assumptions}
            </p>
          ) : null}
          <PlainList items={metadata.exam.applications} />
        </div>
      </div>
    </div>
  );
}

export function DsaLabWorkspace({ slug }: DsaLabWorkspaceProps) {
  const entry = getDsaAlgorithmBySlug(slug);
  const initialValues = getDefaultValuesForSlug(slug);

  const [values, setValues] = useState<number[]>(initialValues);
  const [rawArray, setRawArray] = useState<string>(initialValues.join(", "));
  const [arrayError, setArrayError] = useState<string | null>(null);

  const [target, setTarget] = useState<number>(DSA_PRESETS[0].defaultTarget);
  const [rawTarget, setRawTarget] = useState<string>(
    String(DSA_PRESETS[0].defaultTarget),
  );
  const [targetError, setTargetError] = useState<string | null>(null);

  if (!entry) {
    return null;
  }

  const metadata = entry.definition.metadata;
  const isSearch = entry.category === "searching";

  const handleApplyInput = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedValues = parseNumberArrayInput(rawArray);
    if (!parsedValues.ok) {
      setArrayError(parsedValues.error);
      return;
    }
    setArrayError(null);

    if (isSearch) {
      const parsedTarget = parseTargetInput(rawTarget);
      if (!parsedTarget.ok) {
        setTargetError(parsedTarget.error);
        return;
      }
      setTargetError(null);
      setTarget(parsedTarget.value);
    }

    setValues(parsedValues.value);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = DSA_PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }
    const nextValues = isSearch
      ? [...preset.values].sort((a, b) => a - b)
      : [...preset.values];
    setValues(nextValues);
    setRawArray(nextValues.join(", "));
    setArrayError(null);
    if (isSearch) {
      setTarget(preset.defaultTarget);
      setRawTarget(String(preset.defaultTarget));
      setTargetError(null);
    }
  };

  const handleSortAscending = () => {
    const sorted = [...values].sort((a, b) => a - b);
    setValues(sorted);
    setRawArray(sorted.join(", "));
    setArrayError(null);
  };

  return (
    <LabPage
      title={metadata.name}
      everyday={metadata.everyday.summary}
      exam={metadata.exam.formalDefinition}
      nav={<AlgorithmNav label="DSA algorithms" items={DSA_NAV} current={entry.slug} />}
    >
      <Card>
        <CardHeader>
          <CardTitle>Input &amp; Edge-Case Presets</CardTitle>
          <CardDescription>
            Choose a curated preset or enter up to 16 integers separated by
            commas or spaces.
            {isSearch ? " Presets are auto-sorted for Binary Search." : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {DSA_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                size="sm"
                variant="outline"
                onClick={() => handleSelectPreset(preset.id)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <form
            onSubmit={handleApplyInput}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <label className="flex-1 space-y-1 text-xs font-medium text-foreground-secondary">
              <span>Array integers (e.g., 38, 12, -4, 0, 29)</span>
              <Input
                value={rawArray}
                invalid={arrayError !== null}
                onChange={(event) => setRawArray(event.target.value)}
                aria-label="Custom array input"
                placeholder="38, 12, 45, 7, 29"
              />
            </label>

            {isSearch ? (
              <label className="space-y-1 text-xs font-medium text-foreground-secondary sm:w-32">
                <span>Target</span>
                <Input
                  value={rawTarget}
                  invalid={targetError !== null}
                  onChange={(event) => setRawTarget(event.target.value)}
                  aria-label="Search target input"
                  placeholder="29"
                />
              </label>
            ) : null}

            <Button type="submit" size="md">
              Apply
            </Button>
          </form>

          {arrayError ? (
            <p role="alert" className="text-xs font-medium text-error-text">
              {arrayError}
            </p>
          ) : null}
          {targetError ? (
            <p role="alert" className="text-xs font-medium text-error-text">
              {targetError}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {entry.category === "sorting" ? (
        <SortingLabPanel
          definition={entry.definition}
          values={values}
          view={SORT_VIEWS[entry.slug]}
        />
      ) : (
        <BinarySearchLabPanel
          definition={entry.definition}
          values={values}
          target={target}
          onSortAscending={handleSortAscending}
        />
      )}

      <LabStudyTabs
        metadata={metadata}
        pythonFile={`${metadata.slug}.py`}
        complexity={{
          label: "Complexity & Mistakes",
          content: <DsaComplexity metadata={metadata} />,
        }}
      />
    </LabPage>
  );
}
