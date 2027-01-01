import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { PathSearchWorkspace } from "@/components/labs/smps/path-search/path-search-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ThemeProvider } from "@/components/theme/theme-provider";
import type { SearchAlgorithmSlug } from "@/lib/algorithms/smps/path-search/types";

function renderWorkspace(slug: SearchAlgorithmSlug) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LearningModeSwitcher />
        <PathSearchWorkspace key={slug} slug={slug} />
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("SMPS Path Search workspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders all 9 algorithm links with aria-current and race rows", () => {
    renderWorkspace("astar");

    const nav = screen.getByRole("navigation", {
      name: "SMPS path search algorithms",
    });
    expect(within(nav).getAllByRole("link")).toHaveLength(9);
    expect(within(nav).getByRole("link", { name: "A* Search" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const raceTable = screen.getByRole("table", {
      name: "Algorithm race comparison table",
    });
    // 1 header row + 9 algorithm rows
    expect(within(raceTable).getAllByRole("row")).toHaveLength(10);
  });

  it("states the neighbor order only where it decides the path", () => {
    const { unmount } = renderWorkspace("dfs");
    const note = "Neighbors are tried in this order: up, right, down, left.";
    expect(screen.getByText(note)).toBeInTheDocument();
    unmount();

    renderWorkspace("astar");
    expect(screen.queryByText(note)).not.toBeInTheDocument();
  });

  it("supports wall editing, presets, unreachable state, and Everyday/Exam toggle", async () => {
    const user = userEvent.setup();
    renderWorkspace("bfs");

    const cell = screen.getByRole("button", { name: /row 0, column 0,/ });
    await user.click(cell);
    expect(cell).toHaveAccessibleName(/^WALL, wall, row 0, column 0/);

    await user.click(screen.getByRole("button", { name: "Unreachable Goal" }));
    const raceTable = screen.getByRole("table", {
      name: "Algorithm race comparison table",
    });
    expect(within(raceTable).getAllByText("Not found").length).toBeGreaterThanOrEqual(8);

    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(/Step 2 \/ /)).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Exam / Interview" }));
    const controls = screen.getByRole("region", {
      name: "Breadth-First Search (BFS) playback controls",
    });
    expect(within(controls).getByText(/Pop \(2,0\)|OPEN size=/)).toBeInTheDocument();
  });

  it("switches heuristic, Python template, and Practice Quiz feedback", async () => {
    const user = userEvent.setup();
    renderWorkspace("astar");

    await user.selectOptions(screen.getByLabelText("Search heuristic"), "euclidean");
    expect(screen.getByText(/Straight-line distance/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Python Template" }));
    expect(
      within(screen.getByRole("tabpanel")).getByText(/def astar/),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Practice Quiz" }));
    await user.click(
      screen.getByRole("button", {
        name: "Branch & Bound / Dijkstra (Uniform-Cost Search)",
      }),
    );
    expect(screen.getByText("Correct")).toBeInTheDocument();
  });
});
