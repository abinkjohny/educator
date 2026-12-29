import type { VfsState } from "@/lib/shell/types";
import { listDir } from "@/lib/shell/vfs";

export interface ComposerChip {
  readonly label: string;
  readonly token: string;
  readonly description: string;
}

export const COMPOSER_COMMANDS: readonly ComposerChip[] = [
  { label: "pwd", token: "pwd", description: "Show current directory" },
  { label: "ls", token: "ls", description: "List directory entries" },
  { label: "cd", token: "cd", description: "Change directory" },
  { label: "tree", token: "tree", description: "Print folder tree" },
  { label: "cat", token: "cat", description: "Read file contents" },
  { label: "mkdir", token: "mkdir", description: "Create folder" },
  { label: "touch", token: "touch", description: "Create empty file" },
  { label: "echo", token: "echo", description: "Print text" },
  { label: "grep", token: "grep", description: "Search lines" },
  { label: "wc", token: "wc", description: "Count lines" },
  { label: "clear", token: "clear", description: "Clear output" },
  { label: "help", token: "help", description: "List allowed commands" },
];

export const COMPOSER_FLAGS: readonly ComposerChip[] = [
  { label: "-la", token: "-la", description: "Detailed + hidden entries" },
  { label: "-n", token: "-n", description: "Show line numbers (grep)" },
  { label: "-l", token: "-l", description: "Count lines (wc)" },
  { label: "-a", token: "-a", description: "Include dotfiles (tree/ls)" },
];

export const COMPOSER_OPERATORS: readonly ComposerChip[] = [
  { label: "| pipe", token: "|", description: "Send stdout to next command" },
  { label: "> write", token: ">", description: "Save & overwrite file" },
  { label: ">> append", token: ">>", description: "Add to end of file" },
];

/** Returns dynamic clickable paths from the student's current virtual directory. */
export function getCwdPathChips(vfs: VfsState): ComposerChip[] {
  const listed = listDir(vfs.root, vfs.cwd, true);
  if (!listed.ok) return [];
  const chips: ComposerChip[] = [
    { label: "..", token: "..", description: "Parent directory" },
  ];
  for (const entry of listed.entries) {
    chips.push({
      label: entry.kind === "dir" ? `${entry.name}/` : entry.name,
      token: entry.name,
      description: entry.kind === "dir" ? "Subfolder" : "File",
    });
  }
  return chips;
}

/**
 * Safely wraps free text in double quotes after stripping blocked sandbox
 * expansion/control characters so clicked chips never trip injection blocks.
 */
export function safeQuoteLiteral(raw: string): string {
  const cleaned = raw
    .replaceAll("\0", "")
    .replaceAll("`", "")
    .replaceAll("$", "")
    .replaceAll('"', '\\"');
  return `"${cleaned}"`;
}
