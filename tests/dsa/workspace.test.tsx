import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { DsaLabWorkspace } from "@/components/labs/dsa/dsa-lab-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ThemeProvider } from "@/components/theme/theme-provider";
import type { DsaAlgorithmSlug } from "@/lib/algorithms/dsa/types";

function renderWorkspace(slug: DsaAlgorithmSlug) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LearningModeSwitcher />
        <DsaLabWorkspace key={slug} slug={slug} />
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("DSA lab workspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders all 5 algorithm links with aria-current on the active route", () => {
    renderWorkspace("bubble-sort");

    const nav = screen.getByRole("navigation", { name: "DSA algorithms" });
    expect(within(nav).getAllByRole("link")).toHaveLength(5);
    expect(within(nav).getByRole("link", { name: "Bubble Sort" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("supports presets, invalid input alerts, stepping, and mode switching", async () => {
    const user = userEvent.setup();
    renderWorkspace("bubble-sort");

    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(/Step 2 \/ /)).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Exam / Interview" }));
    const controls = screen.getByRole("region", {
      name: "Bubble Sort playback controls",
    });
    expect(within(controls).getByText(/Pass 1, j=0/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Empty" }));
    expect(screen.getByText(/Empty array — 0 elements to sort/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Negatives" }));
    expect(screen.getByLabelText(/Index 5, value -20/)).toBeInTheDocument();

    const input = screen.getByLabelText("Custom array input");
    await user.clear(input);
    await user.type(input, "12, oops, 5");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/not a valid integer/i);
  });

  it.each([
    ["bubble-sort", "Bubble Sort"],
    ["insertion-sort", "Insertion Sort"],
    ["merge-sort", "Merge Sort"],
    ["quick-sort", "Quick Sort"],
  ] as const)("shows the compared values as the current ones in %s", async (slug, name) => {
    const user = userEvent.setup();
    renderWorkspace(slug);
    const input = screen.getByLabelText("Custom array input");
    await user.clear(input);
    await user.type(input, "5, 3, 8, 1");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    const picture = screen.getByRole("region", { name: `${name} visualization` });
    const table = screen.getByRole("table", { name: `${name} execution trace` });
    const next = screen.getByRole("button", { name: "Next step" });
    let comparisons = 0;
    while (!next.hasAttribute("disabled")) {
      await user.click(next);
      const step = table.querySelector("tr[aria-current]")?.textContent ?? "";
      const named = step.match(/Compare (-?\d+)(?: and | > | <= )(-?\d+)/);
      if (!named) continue;
      comparisons += 1;
      const lit = within(picture)
        .getAllByRole("listitem")
        .map((item) => item.getAttribute("aria-label") ?? "")
        .filter((label) => /, (current|pivot)$/i.test(label))
        .map((label) => label.replace(/^Index \d+, value /, "").split(",")[0]);
      expect(lit).toEqual(named.slice(1));
    }
    expect(comparisons).toBeGreaterThan(3);
  });

  it("renders worked example, read-only Python template, and practice quiz feedback", async () => {
    const user = userEvent.setup();
    renderWorkspace("merge-sort");

    await user.click(screen.getByRole("tab", { name: "Worked Example" }));
    expect(screen.getByText(/Final answer: \[10, 27, 38, 43\]/)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Python Template" }));
    const panel = screen.getByRole("tabpanel");
    expect(
      within(panel).getByText(/never executes user-submitted Python code/i),
    ).toBeInTheDocument();
    expect(within(panel).getByText(/def merge_sort/)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Practice Quiz" }));
    await user.click(screen.getByRole("button", { name: "O(1)" }));
    expect(screen.getByText("Incorrect")).toBeInTheDocument();
    expect(screen.getByText(/requires a temporary buffer/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "O(n)" }));
    expect(screen.getByText("Correct")).toBeInTheDocument();
    expect(
      screen.getByText(/merging halves allocates O\(n\) temporary storage/i),
    ).toBeInTheDocument();
  });

  it("validates unsorted Binary Search custom input and supports quick sorting", async () => {
    const user = userEvent.setup();
    renderWorkspace("binary-search");

    expect(screen.getAllByText("LO").length).toBeGreaterThan(0);
    expect(screen.getAllByText("MID").length).toBeGreaterThan(0);
    expect(screen.getAllByText("HI").length).toBeGreaterThan(0);

    const input = screen.getByLabelText("Custom array input");
    await user.clear(input);
    await user.type(input, "20, 5, 14, 1");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      /Binary Search requires ascending sorted input/i,
    );

    await user.click(screen.getByRole("button", { name: "Sort input ascending" }));
    expect(
      screen.queryByText(/Binary Search requires ascending sorted input/i),
    ).not.toBeInTheDocument();
  });
});
