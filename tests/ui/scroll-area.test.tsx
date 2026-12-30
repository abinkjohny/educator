import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PseudocodePanel } from "@/components/engine/pseudocode-panel";
import { TraceTable } from "@/components/engine/trace-table";
import { TerminalPanel } from "@/components/labs/shell/terminal-panel";
import { MathFormula } from "@/components/math/math-formula";
import { CodeBlock } from "@/components/ui/code-block";
import { ScrollArea } from "@/components/ui/scroll-area";

type Size = "scrollWidth" | "clientWidth" | "scrollHeight" | "clientHeight";

describe("ScrollArea", () => {
  let resized: () => void;
  let observed: Element[];

  beforeEach(() => {
    observed = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe(element: Element) {
          observed.push(element);
        }
        unobserve() {}
        disconnect() {
          observed = [];
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function layOut(element: Element, sizes: Partial<Record<Size, number>>) {
    for (const [name, value] of Object.entries(sizes)) {
      Object.defineProperty(element, name, { configurable: true, value });
    }
    act(() => resized());
  }

  it("is a named tab stop while its content is wider or taller than the panel", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ScrollArea label="Trace">
        <p>Long content</p>
      </ScrollArea>,
    );
    const panel = container.firstElementChild!;
    expect(observed).toEqual([panel, screen.getByText("Long content")]);

    layOut(panel, { scrollWidth: 400, clientWidth: 300, scrollHeight: 90, clientHeight: 90 });
    expect(screen.getByRole("region", { name: "Trace" })).toBe(panel);
    await user.tab();
    expect(panel).toHaveFocus();

    layOut(panel, { scrollWidth: 300, scrollHeight: 200 });
    expect(screen.getByRole("region", { name: "Trace" })).toBe(panel);
  });

  it("is not a tab stop or a landmark when everything fits", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ScrollArea label="Trace">
        <p>Short content</p>
      </ScrollArea>,
    );
    const panel = container.firstElementChild!;
    // A 1 px difference comes from rounding.
    layOut(panel, { scrollWidth: 301, clientWidth: 300, scrollHeight: 90, clientHeight: 90 });
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(panel).not.toHaveAttribute("aria-label");
    await user.tab();
    expect(document.body).toHaveFocus();
  });
});

describe("scrolling panels", () => {
  it("can take focus and keep the meaning of the content inside", () => {
    render(
      <>
        <PseudocodePanel title="Sort pseudocode" lines={[{ lineNumber: 1, text: "swap" }]} />
        <TraceTable steps={[]} columns={[]} caption="Sort trace" />
        <CodeBlock code="print(1)" title="sort.py" />
        <MathFormula tex="n^2" display ariaLabel="n squared" />
        <TerminalPanel
          cwd="/"
          entries={[]}
          draft=""
          onDraftChange={() => {}}
          historyCommands={[]}
          mode="everyday"
          onSubmitCommand={() => {}}
          onClearTranscript={() => {}}
        />
      </>,
    );
    const panel = (name: string) => {
      const region = screen.getByRole("region", { name });
      expect(region).toHaveAttribute("tabindex", "0");
      return within(region);
    };
    expect(panel("Sort pseudocode").getByRole("list", { name: "Sort pseudocode" })).toBeVisible();
    expect(panel("Sort trace").getByRole("table", { name: "Sort trace" })).toBeVisible();
    expect(panel("sort.py").getByText("print(1)")).toBeVisible();
    expect(panel("n squared").getByRole("math", { name: "n squared" })).toBeVisible();
    expect(screen.getByRole("log", { name: "Terminal output" })).toHaveAttribute("tabindex", "0");
  });

  // Not every browser lets the keyboard reach a panel that only has an overflow class.
  it("use ScrollArea instead of plain overflow classes", () => {
    const allowed = [
      "components/labs/shell/terminal-panel.tsx", // its own focusable log
      "components/shell/app-shell.tsx", // a list of links, so Tab scrolls it
      "components/ui/scroll-area.tsx",
    ];
    const found = ["app", "components"].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => join(dir, file))
        .filter((file) => /overflow-(?:[xy]-)?(?:auto|scroll)\b/.test(readFileSync(file, "utf8"))),
    );
    expect(found.sort()).toEqual(allowed);
  });
});
