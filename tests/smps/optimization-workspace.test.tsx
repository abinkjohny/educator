import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LocalSearchWorkspace } from "@/components/labs/smps/optimization/local-search-workspace";
import { TspWorkspace } from "@/components/labs/smps/optimization/tsp-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import type { LocalSearchSlug } from "@/lib/algorithms/smps/optimization/local-search";
import type { TspSolverSlug } from "@/lib/algorithms/smps/optimization/tsp";

function renderTsp(slug: TspSolverSlug) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <TspWorkspace key={slug} slug={slug} />
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

function renderLocal(slug: LocalSearchSlug) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LocalSearchWorkspace key={slug} slug={slug} />
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("SMPS Optimization workspaces", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders TSP Arena navigation, 5 solver comparison rows, and exact gap", () => {
    renderTsp("two-opt");

    const sectionNav = screen.getByRole("navigation", {
      name: "SMPS lab sections",
    });
    expect(within(sectionNav).getByRole("link", { name: "TSP Arena (5)" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const solverNav = screen.getByRole("navigation", {
      name: "TSP Arena solvers",
    });
    expect(within(solverNav).getAllByRole("link")).toHaveLength(5);

    const arenaTable = screen.getByRole("table", {
      name: "TSP Arena comparison table",
    });
    // 1 header row + 5 solvers
    expect(within(arenaTable).getAllByRole("row")).toHaveLength(6);
    expect(within(arenaTable).getAllByText("0.0% (Optimal)").length).toBeGreaterThanOrEqual(3);
  });

  it("supports adding/removing cities, preset switch to n=10, and mode toggle in TSP", async () => {
    const user = userEvent.setup();
    renderTsp("nearest-neighbor");

    await user.click(screen.getByRole("button", { name: "Add city" }));
    expect(screen.getByRole("img", { name: /TSP city map with 9 cities/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove city" }));
    expect(screen.getByRole("img", { name: /TSP city map with 8 cities/i })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("TSP map preset"), "clustered-10");
    const arenaTable = screen.getByRole("table", {
      name: "TSP Arena comparison table",
    });
    expect(within(arenaTable).getAllByText("n > 9").length).toBeGreaterThanOrEqual(5);

    await user.click(screen.getByRole("radio", { name: "Exam / Interview" }));
    expect(
      screen.getAllByText(/greedy construction heuristic for metric TSP/i).length,
    ).toBeGreaterThanOrEqual(1);
  });

  it("renders GA Order Crossover detail and Local Search Tabu queue + 2D ridge grid", async () => {
    const user = userEvent.setup();
    const { unmount } = renderTsp("genetic-algorithm");
    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(/Sample Order Crossover \(OX\) slice/i)).toBeInTheDocument();
    unmount();

    renderLocal("tabu-search");
    expect(screen.getByLabelText("Tabu memory queue")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(/Tabu FIFO Memory \(2\/6\)/i)).toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText("Landscape preset"),
      "diagonal-ridge",
    );
    expect(
      screen.getByRole("table", { name: /Diagonal Ridge \(2D\) elevation grid/i }),
    ).toBeInTheDocument();

    const compTable = screen.getByRole("table", {
      name: "Local search solver comparison table",
    });
    // 1 header row + 4 solvers
    expect(within(compTable).getAllByRole("row")).toHaveLength(5);
  });
});
