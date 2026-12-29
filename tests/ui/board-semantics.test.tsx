import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NQueensBoardVisualizer } from "@/components/labs/daa/nqueens-board-visualizer";
import { LandscapeVisualizer } from "@/components/labs/smps/optimization/landscape-visualizer";
import { SearchGridVisualizer } from "@/components/labs/smps/path-search/search-grid-visualizer";
import { LANDSCAPE_PRESETS } from "@/lib/algorithms/smps/optimization/local-search";
import { bfsDefinition } from "@/lib/algorithms/smps/path-search";
import type { SearchGrid } from "@/lib/algorithms/smps/path-search/types";

/** Every cell sits in a row, every row in the table, and none are missing. */
function expectTable(name: RegExp, rows: number, columns: number): HTMLElement {
  const table = screen.getByRole("table", { name });
  const rowElements = within(table).getAllByRole("row");
  expect(rowElements).toHaveLength(rows);
  for (const row of rowElements) {
    expect(row.parentElement).toBe(table);
    expect(within(row).getAllByRole("cell")).toHaveLength(columns);
  }
  expect(within(table).getAllByRole("cell")).toHaveLength(rows * columns);
  return table;
}

describe("board and grid semantics", () => {
  it("exposes the path search grid as a table of buttons named by their visible text", () => {
    const grid: SearchGrid = {
      rows: 2,
      cols: 3,
      start: { row: 0, col: 0 },
      goal: { row: 1, col: 2 },
      walls: ["0,1"],
      weights: { "1,0": 3 },
    };
    const state = bfsDefinition.run({ grid, options: {} }).steps[0].state;
    render(
      <SearchGridVisualizer
        grid={grid}
        state={{ ...state, open: [], closed: [], current: null, path: [] }}
        editTool="wall"
        onCellClick={() => {}}
      />,
    );

    const table = expectTable(/2 by 3 search grid/, 2, 3);
    const names = within(table)
      .getAllByRole("button")
      .map((button) => button.getAttribute("aria-label"));
    expect(names).toEqual([
      "S, start, row 0, column 0, cost 1",
      "WALL, wall, row 0, column 1, cost 1",
      "0,2, open cell, row 0, column 2, cost 1",
      "w=3, open cell, row 1, column 0, cost 3",
      "1,1, open cell, row 1, column 1, cost 1",
      "G, goal, row 1, column 2, cost 1",
    ]);
  });

  it("exposes the N-Queens board as a table with queens and conflicts named", () => {
    render(
      <NQueensBoardVisualizer
        totalSolutions={2}
        state={{
          n: 4,
          placements: [1, -1, -1, -1],
          testingCell: { row: 1, col: 1 },
          conflictCells: [{ row: 0, col: 1 }],
          visitedNodes: 1,
          prunedBranches: 1,
          backtracks: 0,
          solved: false,
          impossible: false,
        }}
      />,
    );

    const table = expectTable(/4 by 4 N-Queens board/, 4, 4);
    expect(
      within(table).getByRole("cell", {
        name: "Q, queen, attacks the tested square, row 0, column 1",
      }),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole("cell", { name: "!, conflict, pruned, row 1, column 1" }),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole("cell", { name: "3,3, empty, row 3, column 3" }),
    ).toBeInTheDocument();
  });

  it("exposes the 2D landscape as a table of buttons", () => {
    const landscape = LANDSCAPE_PRESETS.find((preset) => preset.id === "diagonal-ridge");
    if (!landscape) throw new Error("Diagonal Ridge preset is missing");
    render(
      <LandscapeVisualizer
        landscape={landscape}
        current={{ row: 0, col: 0 }}
        best={{ row: 0, col: 0 }}
        visitedKeys={[]}
        tabuKeys={["0,1"]}
        candidate={null}
      />,
    );

    const table = expectTable(
      /elevation grid/,
      landscape.grid.length,
      landscape.grid[0].length,
    );
    expect(
      within(table).getByRole("button", { name: /CUR, elevation \d+, row 0, column 0, current/ }),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole("button", { name: /T, elevation \d+, row 0, column 1, tabu/ }),
    ).toBeInTheDocument();
    // Voice control matches spoken words against the text on screen.
    for (const button of within(table).getAllByRole("button")) {
      expect(button.getAttribute("aria-label")).toContain(button.textContent?.trim());
    }
  });
});
