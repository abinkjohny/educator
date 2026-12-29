import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/(marketing)/page";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { SiteHeader } from "@/components/marketing/site-header";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { APP_NAV_ITEMS } from "@/lib/navigation";

function renderWithProviders(node: React.ReactElement) {
  return render(
    <ThemeProvider>
      <LearningModeProvider>{node}</LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("homepage and navigation config", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("defines 11 unique application shell routes", () => {
    const hrefs = APP_NAV_ITEMS.map((item) => item.href);
    expect(hrefs).toHaveLength(11);
    expect(new Set(hrefs).size).toBe(11);
  });

  it("opens and closes mobile header menu with Escape", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SiteHeader />);

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).not.toBeInTheDocument();
  });

  it("renders interactive homepage preview and switches explanation depth", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: /Computer Science from first intuition to exam mastery/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Step 1 / 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText("Step 2 / 2")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Exam" }));
    expect(screen.getByText(/arr\[6\] == 57/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "31" }));
    expect(screen.getByText("Step 1 / 5")).toBeInTheDocument();
  });

  it("plays the homepage preview to its last step", () => {
    vi.useFakeTimers();
    renderWithProviders(<HomePage />);

    fireEvent.click(screen.getByRole("button", { name: "31" }));
    fireEvent.click(screen.getByRole("button", { name: "Play playback" }));
    for (const step of [2, 3, 4, 5]) {
      act(() => {
        vi.advanceTimersByTime(700);
      });
      expect(screen.getByText(`Step ${step} / 5`)).toBeInTheDocument();
    }
  });
});
