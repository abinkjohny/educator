# Shell Simulator Security Boundary

The virtual Linux terminal under `lib/shell/` is a **fail-closed in-memory simulation**, never an OS shell wrapper.

## Core Invariants

1. **Zero Host OS / Code Execution:** No `child_process`, `node:fs`, `eval`, `new Function`, or network APIs exist anywhere under `lib/shell/` or `components/labs/shell/`.
2. **Restricted Grammar & Explicit Rejections (`lib/shell/parser.ts`):**
   - Allows: words, single quotes, double quotes (with escaped quotes/spaces), `|`, `>`, and `>>`.
   - Explicitly rejects: `;`, `&&`, `||`, `&`, backticks, `$(...)`, `$VAR` (outside single quotes), `<`, `<<`, null bytes, control chars, unclosed quotes, empty pipe stages, multiple redirects, and inputs exceeding `MAX_INPUT_LEN = 512`, `MAX_TOKENS = 64`, or `MAX_PIPELINE_STAGES = 6`.
3. **Explicit Allowlist (`lib/shell/commands.ts`):** Commands dispatch exclusively via own-property lookup on `COMMAND_ALLOWLIST`. Unknown commands (`rm`, `sudo`, `curl`, `python`, etc.) fail closed with `blocked: true`.
4. **Virtual Filesystem Traversal Clamping & Quotas (`lib/shell/vfs.ts`):**
   - `normalizePath` clamps extra `..` segments at the virtual root `/`.
   - Enforces `MAX_FILES = 64`, `MAX_FILE_BYTES = 16384`, `MAX_DIR_DEPTH = 8`, and `MAX_PATH_LEN = 240`.
   - VFS operations are immutable — failed pipelines leave state unchanged.
   - Folder entries are read with an own-property check and stored in objects without a prototype. Names such as `constructor` and `__proto__` are ordinary names, never JavaScript built-ins. Use `getEntry` and `withEntry` instead of indexing `children` directly.
5. **ReDoS Prevention:** `grep` performs literal substring matching (`line.includes(query)`) rather than compiling arbitrary user-supplied regular expressions.
6. **XSS-Safe UI:** File viewer/editor renders strictly as plain text (`<textarea>` / `<pre>`) with zero `dangerouslySetInnerHTML`.
7. **No Silent Failures (`lib/shell/executor.ts`):** `executeShellCommand` never throws. An unexpected error is logged to the browser console and returned as a failed result with a message, and the VFS stays unchanged.
