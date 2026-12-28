import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  THEME_PREHYDRATION_SCRIPT,
  THEME_STORAGE_KEY,
  readStoredThemeMode,
  resolveTheme,
  writeStoredThemeMode,
} from "@/lib/theme";

function createMatchMediaMock(initialDark: boolean) {
  let matches = initialDark;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
      listeners.add(cb);
    },
    removeEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
      listeners.delete(cb);
    },
    dispatchEvent: () => true,
    addListener: () => {},
    removeListener: () => {},
  };

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockReturnValue(mql),
  });

  return {
    setDark(next: boolean) {
      matches = next;
      const event = { matches: next, media: mql.media } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

function Probe() {
  const { theme, resolvedTheme, brand, mounted } = useTheme();
  return (
    <div data-testid="probe">
      {`${theme}|${resolvedTheme}|${brand}|${String(mounted)}`}
    </div>
  );
}

describe("theme management", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-brand");
    document.documentElement.style.colorScheme = "";
    createMatchMediaMock(false);
  });

  it("resolves theme modes correctly", () => {
    expect(resolveTheme("light", "dark")).toBe("light");
    expect(resolveTheme("dark", "light")).toBe("dark");
    expect(resolveTheme("system", "dark")).toBe("dark");
    expect(resolveTheme("system", "light")).toBe("light");
  });

  it("handles blocked localStorage gracefully", () => {
    const getSpy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    const setSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });

    expect(readStoredThemeMode()).toBe("system");
    expect(() => writeStoredThemeMode("dark")).not.toThrow();

    getSpy.mockRestore();
    setSpy.mockRestore();
  });

  it("detects system preference and reacts to live OS changes only in system mode", async () => {
    const user = userEvent.setup();
    const media = createMatchMediaMock(true);

    render(
      <ThemeProvider>
        <ThemeSwitcher />
        <Probe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("probe")).toHaveTextContent("system|dark|educator|true");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    act(() => {
      media.setDark(false);
    });
    expect(screen.getByTestId("probe")).toHaveTextContent("system|light|educator|true");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    await user.click(screen.getByRole("radio", { name: "Dark" }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    act(() => {
      media.setDark(false);
    });
    expect(screen.getByTestId("probe")).toHaveTextContent("dark|dark|educator|true");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("supports keyboard navigation on ThemeSwitcher", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeSwitcher />
      </ThemeProvider>,
    );

    const systemRadio = screen.getByRole("radio", { name: "System" });
    systemRadio.focus();
    await user.keyboard("{ArrowRight}");

    const lightRadio = screen.getByRole("radio", { name: "Light" });
    expect(lightRadio).toHaveAttribute("aria-checked", "true");
    expect(lightRadio).toHaveFocus();

    await user.keyboard("{End}");
    expect(screen.getByRole("radio", { name: "System" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await user.keyboard("{Home}");
    expect(screen.getByRole("radio", { name: "Light" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("syncs theme changes across tabs via storage events", () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: THEME_STORAGE_KEY,
          newValue: "dark",
        }),
      );
    });

    expect(screen.getByTestId("probe")).toHaveTextContent("dark|dark|educator|true");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("toggles between light and dark with ThemeToggle", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeToggle />
        <Probe />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: /switch to dark mode/i }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await user.click(screen.getByRole("button", { name: /switch to light mode/i }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("pre-hydration script sets data-theme and data-brand from storage", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    new Function(THEME_PREHYDRATION_SCRIPT)();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement).toHaveAttribute("data-brand", "educator");
  });
});
