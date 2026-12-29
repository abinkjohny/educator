import type {
  ShellHistoryEntry,
  ShellMission,
  VfsState,
} from "@/lib/shell/types";
import { resolveNode } from "@/lib/shell/vfs";

/**
 * Six progressive guided missions walking novices from directory inspection
 * through quoting, redirection (`>`, `>>`), `grep -n`, and multi-stage pipes.
 */
export const SHELL_MISSIONS: readonly ShellMission[] = [
  {
    id: "m1-orient",
    title: "1. Orient Yourself",
    prompt: "Run `pwd` and list hidden files with `ls -la`.",
    hint: "Try `ls -la` to reveal hidden dot-files like `.bashrc` alongside folder details.",
    examConcept: "`pwd` reads `cwd`; `-a` shows dotfiles and `-l` displays long metadata format.",
    referenceCommand: "ls -la",
    check: (_vfs, history) =>
      history.some((h) => h.ok && h.executedCommands.includes("pwd")) &&
      history.some(
        (h) =>
          h.ok &&
          h.executedCommands.includes("ls") &&
          h.raw.includes("-la"),
      ),
  },
  {
    id: "m2-tree",
    title: "2. Map the Directory Tree",
    prompt: "Visualize your nested workspace using `tree`.",
    hint: "Click `tree` in the Command Composer or type `tree` and press Enter.",
    examConcept: "`tree` performs a depth-first traversal of directory nodes inside the filesystem.",
    referenceCommand: "tree",
    check: (_vfs, history) =>
      history.some((h) => h.ok && h.executedCommands.includes("tree")),
  },
  {
    id: "m3-scaffold",
    title: "3. Create a Folder & File",
    prompt: "Create `/home/student/sandbox` using `mkdir sandbox` and create `sandbox/todo.txt` with `touch`.",
    hint: "Run `mkdir sandbox` first, then `touch sandbox/todo.txt`.",
    examConcept: "`mkdir` creates a directory node; `touch` creates an empty regular file node.",
    referenceCommand: "mkdir sandbox",
    check: (vfs) => {
      const dir = resolveNode(vfs.root, "/home/student/sandbox");
      const file = resolveNode(vfs.root, "/home/student/sandbox/todo.txt");
      return dir?.kind === "dir" && file?.kind === "file";
    },
  },
  {
    id: "m4-redirect",
    title: "4. Write & Append Notes",
    prompt: "Write a line to `sandbox/todo.txt` with `>` and append a second line with `>>`.",
    hint: 'Try `echo "Review BFS" > sandbox/todo.txt`, then `echo "Review A*" >> sandbox/todo.txt`.',
    examConcept: "`>` truncates/overwrites the destination file; `>>` appends without erasing prior content.",
    referenceCommand: 'echo "Review BFS" > sandbox/todo.txt',
    check: (vfs, history) => {
      const file = resolveNode(vfs.root, "/home/student/sandbox/todo.txt");
      const lines =
        file?.kind === "file"
          ? file.content.trim().split("\n").filter((l) => l.length > 0)
          : [];
      const usedAppend = history.some((h) => h.ok && h.raw.includes(">>"));
      return lines.length >= 2 && usedAppend;
    },
  },
  {
    id: "m5-grep",
    title: "5. Search with Line Numbers",
    prompt: "Find every `ERROR` line in `logs/study.log` with line numbers using `grep -n`.",
    hint: "Run `grep -n ERROR logs/study.log`.",
    examConcept: "`grep -n` filters matching lines and prefixes 1-based line numbers.",
    referenceCommand: "grep -n ERROR logs/study.log",
    check: (_vfs, history) =>
      history.some(
        (h) =>
          h.ok &&
          h.executedCommands.includes("grep") &&
          h.raw.includes("-n") &&
          h.raw.includes("ERROR"),
      ),
  },
  {
    id: "m6-pipeline",
    title: "6. Pipe & Save a Report",
    prompt: "Count `INFO` entries in `logs/study.log` using a pipe to `wc -l` and save the result to `info_count.txt`.",
    hint: "Run `grep INFO logs/study.log | wc -l > info_count.txt`.",
    examConcept: "Connects stdout of stage 1 (`grep`) into stdin of stage 2 (`wc -l`), redirecting final stdout to disk.",
    referenceCommand: "grep INFO logs/study.log | wc -l > info_count.txt",
    check: (vfs, history) => {
      const out = resolveNode(vfs.root, "/home/student/info_count.txt");
      const usedPipe = history.some(
        (h) => h.ok && h.executedCommands.includes("grep") && h.executedCommands.includes("wc"),
      );
      return out?.kind === "file" && out.content.trim() === "4" && usedPipe;
    },
  },
];

export function evaluateMission(
  mission: ShellMission,
  vfs: VfsState,
  history: readonly ShellHistoryEntry[],
): boolean {
  return mission.check(vfs, history);
}
