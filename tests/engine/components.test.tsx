import { useMemo } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlaybackControls } from "@/components/engine/playback-controls";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable } from "@/components/engine/trace-table";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { VizLegend } from "@/components/engine/viz-legend";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { binarySearchDefinition } from "@/lib/preview/binary-search";

function Harness() {
  const trace = useMemo(
    () =>
      binarySearchDefinition.run({
        values: [4, 11, 18, 25, 34, 42, 57, 68, 79],
        target: 31,
      }),
    [],
  );
  const playback = useTracePlayback(trace.steps);

  return (
    <div>
      <PlaybackControls playback={playback} />
      <PseudocodePanel
        lines={binarySearchDefinition.pseudocode}
        activeLine={playback.currentStep?.pseudocodeLine}
      />
      <TraceTable
        steps={trace.steps}
        activeStepIndex={playback.state.stepIndex}
        revealedCount={2}
        columns={[
          { id: "label", header: "Event", render: (s) => s.label },
        ]}
      />
    </div>
  );
}

describe("M3 engine UI components", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("controls playback via buttons, scrubber, speed, and keyboard", async () => {
    const user = userEvent.setup();
    render(
      <LearningModeProvider>
        <Harness />
      </LearningModeProvider>,
    );

    expect(screen.getByText("Step 1 / 5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText("Step 2 / 5")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("slider", { name: "Trace step scrubber" }), {
      target: { value: "4" },
    });
    expect(screen.getByText("Step 5 / 5")).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: "Playback speed" }), "2");
    expect(screen.getByRole("combobox", { name: "Playback speed" })).toHaveValue("2");

    const region = screen.getByRole("region", { name: "Algorithm playback controls" });
    fireEvent.keyDown(region, { key: "Home" });
    expect(screen.getByText("Step 1 / 5")).toBeInTheDocument();
  });

  // Each tick needs its own act() so React re-renders between ticks, as it
  // does in a browser. One large advance hides a timer that stops too early.
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it.each([
    ["0.5", 1400],
    ["1", 700],
    ["2", 350],
    ["4", 175],
  ])("plays one step per tick to the end at %sx", (speed, intervalMs) => {
    vi.useFakeTimers();
    render(
      <LearningModeProvider>
        <Harness />
      </LearningModeProvider>,
    );

    fireEvent.change(screen.getByRole("combobox", { name: "Playback speed" }), {
      target: { value: speed },
    });
    fireEvent.click(screen.getByRole("button", { name: "Play playback" }));

    for (const step of [2, 3, 4]) {
      tick(intervalMs);
      expect(screen.getByText(`Step ${step} / 5`)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Pause playback" })).toBeInTheDocument();
    }
    tick(intervalMs);
    expect(screen.getByText("Step 5 / 5")).toBeInTheDocument();
    expect(screen.getByText("Replay")).toBeInTheDocument();
  });

  it.each([
    ["Pause playback", "Step 3 / 5"],
    ["Next step", "Step 4 / 5"],
    ["Previous step", "Step 2 / 5"],
    ["Reset playback", "Step 1 / 5"],
  ])("stops the timer when %s is pressed", (name, expected) => {
    vi.useFakeTimers();
    render(
      <LearningModeProvider>
        <Harness />
      </LearningModeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Play playback" }));
    tick(700);
    tick(700);
    fireEvent.click(screen.getByRole("button", { name }));
    expect(screen.getByText(expected)).toBeInTheDocument();
    tick(700);
    tick(700);
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it("highlights active pseudocode line and respects TraceTable revealedCount", () => {
    render(
      <LearningModeProvider>
        <Harness />
      </LearningModeProvider>,
    );

    const activeLine = screen
      .getByRole("list", { name: "Pseudocode" })
      .querySelector('[aria-current="step"]');
    expect(activeLine).not.toBeNull();
    expect(activeLine?.textContent).toContain("▸");

    // Header row + 2 revealed rows = 3 rows total
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  it("renders all 11 semantic visualization states in VizLegend", () => {
    render(<VizLegend />);
    expect(screen.getAllByRole("listitem")).toHaveLength(11);
    expect(screen.getByText("Frontier / OPEN")).toBeInTheDocument();
    expect(screen.getByText("Visited / CLOSED")).toBeInTheDocument();
    expect(screen.getByText("Final Path")).toBeInTheDocument();
    expect(screen.getByText("Conflict")).toBeInTheDocument();
  });
});
