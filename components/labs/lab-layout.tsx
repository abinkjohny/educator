"use client";

import type { ReactNode } from "react";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable, type TraceTableColumn } from "@/components/engine/trace-table";
import type { UseTracePlaybackReturn } from "@/components/engine/use-trace-playback";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { ModeText } from "@/components/learning/mode-text";
import { PageHeader } from "@/components/shell/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PseudocodeLine, TraceStep } from "@/lib/engine/types";

export interface LabPageProps {
  title: string;
  everyday: string;
  exam: string;
  /** Links to the other labs. */
  nav: ReactNode;
  children: ReactNode;
}

/** The frame of every lab page: title, summary, links to the other labs, then the lab. */
export function LabPage({ title, everyday, exam, nav, children }: LabPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} summary={<ModeText everyday={everyday} exam={exam} />} />
      {nav}
      {children}
    </div>
  );
}

export interface LabLayoutProps<TState> {
  /** Names the lab's parts for screen readers, as in "Bubble Sort playback controls". */
  name: string;
  steps: readonly TraceStep<TState>[];
  currentStep: TraceStep<TState>;
  playback: UseTracePlaybackReturn<TState>;
  pseudocode: readonly PseudocodeLine[];
  /** Columns of the trace table, between the step number and the note. */
  columns: readonly TraceTableColumn<TState>[];
  /**
   * Where the trace table goes. `below` gives it the full width. `beside` puts it
   * under the pseudocode, and shows the text of the current step above the visual.
   */
  trace: "below" | "beside";
  /** Text under the title of a trace table that is `below`. */
  traceSummary?: ReactNode;
  /** Sets the maximum height of the trace table. */
  traceFrameClassName?: string;
  /** Presets and inputs. */
  controls?: ReactNode;
  /** Figures between the controls and the visual. */
  stats?: ReactNode;
  visual: ReactNode;
  /** The same problem solved by the other algorithms. */
  comparison?: ReactNode;
  studyTabs?: ReactNode;
}

/** The parts of a lab that plays an execution trace, in the order that all labs share. */
export function LabLayout<TState>({
  name,
  steps,
  currentStep,
  playback,
  pseudocode,
  columns,
  trace,
  traceSummary,
  traceFrameClassName,
  controls,
  stats,
  visual,
  comparison,
  studyTabs,
}: LabLayoutProps<TState>) {
  const { mode } = useLearningMode();

  const playbackControls = (
    <PlaybackControls playback={playback} ariaLabel={`${name} playback controls`} />
  );
  const traceTable = (
    <TraceTable
      steps={steps}
      activeStepIndex={currentStep.index}
      caption={`${name} execution trace`}
      frameClassName={traceFrameClassName}
      columns={[
        ...columns,
        {
          id: "why",
          header: mode === "everyday" ? "Everyday Note" : "Exam Note",
          render: (step) => step.explanation[mode],
        },
      ]}
    />
  );

  if (trace === "beside") {
    return (
      <>
        {controls}
        {stats}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-4 xl:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>{currentStep.label}</CardTitle>
                <CardDescription>
                  <ModeText
                    everyday={currentStep.explanation.everyday}
                    exam={currentStep.explanation.exam}
                  />
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {visual}
                {playbackControls}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-4 xl:col-span-5">
            <PseudocodePanel lines={pseudocode} activeLine={currentStep.pseudocodeLine} />
            {traceTable}
          </div>
        </div>
        {comparison}
        {studyTabs}
      </>
    );
  }

  return (
    <>
      {controls}
      {stats}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {visual}
          <Card>
            <CardContent>{playbackControls}</CardContent>
          </Card>
        </div>
        <PseudocodePanel
          lines={pseudocode}
          activeLine={currentStep.pseudocodeLine}
          title={`${name} Pseudocode`}
        />
      </div>
      {comparison}
      <Card>
        <CardHeader>
          <CardTitle>Execution Trace Table</CardTitle>
          {traceSummary ? <CardDescription>{traceSummary}</CardDescription> : null}
        </CardHeader>
        <CardContent>{traceTable}</CardContent>
      </Card>
      {studyTabs}
    </>
  );
}
