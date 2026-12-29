import type { ShellExplanation, VfsState } from "@/lib/shell/types";
import {
  listDir,
  makeDir,
  normalizePath,
  readFile,
  renderTree,
  resolveNode,
  touchFile,
} from "@/lib/shell/vfs";

export interface CommandOutput {
  readonly ok: boolean;
  readonly stdout: string;
  readonly stderr: string;
  readonly cleared?: boolean;
  readonly vfs: VfsState;
  readonly explanation: ShellExplanation;
}

export type ShellCommandHandler = (
  args: readonly string[],
  stdin: string,
  vfs: VfsState,
) => CommandOutput;

const HELP_LINES = [
  "Safe Virtual Linux Terminal — Allowed Commands:",
  "  pwd                Print current virtual working directory",
  "  ls [-la] [path]    List directory entries (-la shows hidden files & details)",
  "  cd [path]          Change working directory (clamped inside '/')",
  "  tree [-a] [path]   Show directory hierarchy as an ASCII tree",
  "  cat <file>         Display file contents (or echo stdin in a pipe)",
  "  mkdir <dir>        Create a new directory",
  "  touch <file>       Create an empty file",
  "  echo [text...]     Print text (combine with > or >> to write files)",
  "  grep [-n] <q> [f]  Literal substring search (-n prefixes 1-based line numbers)",
  "  wc -l [file]       Count newline-separated lines",
  "  clear              Clear the terminal transcript",
  "  help               Show this help summary",
  "Operators: | (pipe stdout -> stdin), > (overwrite file), >> (append file)",
];

function fail(vfs: VfsState, stderr: string, everyday: string, exam: string): CommandOutput {
  return { ok: false, stdout: "", stderr, vfs, explanation: { everyday, exam } };
}

/**
 * Explicit command allowlist — unknown commands are always rejected safely.
 * Zero host OS execution, zero dynamic RegExp (prevents ReDoS), zero eval.
 */
