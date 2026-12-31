import { readdirSync, readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ModeText } from "@/components/learning/mode-text";
import { PageHeader } from "@/components/shell/page-header";
import { CardTitle } from "@/components/ui/card";

describe("page header", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("shows the title, the summary for the current mode, and actions", async () => {
    const user = userEvent.setup();
    render(
      <LearningModeProvider>
        <LearningModeSwitcher />
        <PageHeader
          title="Merge Sort"
          summary={<ModeText everyday="Split and zip." exam="Divide and conquer." />}
          actions={<button type="button">Reset</button>}
        />
      </LearningModeProvider>,
    );
    const summary = () => screen.getByRole("paragraph");

    expect(screen.getByRole("heading", { level: 1, name: "Merge Sort" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
    expect(summary()).toHaveTextContent("Everyday Split and zip.");

    await user.click(screen.getByRole("radio", { name: "Exam / Interview" }));
    expect(summary()).toHaveTextContent("Exam / Interview Divide and conquer.");
  });

  it("is the only place with an h1, apart from the homepage", () => {
    const files = ["app", "components"].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => `${dir}/${file.replaceAll("\\", "/")}`),
    );
    expect(files.filter((file) => readFileSync(file, "utf8").includes("<h1")).sort()).toEqual([
      "components/marketing/hero-section.tsx",
      "components/shell/page-header.tsx",
    ]);
  });
});

describe("card title", () => {
  it("is an h2, or an h3 below a section heading", () => {
    render(
      <>
        <CardTitle>Presets</CardTitle>
        <CardTitle level={3}>Everyday Mode</CardTitle>
      </>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Presets" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Everyday Mode" })).toBeInTheDocument();
  });
});
