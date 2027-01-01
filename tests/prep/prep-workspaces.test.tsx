import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { FlashcardsWorkspace } from "@/components/labs/prep/flashcards-workspace";
import { GlossaryWorkspace } from "@/components/labs/prep/glossary-workspace";
import { PenAndPaperWorkspace } from "@/components/labs/prep/pen-and-paper-workspace";
import { PracticeWorkspace } from "@/components/labs/prep/practice-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ThemeProvider } from "@/components/theme/theme-provider";

function wrap(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LearningModeSwitcher />
        {ui}
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("M10 Exam & Interview Preparation workspaces", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("supports Reveal Next Step, Reveal All, and Hide & Practice on Pen & Paper", async () => {
    const user = userEvent.setup();
    wrap(<PenAndPaperWorkspace />);

    expect(screen.getByText(/Showing 1 \//i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reveal next step" }));
    expect(screen.getByText(/Showing 2 \//i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Hide & practice" }));
    expect(screen.getByText(/Trace hidden so you can solve/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reveal all" }));
    expect(screen.getByText(/Final Answer:/i)).toBeInTheDocument();
  });

  it("starts at the first step when revealing a hidden solution", async () => {
    const user = userEvent.setup();
    wrap(<PenAndPaperWorkspace />);
    await user.click(screen.getByRole("button", { name: "Reveal all" }));
    await user.click(screen.getByRole("button", { name: "Hide & practice" }));
    await user.click(screen.getByRole("button", { name: "Reveal next step" }));
    expect(screen.getByText(/Showing 1 \//)).toBeInTheDocument();
    expect(screen.queryByText(/Final Answer:/i)).not.toBeInTheDocument();
  });

  it("reveals the full search trace and labels grouped Knapsack steps", async () => {
    const user = userEvent.setup();
    wrap(<PenAndPaperWorkspace />);

    await user.click(screen.getByRole("button", { name: /BFS on Tiny Exam Grid/ }));
    await user.click(screen.getByRole("button", { name: "Reveal all" }));
    const bfs = within(screen.getByRole("table"));
    expect(bfs.getAllByRole("row")).toHaveLength(15); // header and 14 steps
    expect(bfs.getByRole("columnheader", { name: "Queue" })).toBeInTheDocument();
    expect(bfs.getAllByRole("row")[2]).toHaveTextContent("(0,1), (1,0)");

    await user.click(screen.getByRole("button", { name: /A\* Search/ }));
    await user.click(screen.getByRole("button", { name: "Reveal next step" }));
    const astar = within(screen.getByRole("table"));
    expect(astar.getAllByRole("row")).toHaveLength(3);
    expect(astar.getAllByRole("columnheader").map((cell) => cell.textContent))
      .toEqual(["Step", "Action", "Current", "g", "h", "f", "Open", "Note"]);

    await user.click(screen.getByRole("button", { name: /Knapsack/ }));
    await user.click(screen.getByRole("button", { name: "Reveal all" }));
    expect(screen.getByRole("cell", { name: "2–8" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "23" })).toBeInTheDocument();
  });

  it("reveals the bounds alongside all 14 Alpha-Beta steps", async () => {
    const user = userEvent.setup();
    wrap(<PenAndPaperWorkspace />);
    await user.click(screen.getByRole("button", { name: /Alpha-Beta Pruning/ }));
    await user.click(screen.getByRole("button", { name: "Reveal all" }));

    const table = within(screen.getByRole("table"));
    expect(table.getAllByRole("row")).toHaveLength(15);
    expect(table.getAllByRole("columnheader").map((cell) => cell.textContent))
      .toEqual(["Step", "Action", "Node", "α", "β", "Pruned", "Note"]);
  });

  it("filters Quizzes, scores answers, and renders Revision Matrix & Python Templates", async () => {
    const user = userEvent.setup();
    wrap(<PracticeWorkspace />);

    await user.selectOptions(screen.getByLabelText("Quiz category filter"), "complexity");
    await user.click(screen.getByRole("button", { name: "Θ(n log n)" }));
    expect(screen.getByText("Score: 1 / 1 (100%)")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Revision Matrix \(33\)/i }));
    const table = screen.getByRole("table", { name: "Algorithm revision matrix" });
    // 1 header row + 33 algorithm rows
    expect(within(table).getAllByRole("row")).toHaveLength(34);

    await user.click(screen.getByRole("tab", { name: "Python Templates" }));
    expect(
      screen.getByText(/Educator never executes arbitrary user-submitted Python code/i),
    ).toBeInTheDocument();
  });

  it("supports Flashcard reveal, mark known, review again, and missed-only queue", async () => {
    const user = userEvent.setup();
    wrap(<FlashcardsWorkspace />);

    await user.click(screen.getByRole("button", { name: "Reveal answer" }));
    expect(screen.getByText(/swaps nothing at all/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Review again" }));
    expect(screen.getByText("Review: 1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Missed \/ Review Again \(1\)/i }));
    expect(screen.getByText(/Card 1 \/ 1/i)).toBeInTheDocument();
  });

  it("uses flashcard shortcuts without a click, but never takes keys from a focused control", async () => {
    const user = userEvent.setup();
    wrap(<FlashcardsWorkspace />);

    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Hide answer" })).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText(/Card 2 \//)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reveal answer" })).toBeInTheDocument();

    screen.getByRole("button", { name: "Mark known" }).focus();
    await user.keyboard(" ");
    expect(screen.getByText("Known: 1")).toBeInTheDocument();
    expect(screen.getByText(/Card 3 \//)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reveal answer" })).toBeInTheDocument();

    screen.getByRole("combobox", { name: "Flashcard track filter" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText(/Card 3 \//)).toBeInTheDocument();

    screen.getByRole("radio", { name: "Everyday" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Exam / Interview" })).toBeChecked();
    expect(screen.getByText(/Card 3 \//)).toBeInTheDocument();
  });

  it("filters Glossary live by search query and track", async () => {
    const user = userEvent.setup();
    wrap(<GlossaryWorkspace />);

    await user.type(screen.getByLabelText("Search glossary terms"), "admissible");
    expect(screen.getByText("Admissible Heuristic")).toBeInTheDocument();
    expect(screen.getByText("Showing 1 term")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Glossary track filter"), "shell");
    expect(screen.getByText(/No glossary entries match/i)).toBeInTheDocument();
  });

  it("offers to clear filters that match nothing, then moves focus to a filter", async () => {
    const user = userEvent.setup();
    const clear = async (message: string) => {
      expect(screen.getByRole("status")).toHaveTextContent(message);
      await user.click(screen.getByRole("button", { name: "Clear filters" }));
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    };

    const glossary = wrap(<GlossaryWorkspace />);
    const search = screen.getByLabelText("Search glossary terms");
    await user.type(search, "admissible");
    await user.selectOptions(screen.getByLabelText("Glossary track filter"), "shell");
    await clear("No glossary entries match these filters.");
    expect(search).toHaveFocus();
    expect(search).toHaveValue("");
    expect(screen.getByLabelText("Glossary track filter")).toHaveValue("all");
    glossary.unmount();

    const flashcards = wrap(<FlashcardsWorkspace />);
    await user.click(screen.getByRole("button", { name: /Missed/ }));
    await clear("No cards match these filters.");
    expect(screen.getByLabelText("Flashcard track filter")).toHaveFocus();
    expect(screen.getByText(/^Card 1 \//)).toBeInTheDocument();
    flashcards.unmount();

    wrap(<PracticeWorkspace />);
    await user.selectOptions(screen.getByLabelText("Quiz track filter"), "shell");
    await user.selectOptions(screen.getByLabelText("Quiz category filter"), "tracing");
    await clear("No questions match these filters.");
    expect(screen.getByLabelText("Quiz track filter")).toHaveFocus();
    expect(screen.getAllByRole("group").length).toBeGreaterThan(10);
  });
});
