import type { VfsDir, VfsFile, VfsNode, VfsState } from "@/lib/shell/types";

export const VFS_QUOTAS = {
  MAX_FILES: 64,
  MAX_FILE_BYTES: 16 * 1024,
  MAX_DIR_DEPTH: 8,
  MAX_PATH_LEN: 240,
} as const;

export const INITIAL_CWD = "/home/student";

const SEED_TIME = "2026-12-29T12:00Z";

function fileNode(name: string, content: string): VfsFile {
  return { kind: "file", name, content, modifiedAt: SEED_TIME };
}

function dirNode(name: string, children: Record<string, VfsNode>): VfsDir {
  return { kind: "dir", name, children: copyEntries(children), modifiedAt: SEED_TIME };
}

/**
 * Copies folder entries into an object with no prototype, so that names such as
 * `__proto__` are stored like any other name.
 */
function copyEntries(children: Readonly<Record<string, VfsNode>>): Record<string, VfsNode> {
  return Object.assign(Object.create(null), children);
}

/** Finds an entry by name, ignoring built-in object names such as `constructor`. */
function getEntry(dir: VfsDir, name: string): VfsNode | undefined {
  return Object.hasOwn(dir.children, name) ? dir.children[name] : undefined;
}

/** Returns a copy of the folder with the entry added or replaced. */
function withEntry(dir: VfsDir, name: string, node: VfsNode): VfsDir {
  const children = copyEntries(dir.children);
  children[name] = node;
  return { ...dir, children };
}

export function createInitialVfs(): VfsState {
  const root = dirNode("", {
    home: dirNode("home", {
      student: dirNode("student", {
        ".bashrc": fileNode(
          ".bashrc",
          "# Sandbox shell profile (read-only simulation)\nPROMPT=student@educator\n",
        ),
        "welcome.txt": fileNode(
          "welcome.txt",
          "Welcome to the Educator Safe Virtual Linux Terminal!\nTry: pwd, ls -la, tree, cat welcome.txt\nEverything runs strictly inside your browser memory.\n",
        ),
        notes: dirNode("notes", {
          "algorithms.txt": fileNode(
            "algorithms.txt",
            "Binary Search requires sorted input.\nBFS guarantees shortest hop path on unweighted graphs.\nA* uses f(n) = g(n) + h(n).\nDijkstra handles non-negative edge weights.\n",
          ),
          "complexity.txt": fileNode(
            "complexity.txt",
            "O(1) constant\nO(log n) logarithmic\nO(n) linear\nO(n log n) linearithmic\nO(n^2) quadratic\n",
          ),
        }),
        logs: dirNode("logs", {
          "study.log": fileNode(
            "study.log",
            "INFO started DSA lab\nWARN skipped bubble sort edge case\nINFO completed Binary Search quiz\nERROR invalid unsorted input rejected\nINFO started A* search race\nERROR depth limit reached on DB-DFS\nINFO completed CSP map of Australia\n",
          ),
        }),
        projects: dirNode("projects", {
          "README.md": fileNode(
            "README.md",
            "# Student Practice Folder\nUse mkdir, touch, echo, >, >>, grep, and | here.\n",
          ),
        }),
      }),
    }),
  });

  return { root, cwd: INITIAL_CWD };
}

export function hasControlOrNull(input: string): boolean {
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code === 0 || (code < 32 && code !== 9 && code !== 10)) {
      return true;
    }
  }
  return false;
}

/**
 * Resolves relative or absolute paths strictly within the virtual root `/`.
 * Extra `..` segments above `/` safely clamp to `/` — never touching host OS.
 */
export function normalizePath(
  cwd: string,
  target: string,
): { ok: true; path: string; clamped: boolean } | { ok: false; error: string } {
  if (hasControlOrNull(target)) {
    return { ok: false, error: "Invalid path: control characters and null bytes are blocked." };
  }
  const combined = target.startsWith("/") ? target : `${cwd}/${target}`;
  if (combined.length > VFS_QUOTAS.MAX_PATH_LEN) {
    return { ok: false, error: `Path exceeds sandbox limit of ${VFS_QUOTAS.MAX_PATH_LEN} characters.` };
  }

  const parts = combined.split("/");
  const stack: string[] = [];
  let clamped = false;

  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (stack.length > 0) {
        stack.pop();
      } else {
        clamped = true;
      }
      continue;
    }
    stack.push(part);
  }

  if (stack.length > VFS_QUOTAS.MAX_DIR_DEPTH) {
    return {
      ok: false,
      error: `Path depth exceeds sandbox limit of ${VFS_QUOTAS.MAX_DIR_DEPTH} levels.`,
    };
  }

  return { ok: true, path: stack.length === 0 ? "/" : `/${stack.join("/")}`, clamped };
}

