import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ShellWorkspace } from "@/components/labs/shell/shell-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";

function renderShell() {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <ShellWorkspace />
      </LearningModeProvider>
    </ThemeProvider>,
  );
}

describe("Safe Virtual Linux Terminal workspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("runs commands, updates VFS tree, blocks injection, and toggles Everyday/Exam explanations", async () => {
    const user = userEvent.setup();
    renderShell();

    const input = screen.getByLabelText("Shell command input");
    const runBtn = screen.getByRole("button", { name: "Run" });
    const log = screen.getByRole("log", { name: "Terminal output" });

    await user.type(input, "pwd");
    await user.click(runBtn);
    expect(within(log).getByText("/home/student")).toBeInTheDocument();

    await user.type(input, "echo hi; ls");
    await user.click(runBtn);
    expect(within(log).getByText("Blocked")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Exam / Interview" }));
    expect(screen.getByText(/Sandbox parser rejected unsafe syntax/i)).toBeInTheDocument();

    await user.type(input, "mkdir mylab");
    await user.click(runBtn);
    const tree = screen.getByLabelText("Virtual filesystem tree");
    expect(within(tree).getByRole("button", { name: /mylab\//i })).toBeInTheDocument();
  });

  it("supports click-to-build composer, mission completion, and plain-text file editing", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "tree" }));
    await user.click(screen.getByRole("button", { name: "Run composed" }));
    expect(screen.getByText("1 / 6 Completed")).toBeInTheDocument();

    const editor = screen.getByLabelText("Edit /home/student/welcome.txt");
    await user.clear(editor);
    await user.type(editor, "Updated virtual note");
    await user.click(screen.getByRole("button", { name: "Save file" }));
    expect(screen.getByText("Saved inside browser virtual filesystem.")).toBeInTheDocument();
  });
});
