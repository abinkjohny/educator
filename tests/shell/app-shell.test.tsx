import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { AppShell } from "@/components/shell/app-shell";
import { ThemeProvider } from "@/components/theme/theme-provider";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dsa",
}));

function renderShell() {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <AppShell>
          <h1>DSA Content</h1>
        </AppShell>
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("application shell", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("marks active route with aria-current and toggles desktop sidebar", async () => {
    const user = userEvent.setup();
    renderShell();

    const activeLink = screen.getByRole("link", { name: /DSA/i });
    expect(activeLink).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toBeInTheDocument();
  });

  it("opens and closes mobile drawer with Escape", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
    expect(screen.getByRole("dialog", { name: "Navigation menu" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Navigation menu" })).not.toBeInTheDocument();
  });
});
