import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LocalSearchWorkspace } from "@/components/labs/smps/optimization/local-search-workspace";
import { TspWorkspace } from "@/components/labs/smps/optimization/tsp-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ThemeProvider } from "@/components/theme/theme-provider";
import type { LocalSearchSlug } from "@/lib/algorithms/smps/optimization/local-search";
import { TSP_PRESETS, type TspSolverSlug } from "@/lib/algorithms/smps/optimization/tsp";

function renderTsp(slug: TspSolverSlug) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LearningModeSwitcher />
        <TspWorkspace key={slug} slug={slug} />
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

function renderLocal(slug: LocalSearchSlug) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LearningModeSwitcher />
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

  it("moves a city with the keyboard alone, within the map limits", async () => {
    const user = userEvent.setup();
    renderTsp("nearest-neighbor");
    const [first] = TSP_PRESETS[0].cities;
    const controls = within(screen.getByRole("group", { name: "City position" }));
    const city = controls.getByRole("combobox", { name: "Selected city" });
    const x = controls.getByRole("spinbutton", { name: "X position" });
    const y = controls.getByRole("spinbutton", { name: "Y position" });
    const map = screen.getByRole("img", { name: /TSP city map/i });
    const onMap = () => {
      const { parentElement } = within(map).getByText(first.label);
      const circle = parentElement!.querySelector('circle:not([fill="none"])')!;
      return [Number(circle.getAttribute("cx")), Number(circle.getAttribute("cy"))];
    };

    expect(x).toBeDisabled();
    expect(y).toBeDisabled();
    await user.selectOptions(city, `City ${first.label}`);
    expect(x).toHaveValue(first.x);
    expect(y).toHaveValue(first.y);

    act(() => city.focus());
    await user.tab();
    expect(x).toHaveFocus();
    await user.keyboard("{Control>}a{/Control}5");
    // 5 is off the map, so the city waits for the rest of the number.
    expect(x).toBeInvalid();
    expect(onMap()).toEqual([first.x, first.y]);
    await user.keyboard("1.5");
    expect(x).toBeValid();
    expect(onMap()).toEqual([51.5, first.y]);

    await user.tab();
    expect(y).toHaveFocus();
    await user.keyboard("{Control>}a{/Control}200");
    expect(y).toBeInvalid();
    await user.tab();
    expect(y).toHaveValue(94);
    expect(onMap()).toEqual([51.5, 94]);

    await user.clear(y);
    await user.tab();
    expect(y).toHaveValue(94);
    expect(onMap()).toEqual([51.5, 94]);
  });

  it("renders GA Order Crossover detail and Local Search tabu list + 2D ridge grid", async () => {
    const user = userEvent.setup();
    const { unmount } = renderTsp("genetic-algorithm");
    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(/Sample Order Crossover \(OX\) slice/i)).toBeInTheDocument();
    unmount();

    renderLocal("tabu-search");
    const tabuList = screen.getByRole("group", { name: "Tabu list" });
    expect(tabuList).toHaveTextContent("Tabu list, oldest first (0/6)Empty");
    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(tabuList).toHaveTextContent("(1/6)← leftForbidden now: left for 6 more moves.");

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

  it("shows how aspiration allows a forbidden move", async () => {
    const user = userEvent.setup();
    renderLocal("tabu-search");
    await user.selectOptions(screen.getByLabelText("Landscape preset"), "hidden-summit");
    const next = screen.getByRole("button", { name: "Next step" });
    for (let step = 1; step <= 5; step++) await user.click(next);

    const tabuList = screen.getByRole("group", { name: "Tabu list" });
    expect(tabuList).toHaveTextContent(
      "Forbidden now: left for 3 more moves, up for 6 more moves.",
    );
    expect(tabuList).not.toHaveTextContent("Aspiration override");
    expect(
      screen.getByRole("button", { name: /^95 G T, .* row 3, column 1, global max, tabu$/ }),
    ).toBeInTheDocument();

    await user.click(next);
    expect(tabuList).toHaveTextContent("Aspiration override");
    expect(
      screen.getAllByText(/^Going left was forbidden, but \(3, 1\) is higher \(95\)/),
    ).not.toHaveLength(0);
    expect(
      screen.getByRole("button", { name: /^95 G CUR, .* global max, current$/ }),
    ).toBeInTheDocument();
  });
});
