import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { AdversarialWorkspace } from "@/components/labs/smps/advanced/adversarial-workspace";
import { CspWorkspace } from "@/components/labs/smps/advanced/csp-workspace";
import { PlanningWorkspace } from "@/components/labs/smps/advanced/planning-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";

function wrap(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>{ui}</LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("M8 Advanced SMPS workspaces", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders Adversarial Search equivalence table, all 6 SMPS section links, and live leaf edit", async () => {
    const user = userEvent.setup();
    wrap(<AdversarialWorkspace slug="alpha-beta" />);

    const sectionNav = screen.getByRole("navigation", { name: "SMPS lab sections" });
    expect(within(sectionNav).getAllByRole("link")).toHaveLength(6);
    expect(within(sectionNav).getByRole("link", { name: "Adversarial (2)" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const table = screen.getByRole("table", { name: "Adversarial search comparison table" });
    expect(within(table).getByText("2 pruned")).toBeInTheDocument();

    const leafB1 = screen.getByLabelText("Leaf B1 value");
    await user.clear(leafB1);
    await user.type(leafB1, "10");
    // Root B becomes min(10, 12, 8) = 8
    expect(within(table).getAllByText("8").length).toBeGreaterThanOrEqual(2);
  });

  it("renders AO* solution subgraph and Blocks World Goal Stack updates", async () => {
    const user = userEvent.setup();
    const { unmount } = wrap(<PlanningWorkspace slug="ao-star" />);
    expect(screen.getByRole("img", { name: /AND-OR graph Cost-Flipping/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getAllByText(/flip root plan|Expand B/i).length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole("tab", { name: "Worked Example" }));
    const example = screen.getByRole("table", { name: "Steps of the worked example" });
    expect(within(example).getAllByRole("row")).toHaveLength(5);
    expect(within(example).getByText("7, through C and D")).toBeInTheDocument();
    unmount();

    wrap(<PlanningWorkspace slug="goal-stack-planning" />);
    const stackEl = screen.getByLabelText("Goal stack LIFO");
    expect(within(stackEl).getByText(/TOP → ON\(B,A\)/)).toBeInTheDocument();
  });

  it("renders CSP Australia domains, switches to Triangle UNSAT, and shows 3-solver comparison", async () => {
    const user = userEvent.setup();
    wrap(<CspWorkspace slug="mrv" />);

    expect(screen.getByLabelText("Variable domains")).toBeInTheDocument();
    const compTable = screen.getByRole("table", { name: "CSP solver comparison table" });
    expect(within(compTable).getAllByRole("row")).toHaveLength(4);
    expect(within(compTable).getAllByText("Solved")).toHaveLength(3);

    await user.selectOptions(screen.getByLabelText("CSP map preset"), "triangle-unsat");
    expect(within(compTable).getAllByText("Unsolvable")).toHaveLength(3);
  });
});
