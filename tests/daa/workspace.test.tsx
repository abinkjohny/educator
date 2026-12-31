import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { DaaLabWorkspace } from "@/components/labs/daa/daa-lab-workspace";
import { MathFormula } from "@/components/math/math-formula";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ThemeProvider } from "@/components/theme/theme-provider";
import type { DaaTopicSlug } from "@/lib/algorithms/daa/types";

function renderDaa(slug: DaaTopicSlug) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LearningModeSwitcher />
        <DaaLabWorkspace key={slug} slug={slug} />
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("MathFormula KaTeX renderer", () => {
  it("renders inline and display equations and handles malformed TeX safely", () => {
    const { container, rerender } = render(
      <MathFormula tex="T(n) = 2T(n/2) + n" ariaLabel="Merge sort recurrence" />,
    );
    expect(container.querySelector(".katex")).toBeInTheDocument();
    expect(screen.getByRole("math", { name: "Merge sort recurrence" })).toBeInTheDocument();

    rerender(<MathFormula tex="\\Theta(n \\log n)" display />);
    expect(container.querySelector(".katex-display")).toBeInTheDocument();

    rerender(<MathFormula tex="\\frac{1}{" />);
    expect(container.querySelector('[data-math-error="true"]')).toBeInTheDocument();
  });
});

describe("DAA lab workspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders 5 topic navigation links with aria-current and updates complexity n", async () => {
    const user = userEvent.setup();
    renderDaa("complexity");

    const nav = screen.getByRole("navigation", { name: "DAA topics" });
    expect(within(nav).getAllByRole("link")).toHaveLength(5);
    expect(
      within(nav).getByRole("link", { name: "Asymptotic Complexity" }),
    ).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("button", { name: "n = 50" }));
    expect(screen.getByText(/Ops at n = 50/i)).toBeInTheDocument();
  });

  it("solves Master Theorem presets and shows accessible alerts on invalid input", async () => {
    const user = userEvent.setup();
    renderDaa("master-theorem");

    await user.click(screen.getByRole("button", { name: "Extended Case 2" }));
    expect(screen.getByText("Case 2 (Extended)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Case 3 (Root-heavy)" }));
    expect(
      screen.getByText("Case 3 (Root-heavy)", { selector: "span" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/2 \/ 2² = 0\.5 < 1, so it holds/)).toBeInTheDocument();
    expect(screen.queryByText(/Close to the boundary/)).not.toBeInTheDocument();

    for (const [name, value] of [["a", "3"], ["d", "1.585"]]) {
      const input = screen.getByLabelText(`Parameter ${name}`);
      await user.clear(input);
      await user.type(input, value);
    }
    await user.click(screen.getByRole("button", { name: "Solve" }));
    expect(screen.getByText(/enter 1\.5849625007 to get Case 2/)).toBeInTheDocument();

    const inputB = screen.getByLabelText("Parameter b");
    await user.clear(inputB);
    await user.type(inputB, "1");
    await user.click(screen.getByRole("button", { name: "Solve" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/must be between/i);
  });

  it("supports paradigm stepping, mode toggle, counterexample, Python template, and quiz", async () => {
    const user = userEvent.setup();
    renderDaa("greedy");

    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(/Step 2 \/ /)).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Exam / Interview" }));
    const controls = screen.getByRole("region", {
      name: "Activity Selection playback controls",
    });
    expect(within(controls).getByText(/Sorted 8 intervals|Evaluate start/)).toBeInTheDocument();

    expect(screen.getByText(/Non-Canonical Coin Change/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Python Template" }));
    expect(
      within(screen.getByRole("tabpanel")).getByText(/def activity_selection/),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Practice Quiz" }));
    await user.click(screen.getByRole("button", { name: "Earliest finish time" }));
    expect(screen.getByText("Correct")).toBeInTheDocument();
  });
});