export const COMMAND_ALLOWLIST: Readonly<Record<string, ShellCommandHandler>> = {
  pwd: (_args, _stdin, vfs) => ({
    ok: true,
    stdout: vfs.cwd,
    stderr: "",
    vfs,
    explanation: {
      everyday: `Shows which virtual folder you are currently standing in (${vfs.cwd}).`,
      exam: "`pwd` prints the absolute pathname of the current working directory (`cwd`).",
    },
  }),

  help: (_args, _stdin, vfs) => ({
    ok: true,
    stdout: HELP_LINES.join("\n"),
    stderr: "",
    vfs,
    explanation: {
      everyday: "Lists every command and operator allowed inside this safe browser sandbox.",
      exam: "Displays the explicit sandbox allowlist and supported POSIX-subset operators (`|`, `>`, `>>`).",
    },
  }),

  clear: (_args, _stdin, vfs) => ({
    ok: true,
    stdout: "",
    stderr: "",
    cleared: true,
    vfs,
    explanation: {
      everyday: "Wipes the terminal screen clean without deleting any virtual files.",
      exam: "`clear` clears visible transcript output only; VFS state and `cwd` remain unchanged.",
    },
  }),

  ls: (args, _stdin, vfs) => {
    const showAll = args.some((a) => a === "-a" || a === "-la" || a === "-al");
    const longFmt = args.some((a) => a === "-l" || a === "-la" || a === "-al");
    const pathArg = args.find((a) => !a.startsWith("-")) ?? ".";
    const norm = normalizePath(vfs.cwd, pathArg);
    if (!norm.ok) return fail(vfs, norm.error, "That path could not be read safely.", norm.error);

    const listed = listDir(vfs.root, norm.path, showAll);
    if (!listed.ok) {
      return fail(vfs, `ls: ${listed.error}`, `Could not find "${pathArg}".`, listed.error);
    }

    const lines = listed.entries.map((entry) => {
      const display = entry.kind === "dir" ? `${entry.name}/` : entry.name;
      if (!longFmt) return display;
      const perms = entry.kind === "dir" ? "drwxr-xr-x" : "-rw-r--r--";
      const size = entry.kind === "dir" ? "-" : String(entry.content.length);
      return `${perms} student student ${size.padStart(5)} ${entry.modifiedAt} ${display}`;
    });

    return {
      ok: true,
      stdout: longFmt ? lines.join("\n") : lines.join("  "),
      stderr: "",
      vfs,
      explanation: {
        everyday: showAll
          ? "Listed everything in this folder, including hidden dot-files like `.bashrc`, along with extra details."
          : "Listed the visible files and folders inside this directory.",
        exam: `\`ls${showAll || longFmt ? ` -${longFmt ? "l" : ""}${showAll ? "a" : ""}` : ""}\` reads directory entries from \`${norm.path}\` (${listed.entries.length} entries).`,
      },
    };
  },

  cd: (args, _stdin, vfs) => {
    const target = args[0] ?? "/home/student";
    const norm = normalizePath(vfs.cwd, target);
    if (!norm.ok) return fail(vfs, norm.error, "Cannot move to that path.", norm.error);
    const node = resolveNode(vfs.root, norm.path);
    if (!node) return fail(vfs, `cd: ${target}: No such file or directory`, `Folder "${target}" does not exist.`, `Missing path ${norm.path}.`);
    if (node.kind !== "dir") return fail(vfs, `cd: ${target}: Not a directory`, `"${target}" is a file, not a folder.`, `Target ${norm.path} is not a directory.`);

    return {
      ok: true,
      stdout: "",
      stderr: "",
      vfs: { ...vfs, cwd: norm.path },
      explanation: {
        everyday: norm.clamped
          ? `Moved to the top virtual folder (/). Sandbox clamps extra ".." steps so you never leave the simulator.`
          : `Moved your working folder to ${norm.path}.`,
        exam: `Updated process \`cwd\` to \`${norm.path}\`${norm.clamped ? " (traversal clamped at virtual root `/`)" : ""}.`,
      },
    };
  },

  tree: (args, _stdin, vfs) => {
    const showAll = args.includes("-a");
    const target = args.find((a) => !a.startsWith("-")) ?? ".";
    const norm = normalizePath(vfs.cwd, target);
    if (!norm.ok) return fail(vfs, norm.error, "Invalid directory path.", norm.error);
    const res = renderTree(vfs.root, norm.path, showAll);
    if (!res.ok) return fail(vfs, `tree: ${res.error}`, `Could not display tree for "${target}".`, res.error);

    return {
      ok: true,
      stdout: res.lines.join("\n"),
      stderr: "",
      vfs,
      explanation: {
        everyday: "Drew a map showing every subfolder and file nested inside this folder.",
        exam: `Depth-first sorted traversal rendering hierarchy rooted at \`${norm.path}\`.`,
      },
    };
  },

  cat: (args, stdin, vfs) => {
    if (args.length === 0) {
      return {
        ok: true,
        stdout: stdin,
        stderr: "",
        vfs,
        explanation: {
          everyday: "Passed the incoming piped text straight through to output.",
          exam: "`cat` with no operands streams stdin verbatim to stdout.",
        },
      };
    }
    const parts: string[] = [];
    for (const fileArg of args) {
      const read = readFile(vfs, fileArg);
      if (!read.ok) {
        return fail(vfs, read.error, `Could not open "${fileArg}".`, read.error);
      }
      parts.push(read.content);
    }
    return {
      ok: true,
      stdout: parts.join(""),
      stderr: "",
      vfs,
      explanation: {
        everyday: `Printed the full text stored inside ${args.join(", ")}.`,
        exam: `\`cat\` concatenated and emitted ${args.length} file(s) to stdout.`,
      },
    };
  },

  mkdir: (args, _stdin, vfs) => {
    if (args.length === 0) {
      return fail(vfs, "mkdir: missing operand", "Tell `mkdir` what folder name to create.", "Missing directory operand.");
    }
    let next = vfs;
    const created: string[] = [];
    for (const dirArg of args) {
      const res = makeDir(next, dirArg);
      if (!res.ok) return fail(vfs, res.error, `Could not create folder "${dirArg}".`, res.error);
      next = res.vfs;
      created.push(res.path);
    }
    return {
      ok: true,
      stdout: "",
      stderr: "",
      vfs: next,
      explanation: {
        everyday: `Created new folder(s): ${created.join(", ")}. Check the Directory Tree panel!`,
        exam: `Added directory node(s) [${created.join(", ")}] immutably inside VFS quotas.`,
      },
    };
  },

  touch: (args, _stdin, vfs) => {
    if (args.length === 0) {
      return fail(vfs, "touch: missing file operand", "Tell `touch` what filename to create.", "Missing file operand.");
    }
    let next = vfs;
    const touched: string[] = [];
    for (const fileArg of args) {
      const res = touchFile(next, fileArg);
      if (!res.ok) return fail(vfs, res.error, `Could not create file "${fileArg}".`, res.error);
      next = res.vfs;
      touched.push(res.path);
    }
    return {
      ok: true,
      stdout: "",
      stderr: "",
      vfs: next,
      explanation: {
        everyday: `Created empty file(s): ${touched.join(", ")}.`,
        exam: `Ensured regular file node(s) [${touched.join(", ")}] exist inside VFS.`,
      },
    };
  },

  echo: (args, _stdin, vfs) => ({
    ok: true,
    stdout: args.join(" "),
    stderr: "",
    vfs,
    explanation: {
      everyday: "Printed your message to output — pair with `>` or `>>` to save it inside a file!",
      exam: "`echo` joins argument tokens with single spaces and writes the string to stdout.",
    },
  }),

  grep: (args, stdin, vfs) => {
    const showLineNum = args.includes("-n");
    const positional = args.filter((a) => a !== "-n");
    const query = positional[0];
    if (query === undefined || query.length === 0) {
      return fail(vfs, "grep: missing search pattern", "Give `grep` a word or phrase to search for.", "Missing search operand.");
    }

    let sourceText = stdin;
    if (positional[1]) {
      const read = readFile(vfs, positional[1]);
      if (!read.ok) {
        return fail(vfs, read.error.replace("cat:", "grep:"), `Could not search inside "${positional[1]}".`, read.error);
      }
      sourceText = read.content;
    }

    // Strict literal substring search — zero arbitrary RegExp execution (eliminates ReDoS).
    const lines = sourceText.length === 0 ? [] : sourceText.replace(/\n$/, "").split("\n");
    const matches: string[] = [];
    lines.forEach((line, idx) => {
      if (line.includes(query)) {
        matches.push(showLineNum ? `${idx + 1}:${line}` : line);
      }
    });

    return {
      ok: true,
      stdout: matches.join("\n"),
      stderr: "",
      vfs,
      explanation: {
        everyday: `Found ${matches.length} line(s) containing "${query}"${showLineNum ? " with 1-based line numbers" : ""}.`,
        exam: `Literal substring filter \`grep${showLineNum ? " -n" : ""}\` (ReDoS-safe, O(N*M) non-backtracking) matched ${matches.length} line(s).`,
      },
    };
  },

  wc: (args, stdin, vfs) => {
    const lineFlag = args.includes("-l");
    if (!lineFlag && args.some((a) => a.startsWith("-"))) {
      return fail(vfs, "wc: only -l (line count) is supported in this sandbox.", "Use `wc -l` to count lines.", "Unsupported flag for `wc`.");
    }
    const fileArg = args.find((a) => !a.startsWith("-"));
    let text = stdin;
    if (fileArg) {
      const read = readFile(vfs, fileArg);
      if (!read.ok) {
        return fail(vfs, read.error.replace("cat:", "wc:"), `Could not count lines in "${fileArg}".`, read.error);
      }
      text = read.content;
    }

    const lineCount =
      text.trim().length === 0
        ? 0
        : text.replace(/\n$/, "").split("\n").length;

    return {
      ok: true,
      stdout: String(lineCount),
      stderr: "",
      vfs,
      explanation: {
        everyday: `Counted ${lineCount} line(s)${fileArg ? ` in ${fileArg}` : " from piped input"}.`,
        exam: `\`wc -l\` counted ${lineCount} newline-delimited record(s) from ${fileArg ?? "stdin"}.`,
      },
    };
  },
};
