import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ShellWorkspace } from "@/components/labs/shell/shell-workspace";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ThemeProvider } from "@/components/theme/theme-provider";

function renderShell() {
  return render(
    <ThemeProvider>
      <LearningModeProvider>
        <LearningModeSwitcher />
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

  it("shows the latest output after each command, and stays put while the learner reads", async () => {
    const user = userEvent.setup();
    renderShell();
    const input = screen.getByLabelText("Shell command input");
    const log = screen.getByRole("log", { name: "Terminal output" });
    // jsdom has no layout, so give the panel more output than it can show.
    let outputHeight = 516;
    Object.defineProperty(log, "scrollHeight", { get: () => outputHeight });

    await user.type(input, "tree{Enter}");
    expect(log.scrollTop).toBe(516);

    log.scrollTop = 40;
    await user.type(input, "pwd");
    expect(log.scrollTop).toBe(40);

    outputHeight = 560;
    await user.keyboard("{Enter}");
    expect(log.scrollTop).toBe(560);
  });

  it("answers a command that names a missing 'constructor' file", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.type(screen.getByLabelText("Shell command input"), "wc -l constructor{Enter}");

    const log = screen.getByRole("log", { name: "Terminal output" });
    expect(within(log).getByText("wc: constructor: No such file or directory")).toBeInTheDocument();
  });

  describe("file editor", () => {
    const WELCOME = "/home/student/welcome.txt";
    const editor = () => screen.getByLabelText<HTMLTextAreaElement>(`Edit ${WELCOME}`);
    const saveButton = () => screen.getByRole("button", { name: "Save file" });
    const treeFile = (name: RegExp) =>
      within(screen.getByLabelText("Virtual filesystem tree")).getByRole("button", { name });

    async function run(command: string) {
      const user = userEvent.setup();
      fireEvent.change(screen.getByLabelText("Shell command input"), {
        target: { value: command },
      });
      await user.click(screen.getByRole("button", { name: "Run" }));
    }

    it("cannot erase a file that was never edited", async () => {
      renderShell();
      const original = editor().value;
      expect(original).toContain("Welcome");
      expect(saveButton()).toBeDisabled();

      fireEvent.change(editor(), { target: { value: `${original}!` } });
      expect(saveButton()).toBeEnabled();
      fireEvent.change(editor(), { target: { value: original } });
      expect(saveButton()).toBeDisabled();
    });

    it("saves exactly what the editor shows", async () => {
      const user = userEvent.setup();
      renderShell();

      fireEvent.change(editor(), { target: { value: "my notes" } });
      expect(screen.getByText("Unsaved changes.")).toBeInTheDocument();
      await user.click(saveButton());
      await run("cat welcome.txt");
      const log = screen.getByRole("log", { name: "Terminal output" });
      expect(within(log).getByText("my notes")).toBeInTheDocument();
    });

    it("shows terminal writes to the open file", async () => {
      const user = userEvent.setup();
      renderShell();
      await user.click(treeFile(/welcome\.txt/));

      await run("echo FRESH > welcome.txt");
      expect(editor().value.trim()).toBe("FRESH");
      expect(saveButton()).toBeDisabled();
    });

    it("asks which version to keep when both have changed", async () => {
      const user = userEvent.setup();
      renderShell();

      fireEvent.change(editor(), { target: { value: "mine" } });
      await run("echo theirs > welcome.txt");
      expect(editor()).toHaveValue("mine");
      expect(screen.getByText(/changed in the terminal while you were editing/i)).toBeInTheDocument();
      expect(saveButton()).toBeDisabled();

      await user.click(screen.getByRole("button", { name: "Keep my edits" }));
      expect(editor()).toHaveValue("mine");
      expect(saveButton()).toBeEnabled();

      await run("echo newer > welcome.txt");
      await user.click(screen.getByRole("button", { name: "Load terminal version" }));
      expect(editor().value.trim()).toBe("newer");
    });

    it("keeps unsaved edits when another file is opened, until the workspace is reset", async () => {
      const user = userEvent.setup();
      renderShell();
      await run("touch other.txt");

      fireEvent.change(editor(), { target: { value: "half finished" } });
      await user.click(treeFile(/other\.txt/));
      await user.click(treeFile(/welcome\.txt/));
      expect(editor()).toHaveValue("half finished");

      await user.click(screen.getByRole("button", { name: "Reset workspace" }));
      expect(editor().value).toContain("Welcome");
    });

    it("reports a failed save and keeps the text", async () => {
      const user = userEvent.setup();
      renderShell();
      const tooLong = "x".repeat(16_385);

      fireEvent.change(editor(), { target: { value: tooLong } });
      await user.click(saveButton());
      expect(screen.getByText(/exceeds sandbox limit/i)).toBeInTheDocument();
      expect(screen.queryByText(/^Saved/)).not.toBeInTheDocument();
      expect(editor()).toHaveValue(tooLong);
    });
  });
});
