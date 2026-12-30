import { createEvent, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
    delete document.documentElement.dataset.sidebar;
  });

  it("marks active route with aria-current and toggles desktop sidebar", async () => {
    const user = userEvent.setup();
    renderShell();

    const activeLink = screen.getByRole("link", { name: /DSA/i });
    expect(activeLink).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    const expand = screen.getByRole("button", { name: "Expand sidebar" });
    expect(expand).toHaveFocus();
    expect(document.documentElement).toHaveAttribute("data-sidebar", "collapsed");
    expect(window.localStorage.getItem("educator-sidebar")).toBe("collapsed");
    expect(activeLink).toHaveAccessibleName("DSA");

    await user.click(expand);
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toBeInTheDocument();
    expect(document.documentElement).not.toHaveAttribute("data-sidebar");
    expect(window.localStorage.getItem("educator-sidebar")).toBe("expanded");
  });

  describe("mobile menu", () => {
    // jsdom has no modal dialogs. Real focus is tested in e2e/shell.spec.ts.
    const showModal = vi.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });
    const close = vi.fn(function (this: HTMLDialogElement) {
      this.open = false;
    });

    beforeEach(() => {
      Object.assign(HTMLDialogElement.prototype, { showModal, close });
    });

    afterEach(() => {
      vi.clearAllMocks();
      for (const method of ["showModal", "close"]) {
        Reflect.deleteProperty(HTMLDialogElement.prototype, method);
      }
    });

    async function openMenu() {
      const user = userEvent.setup();
      renderShell();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
      return { user, menu: screen.getByRole("dialog", { name: "Navigation menu" }) };
    }

    it("opens as a modal dialog, which keeps focus inside, and closes with Escape", async () => {
      const { menu } = await openMenu();
      expect(showModal).toHaveBeenCalledOnce();

      // Browsers send "cancel" to a modal dialog when Escape is pressed.
      fireEvent(menu, createEvent("cancel", menu, { cancelable: true }));
      expect(close).toHaveBeenCalledOnce();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("closes after a link is chosen", async () => {
      const { user, menu } = await openMenu();
      menu.addEventListener("click", (event) => event.preventDefault());
      await user.click(within(menu).getByRole("link", { name: "Glossary" }));
      expect(close).toHaveBeenCalledOnce();
    });
  });
});
