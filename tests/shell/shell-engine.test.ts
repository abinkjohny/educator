import { describe, expect, it } from "vitest";
import {
  PARSER_LIMITS,
  SHELL_MISSIONS,
  VFS_QUOTAS,
  createInitialVfs,
  evaluateMission,
  executeShellCommand,
  normalizePath,
  parseShellCommand,
  readFile,
  safeQuoteLiteral,
  writeFile,
  type ShellHistoryEntry,
  type VfsState,
} from "@/lib/shell";

function runSeq(commands: readonly string[]): {
  vfs: VfsState;
  history: ShellHistoryEntry[];
} {
  let vfs = createInitialVfs();
  const history: ShellHistoryEntry[] = [];
  commands.forEach((raw, idx) => {
    const res = executeShellCommand(raw, vfs);
    history.push({
      id: idx + 1,
      raw,
      cwdBefore: vfs.cwd,
      ok: res.ok,
      blocked: res.blocked,
      stdout: res.stdout,
      stderr: res.stderr,
      explanation: res.explanation,
      executedCommands: res.executedCommands,
    });
    vfs = res.vfs;
  });
  return { vfs, history };
}

describe("Virtual Filesystem safety & quotas", () => {
  it("clamps path traversal cleanly at virtual root '/'", () => {
    const res = normalizePath("/home/student", "../../../../etc/passwd");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.path).toBe("/etc/passwd");
      expect(res.clamped).toBe(true);
    }

    const rootClamp = normalizePath("/home/student", "../../../../..");
    expect(rootClamp.ok).toBe(true);
    if (rootClamp.ok) {
      expect(rootClamp.path).toBe("/");
      expect(rootClamp.clamped).toBe(true);
    }
  });

  it("rejects null bytes, oversized paths, excessive depth, and oversized files", () => {
    expect(normalizePath("/home/student", "bad\0name").ok).toBe(false);
    expect(normalizePath("/home/student", "a".repeat(VFS_QUOTAS.MAX_PATH_LEN + 5)).ok).toBe(false);
    expect(normalizePath("/", "d/".repeat(VFS_QUOTAS.MAX_DIR_DEPTH + 2)).ok).toBe(false);

    const vfs = createInitialVfs();
    expect(writeFile(vfs, "huge.txt", "x".repeat(VFS_QUOTAS.MAX_FILE_BYTES + 1)).ok).toBe(false);
  });

  it("never mutates the initial VFS snapshot on writes", () => {
    const initial = createInitialVfs();
    const res = executeShellCommand('echo "immutable test" > new.txt', initial);
    expect(res.ok).toBe(true);
    expect(readFile(initial, "new.txt").ok).toBe(false);
    expect(readFile(res.vfs, "new.txt")).toMatchObject({
      ok: true,
      content: "immutable test\n",
    });
  });
});

describe("Restricted parser & security boundary", () => {
  it("blocks shell injection, chaining, expansion, heredocs, and oversized input", () => {
    const hostileInputs = [
      "echo hi; ls",
      "echo hi && ls",
      "echo hi || ls",
      "echo hi &",
      "echo $(whoami)",
      "echo `id`",
      "echo $HOME",
      'echo "inside $(rm -rf /)"',
      "cat < welcome.txt",
      "cat << EOF",
      "echo hi\0there",
      "a".repeat(PARSER_LIMITS.MAX_INPUT_LEN + 10),
      "echo a | cat | cat | cat | cat | cat | cat",
    ];
    for (const bad of hostileInputs) {
      const parsed = parseShellCommand(bad);
      expect(parsed.ok, `expected blocked: ${bad}`).toBe(false);
      if (!parsed.ok) expect(parsed.blocked).toBe(true);
    }
  });

  it("rejects unclosed quotes, empty pipe stages, and missing redirect targets", () => {
    expect(parseShellCommand('echo "unclosed').ok).toBe(false);
    expect(parseShellCommand("echo 'unclosed").ok).toBe(false);
    expect(parseShellCommand("ls | | wc -l").ok).toBe(false);
    expect(parseShellCommand("echo hi >").ok).toBe(false);
    expect(parseShellCommand("echo hi > a.txt | wc -l").ok).toBe(false);
  });

  it("denies non-allowlisted commands cleanly", () => {
    const vfs = createInitialVfs();
    for (const cmd of ["rm -rf /", "sudo ls", "curl https://example.com", "python -c 1"]) {
      const res = executeShellCommand(cmd, vfs);
      expect(res.ok).toBe(false);
      expect(res.blocked).toBe(true);
    }
  });

  it("handles literal grep safely against ReDoS-shaped patterns", () => {
    const vfs = createInitialVfs();
    const evilPattern = "(a+)+$";
    const start = performance.now();
    // Single quotes pass literal '$' without expansion into ReDoS-safe literal grep.
    const res = executeShellCommand(`grep '${evilPattern}' logs/study.log`, vfs);
    const elapsedMs = performance.now() - start;
    expect(res.ok).toBe(true);
    expect(res.stdout).toBe("");
    expect(elapsedMs).toBeLessThan(100);
  });

  it("safely quotes composer literals without blocked characters", () => {
    expect(safeQuoteLiteral('hello $world `id` "hi"')).toBe('"hello world id \\"hi\\""');
  });
});

describe("Core Linux commands, pipes, redirection & guided missions", () => {
  it("supports pwd, ls, ls -la, cd, tree, cat, mkdir, touch, echo, grep -n, wc -l, clear, help", () => {
    const vfs = createInitialVfs();
    expect(executeShellCommand("pwd", vfs).stdout).toBe("/home/student");
    expect(executeShellCommand("ls", vfs).stdout).not.toContain(".bashrc");
    expect(executeShellCommand("ls -la", vfs).stdout).toContain(".bashrc");
    expect(executeShellCommand("tree", vfs).stdout).toContain("notes/");
    expect(executeShellCommand("cat welcome.txt", vfs).stdout).toContain("Educator");
    expect(executeShellCommand("grep -n ERROR logs/study.log", vfs).stdout).toBe(
      "4:ERROR invalid unsorted input rejected\n6:ERROR depth limit reached on DB-DFS",
    );
    expect(executeShellCommand("wc -l notes/complexity.txt", vfs).stdout).toBe("5");
    expect(executeShellCommand("clear", vfs).cleared).toBe(true);
    expect(executeShellCommand("help", vfs).stdout).toContain("Allow");
    expect(executeShellCommand("cd projects", vfs).vfs.cwd).toBe("/home/student/projects");
  });

  it("completes all 6 guided missions cleanly in sequence", () => {
    const { vfs, history } = runSeq([
      "pwd",
      "ls -la",
      "tree",
      "mkdir sandbox",
      "touch sandbox/todo.txt",
      'echo "Review BFS" > sandbox/todo.txt',
      'echo "Review A*" >> sandbox/todo.txt',
      "grep -n ERROR logs/study.log",
      "grep INFO logs/study.log | wc -l > info_count.txt",
    ]);

    for (const mission of SHELL_MISSIONS) {
      expect(evaluateMission(mission, vfs, history), `mission ${mission.id}`).toBe(true);
    }
  });
});
