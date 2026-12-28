import { TrackPlaceholder } from "@/components/shell/track-placeholder";

export default function ShellPage() {
  return (
    <TrackPlaceholder
      title="Safe Virtual Linux Terminal"
      milestone="M9"
      issueNumber={37}
      summary="A sandboxed browser-only virtual filesystem simulator for practicing core shell commands, pipes, and redirection safely."
      plannedTopics={[
        "pwd, ls, ls -la, tree, cat",
        "mkdir, touch, echo, grep, grep -n, wc -l",
        "Pipes (|) and redirection (>, >>)",
        "Click-to-build command composer",
        "Virtual directory tree viewer",
        "Guided missions with instant feedback",
      ]}
      everydayNote="Build commands safely by clicking blocks and watch virtual folders and files update instantly."
      examNote="Restricted parser and explicit command allowlist only — zero host OS execution, eval, or real filesystem access."
    />
  );
}
