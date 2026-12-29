import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { FlashcardsWorkspace } from "@/components/labs/prep/flashcards-workspace";
import { GlossaryWorkspace } from "@/components/labs/prep/glossary-workspace";
import { PenAndPaperWorkspace } from "@/components/labs/prep/pen-and-paper-workspace";
import { PracticeWorkspace } from "@/components/labs/prep/practice-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";

function wrap(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>{ui}</LearningModeProvider>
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

  it("filters Glossary live by search query and track", async () => {
    const user = userEvent.setup();
    wrap(<GlossaryWorkspace />);

    await user.type(screen.getByLabelText("Search glossary terms"), "admissible");
    expect(screen.getByText("Admissible Heuristic")).toBeInTheDocument();
    expect(screen.getByText("Showing 1 term")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Glossary track filter"), "shell");
    expect(screen.getByText(/No glossary entries match/i)).toBeInTheDocument();
  });
});
