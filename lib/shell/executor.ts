import { COMMAND_ALLOWLIST } from "@/lib/shell/commands";
import { parseShellCommand } from "@/lib/shell/parser";
import type { ShellExecutionResult, VfsState } from "@/lib/shell/types";
import { appendFile, writeFile } from "@/lib/shell/vfs";

/**
 * Executes a shell command string strictly inside the in-memory Virtual
 * Filesystem using `parseShellCommand` and `COMMAND_ALLOWLIST`.
 *
 * Never throws: an unexpected error becomes a failed result with a message, and
 * leaves the filesystem as it was.
 */
export function executeShellCommand(
  raw: string,
  vfs: VfsState,
): ShellExecutionResult {
  try {
    return runCommand(raw, vfs);
  } catch (error) {
    // Reaching this is a bug in the simulator, so keep the cause visible.
    console.error("Shell command failed unexpectedly", error);
    return {
      raw,
      ok: false,
      blocked: false,
      stdout: "",
      stderr: "Internal simulator error: the command could not be completed. No files were changed.",
      cleared: false,
      vfs,
      executedCommands: [],
      explanation: {
        everyday: "Something went wrong in the simulator, not in your command. Your files are unchanged.",
        exam: "The simulator hit an unexpected error and discarded the command, leaving VFS state unchanged.",
      },
    };
  }
}

function runCommand(raw: string, vfs: VfsState): ShellExecutionResult {
  const parsed = parseShellCommand(raw);
  if (!parsed.ok) {
    return {
      raw,
      ok: parsed.error === "",
      blocked: parsed.blocked,
      stdout: "",
      stderr: parsed.error,
      cleared: false,
      vfs,
      executedCommands: [],
      explanation: {
        everyday: parsed.blocked
          ? "Blocked for safety! Only simple commands, quotes, `|`, `>`, and `>>` are allowed inside this browser simulator."
          : parsed.error || "Enter a command or click blocks in the Composer below.",
        exam: parsed.blocked
          ? `Sandbox parser rejected unsafe syntax: ${parsed.error}`
          : parsed.error || "No-op empty input.",
      },
    };
  }

  const { stages, redirect } = parsed.pipeline;
  let currentVfs = vfs;
  let pipeData = "";
  let cleared = false;
  const executedCommands: string[] = [];
  let lastExplanation = {
    everyday: "",
    exam: "",
  };

  for (let i = 0; i < stages.length; i += 1) {
    const stage = stages[i];
    const handler = Object.prototype.hasOwnProperty.call(COMMAND_ALLOWLIST, stage.name)
      ? COMMAND_ALLOWLIST[stage.name]
      : undefined;

    if (!handler) {
      return {
        raw,
        ok: false,
        blocked: true,
        stdout: "",
        stderr: `Command not allowed: '${stage.name}'. Type 'help' to see the sandbox allowlist.`,
        cleared: false,
        vfs,
        executedCommands,
        explanation: {
          everyday: `"${stage.name}" isn't on the allowed list. Try clicking Help or using the Command Composer.`,
          exam: `Explicit allowlist denied \`${stage.name}\` (fail-closed sandbox policy).`,
        },
      };
    }

    const res = handler(stage.args, pipeData, currentVfs);
    if (!res.ok) {
      return {
        raw,
        ok: false,
        blocked: false,
        stdout: "",
        stderr: res.stderr,
        cleared: false,
        vfs,
        executedCommands,
        explanation: res.explanation,
      };
    }

    executedCommands.push(stage.name);
    currentVfs = res.vfs;
    pipeData = res.stdout;
    cleared = cleared || Boolean(res.cleared);
    lastExplanation = res.explanation;
  }

  if (redirect) {
    const content = pipeData.length > 0 && !pipeData.endsWith("\n") ? `${pipeData}\n` : pipeData;
    const saved =
      redirect.mode === "append"
        ? appendFile(currentVfs, redirect.target, content)
        : writeFile(currentVfs, redirect.target, content);

    if (!saved.ok) {
      return {
        raw,
        ok: false,
        blocked: false,
        stdout: "",
        stderr: saved.error,
        cleared: false,
        vfs,
        executedCommands,
        explanation: {
          everyday: `Could not write output into "${redirect.target}".`,
          exam: `Redirection failed: ${saved.error}`,
        },
      };
    }

    return {
      raw,
      ok: true,
      blocked: false,
      stdout: "",
      stderr: "",
      cleared,
      vfs: saved.vfs,
      executedCommands,
      explanation: {
        everyday:
          redirect.mode === "append"
            ? `Added the command output to the end of ${saved.path}!`
            : `Saved the command output into ${saved.path} (replacing previous text).`,
        exam: `Applied \`${redirect.mode === "append" ? ">>" : ">"}\` redirection to \`${saved.path}\` (${content.length} bytes).${stages.length > 1 ? ` Pipeline: ${stages.map((s) => s.name).join(" | ")}.` : ""}`,
      },
    };
  }

  return {
    raw,
    ok: true,
    blocked: false,
    stdout: pipeData,
    stderr: "",
    cleared,
    vfs: currentVfs,
    executedCommands,
    explanation:
      stages.length > 1
        ? {
            everyday: `Chained ${stages.map((s) => s.name).join(" -> ")} together! Each command's output fed straight into the next.`,
            exam: `Pipeline (${stages.length} stages: ${stages.map((s) => s.name).join(" | ")}) completed cleanly.`,
          }
        : lastExplanation,
  };
}