export function splitPath(normalized: string): string[] {
  return normalized === "/" ? [] : normalized.slice(1).split("/");
}

export function resolveNode(root: VfsDir, normalizedPath: string): VfsNode | null {
  const segments = splitPath(normalizedPath);
  let cur: VfsNode = root;
  for (const seg of segments) {
    if (cur.kind !== "dir") return null;
    const next = getEntry(cur, seg);
    if (!next) return null;
    cur = next;
  }
  return cur;
}

export function countNodes(dir: VfsDir): number {
  let total = 0;
  for (const child of Object.values(dir.children)) {
    total += 1;
    if (child.kind === "dir") total += countNodes(child);
  }
  return total;
}

export function listDir(
  root: VfsDir,
  normalizedPath: string,
  includeHidden = false,
): { ok: true; entries: VfsNode[] } | { ok: false; error: string } {
  const node = resolveNode(root, normalizedPath);
  if (!node) return { ok: false, error: `No such file or directory: ${normalizedPath}` };
  if (node.kind !== "dir") return { ok: true, entries: [node] };

  const entries = Object.values(node.children)
    .filter((entry) => includeHidden || !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { ok: true, entries };
}

export function renderTree(
  root: VfsDir,
  normalizedPath: string,
  includeHidden = false,
): { ok: true; lines: string[] } | { ok: false; error: string } {
  const node = resolveNode(root, normalizedPath);
  if (!node) return { ok: false, error: `No such directory: ${normalizedPath}` };
  if (node.kind !== "dir") return { ok: true, lines: [node.name] };

  const lines: string[] = [normalizedPath === "/" ? "/" : node.name || "/"];
  function walk(dir: VfsDir, prefix: string) {
    const entries = Object.values(dir.children)
      .filter((e) => includeHidden || !e.name.startsWith("."))
      .sort((a, b) => a.name.localeCompare(b.name));
    entries.forEach((entry, idx) => {
      const isLast = idx === entries.length - 1;
      const connector = isLast ? "└── " : "├── ";
      lines.push(`${prefix}${connector}${entry.name}${entry.kind === "dir" ? "/" : ""}`);
      if (entry.kind === "dir") {
        walk(entry, `${prefix}${isLast ? "    " : "│   "}`);
      }
    });
  }
  walk(node, "");
  return { ok: true, lines };
}

function updateAtSegments(
  dir: VfsDir,
  segments: string[],
  updater: (parent: VfsDir, leafName: string) => { ok: true; next: VfsDir } | { ok: false; error: string },
): { ok: true; root: VfsDir } | { ok: false; error: string } {
  if (segments.length === 0) {
    return { ok: false, error: "Cannot modify virtual root directory directly." };
  }
  const [head, ...rest] = segments;
  if (rest.length === 0) {
    const updated = updater(dir, head);
    return updated.ok ? { ok: true, root: updated.next } : updated;
  }
  const child = getEntry(dir, head);
  if (!child) return { ok: false, error: `Parent directory does not exist: ${head}` };
  if (child.kind !== "dir") return { ok: false, error: `Not a directory: ${head}` };
  const nested = updateAtSegments(child, rest, updater);
  if (!nested.ok) return nested;
  return { ok: true, root: withEntry(dir, head, nested.root) };
}

function validateNodeName(name: string): string | null {
  if (!name || name === "." || name === ".." || name.includes("/")) {
    return `Invalid file or folder name: "${name}".`;
  }
  if (hasControlOrNull(name)) {
    return "File or folder names cannot contain control characters.";
  }
  return null;
}

export function makeDir(
  vfs: VfsState,
  target: string,
): { ok: true; vfs: VfsState; path: string } | { ok: false; error: string } {
  const norm = normalizePath(vfs.cwd, target);
  if (!norm.ok) return norm;
  if (norm.path === "/") return { ok: false, error: "Directory '/' already exists." };
  if (countNodes(vfs.root) >= VFS_QUOTAS.MAX_FILES) {
    return { ok: false, error: `Sandbox quota reached (${VFS_QUOTAS.MAX_FILES} items).` };
  }
  const segments = splitPath(norm.path);
  const res = updateAtSegments(vfs.root, segments, (parent, leafName) => {
    const invalid = validateNodeName(leafName);
    if (invalid) return { ok: false, error: invalid };
    if (getEntry(parent, leafName)) {
      return { ok: false, error: `mkdir: cannot create directory '${target}': File exists` };
    }
    return { ok: true, next: withEntry(parent, leafName, dirNode(leafName, {})) };
  });
  return res.ok ? { ok: true, vfs: { ...vfs, root: res.root }, path: norm.path } : res;
}

export function touchFile(
  vfs: VfsState,
  target: string,
): { ok: true; vfs: VfsState; path: string } | { ok: false; error: string } {
  const norm = normalizePath(vfs.cwd, target);
  if (!norm.ok) return norm;
  if (norm.path === "/") return { ok: false, error: "Cannot touch virtual root directory." };
  const existing = resolveNode(vfs.root, norm.path);
  if (existing) {
    if (existing.kind === "dir") {
      return { ok: false, error: `touch: '${target}' is a directory.` };
    }
    return { ok: true, vfs, path: norm.path };
  }
  if (countNodes(vfs.root) >= VFS_QUOTAS.MAX_FILES) {
    return { ok: false, error: `Sandbox quota reached (${VFS_QUOTAS.MAX_FILES} items).` };
  }
  const segments = splitPath(norm.path);
  const res = updateAtSegments(vfs.root, segments, (parent, leafName) => {
    const invalid = validateNodeName(leafName);
    if (invalid) return { ok: false, error: invalid };
    return { ok: true, next: withEntry(parent, leafName, fileNode(leafName, "")) };
  });
  return res.ok ? { ok: true, vfs: { ...vfs, root: res.root }, path: norm.path } : res;
}

export function writeFile(
  vfs: VfsState,
  target: string,
  content: string,
): { ok: true; vfs: VfsState; path: string } | { ok: false; error: string } {
  if (content.length > VFS_QUOTAS.MAX_FILE_BYTES) {
    return {
      ok: false,
      error: `File exceeds sandbox limit of ${VFS_QUOTAS.MAX_FILE_BYTES} bytes.`,
    };
  }
  const norm = normalizePath(vfs.cwd, target);
  if (!norm.ok) return norm;
  if (norm.path === "/") return { ok: false, error: "Cannot write to '/'." };
  const existing = resolveNode(vfs.root, norm.path);
  if (!existing && countNodes(vfs.root) >= VFS_QUOTAS.MAX_FILES) {
    return { ok: false, error: `Sandbox quota reached (${VFS_QUOTAS.MAX_FILES} items).` };
  }
  const segments = splitPath(norm.path);
  const res = updateAtSegments(vfs.root, segments, (parent, leafName) => {
    const invalid = validateNodeName(leafName);
    if (invalid) return { ok: false, error: invalid };
    const prev = getEntry(parent, leafName);
    if (prev && prev.kind === "dir") {
      return { ok: false, error: `Cannot overwrite directory '${target}'.` };
    }
    return { ok: true, next: withEntry(parent, leafName, fileNode(leafName, content)) };
  });
  return res.ok ? { ok: true, vfs: { ...vfs, root: res.root }, path: norm.path } : res;
}

export function appendFile(
  vfs: VfsState,
  target: string,
  addition: string,
): { ok: true; vfs: VfsState; path: string } | { ok: false; error: string } {
  const norm = normalizePath(vfs.cwd, target);
  if (!norm.ok) return norm;
  const existing = resolveNode(vfs.root, norm.path);
  if (existing && existing.kind === "dir") {
    return { ok: false, error: `Cannot append to directory '${target}'.` };
  }
  const base = existing?.kind === "file" ? existing.content : "";
  const separator = base.length > 0 && !base.endsWith("\n") && addition.length > 0 ? "\n" : "";
  return writeFile(vfs, target, `${base}${separator}${addition}`);
}

export function readFile(
  vfs: VfsState,
  target: string,
): { ok: true; content: string; path: string } | { ok: false; error: string } {
  const norm = normalizePath(vfs.cwd, target);
  if (!norm.ok) return norm;
  const node = resolveNode(vfs.root, norm.path);
  if (!node) return { ok: false, error: `cat: ${target}: No such file or directory` };
  if (node.kind === "dir") return { ok: false, error: `cat: ${target}: Is a directory` };
  return { ok: true, content: node.content, path: norm.path };
}
