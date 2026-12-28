import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EducatorMark } from "@/components/brand/educator-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs } from "@/components/ui/tabs";

describe("foundational UI primitives", () => {
  it("renders EducatorMark with preserved icon asset and live wordmark", () => {
    render(<EducatorMark size={32} />);
    expect(screen.getByText("educator")).toBeInTheDocument();
    const img = document.querySelector("img");
    expect(img).toHaveAttribute("src", "/brand/educator_icon.svg");
  });

  it("renders Button, Badge, Input invalid state, and Progress ARIA attributes", () => {
    render(
      <div>
        <Button>Run</Button>
        <Badge variant="success">Optimal</Badge>
        <Input aria-label="Node count" invalid />
        <Progress value={45} max={100} label="Mastery" />
      </div>,
    );

    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
    expect(screen.getByText("Optimal")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Node count" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    const bar = screen.getByRole("progressbar", { name: "Mastery" });
    expect(bar).toHaveAttribute("aria-valuenow", "45");
    expect(screen.getByText("45%")).toBeInTheDocument();
  });

  it("supports keyboard navigation in Tabs", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        ariaLabel="Mode tabs"
        items={[
          { id: "a", label: "Everyday", content: <p>Everyday panel</p> },
          { id: "b", label: "Exam", content: <p>Exam panel</p> },
        ]}
      />,
    );

    expect(screen.getByText("Everyday panel")).toBeInTheDocument();
    const first = screen.getByRole("tab", { name: "Everyday" });
    first.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Exam" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Exam panel")).toBeInTheDocument();
  });

  it("copies code in CodeBlock when clipboard API is available", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<CodeBlock code="print(42)" language="python" />);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenCalledWith("print(42)");
    expect(screen.getByRole("button", { name: "Copied code" })).toBeInTheDocument();
  });

  it("opens and closes native Dialog cleanly", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Dialog open onClose={onClose} title="Preview Dialog">
        <p>Dialog content</p>
      </Dialog>,
    );

    expect(screen.getByRole("heading", { name: "Preview Dialog" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
