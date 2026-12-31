import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useTracePlayback } from "@/components/engine/use-trace-playback";
import { LabLayout } from "@/components/labs/lab-layout";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { bubbleSortDefinition } from "@/lib/algorithms/dsa/bubble-sort";

const { steps } = bubbleSortDefinition.run({ values: [3, 1, 2] });

function Lab({ trace }: { trace: "below" | "beside" }) {
  const playback = useTracePlayback(steps);
  return (
    <LabLayout
      name="Bubble Sort"
      steps={steps}
      currentStep={playback.currentStep ?? steps[0]}
      playback={playback}
      pseudocode={bubbleSortDefinition.pseudocode}
      columns={[{ id: "array", header: "Array", render: ({ state }) => state.array.join(" ") }]}
      trace={trace}
      controls={<p>Controls</p>}
      visual={<p>Visual</p>}
      comparison={<p>Comparison</p>}
      studyTabs={<p>Study tabs</p>}
    />
  );
}

describe("lab layout", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it.each(["below", "beside"] as const)(
    "keeps the order of the parts and adds the notes (trace table %s)",
    async (trace) => {
      const user = userEvent.setup();
      const { container } = render(
        <LearningModeProvider>
          <LearningModeSwitcher />
          <Lab trace={trace} />
        </LearningModeProvider>,
      );

      const text = container.textContent ?? "";
      const parts = ["Controls", "Visual", "Comparison", "Study tabs"].map((part) =>
        text.indexOf(part),
      );
      expect(parts).toEqual([...parts].sort((a, b) => a - b));
      expect(parts).not.toContain(-1);

      const table = screen.getByRole("table", { name: "Bubble Sort execution trace" });
      const headers = () =>
        within(table)
          .getAllByRole("columnheader")
          .map((header) => header.textContent);
      expect(headers()).toEqual(["Step", "Array", "Everyday Note"]);
      expect(table).toHaveTextContent(steps[1].explanation.everyday);

      await user.click(screen.getByRole("radio", { name: /Exam/ }));
      expect(headers()).toEqual(["Step", "Array", "Exam Note"]);
      expect(table).toHaveTextContent(steps[1].explanation.exam);

      await user.click(screen.getByRole("button", { name: "Next step" }));
      expect(within(table).getAllByRole("row")[2]).toHaveAttribute("aria-current", "step");
    },
  );
});
