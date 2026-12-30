# Safe Virtual Linux Terminal

The **Safe Virtual Linux Terminal** (`/shell`) is a browser-only sandbox simulator designed for beginners learning Linux navigation, pipes, and redirection with zero risk to any real operating system.

## Allowed Commands

| Command | Usage | Purpose |
|---|---|---|
| `pwd` | `pwd` | Print current virtual working directory |
| `ls` / `ls -la` | `ls [-la] [path]` | List directory entries (`-la` reveals hidden files & details) |
| `cd` | `cd [path]` | Change directory (extra `..` safely clamps at `/`) |
| `tree` | `tree [-a] [path]` | Display directory hierarchy as an ASCII tree |
| `cat` | `cat <file>` | Print file contents (or echo stdin in a pipe) |
| `mkdir` | `mkdir <dir>` | Create a new folder |
| `touch` | `touch <file>` | Create an empty file |
| `echo` | `echo [text...]` | Print text (pair with `>` or `>>` to write files) |
| `grep` / `grep -n` | `grep [-n] <query> [file]` | Literal substring filter (`-n` adds 1-based line numbers) |
| `wc -l` | `wc -l [file]` | Count newline-delimited lines |
| `clear` | `clear` | Clear visible terminal transcript without deleting files |
| `help` | `help` | List allowed commands and operators |

Supported operators:
- **`|`** — pipe `stdout` from one command into `stdin` of the next
- **`>`** — save output to a file (overwriting previous content)
- **`>>`** — append output to the end of a file

## Composer, Directory Tree & Guided Missions

- **Click-to-Build Composer:** Click commands, flags, operators, and dynamic current-folder paths to assemble commands safely before running.
- **Virtual Directory Tree:** Expand/collapse folders, toggle hidden files (`.bashrc`), and inspect or edit plain-text files inside browser memory.
- **Editing Files:** The editor always shows the file's current content, including changes made in the terminal. **Save file** is available once you have unsaved changes, and unsaved changes are kept while you look at other files. If the terminal changes a file you are editing, choose **Keep my edits** or **Load terminal version**.
- **6 Guided Missions:** Progress from `pwd`/`ls -la` and `tree` through `mkdir`/`touch`, `echo` redirection (`>`/`>>`), `grep -n`, and `grep INFO logs/study.log | wc -l > info_count.txt`.
- **Terminal Output:** The panel moves to the newest output each time you run a command. Scroll up to read earlier results: it stays there until you run the next command.
- **Keyboard Shortcuts:** Use `ArrowUp` and `ArrowDown` inside the prompt to recall previously entered commands.
