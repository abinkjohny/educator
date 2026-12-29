"use client";

import { useState } from "react";
import { CommandComposer } from "@/components/labs/shell/command-composer";
import { MissionPanel } from "@/components/labs/shell/mission-panel";
import { TerminalPanel } from "@/components/labs/shell/terminal-panel";
import { VfsTreeViewer } from "@/components/labs/shell/vfs-tree-viewer";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { Button } from "@/components/ui/button";
import {
  createInitialVfs,
  executeShellCommand,
  writeFile,
  type ShellHistoryEntry,
  type VfsState,
} from "@/lib/shell";

export function ShellWorkspace() {
  const { mode } = useLearningMode();
  const [vfs, setVfs] = useState<VfsState>(() => createInitialVfs());
  const [draft, setDraft] = useState("");
  const [transcript, setTranscript] = useState<ShellHistoryEntry[]>([]);
  const [allHistory, setAllHistory] = useState<ShellHistoryEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>("/home/student/welcome.txt");
  const [resetCount, setResetCount] = useState(0);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const res = executeShellCommand(trimmed, vfs);
    const entry: ShellHistoryEntry = {
      id: allHistory.length + 1,
      raw: trimmed,
      cwdBefore: vfs.cwd,
      ok: res.ok,
      blocked: res.blocked,
      stdout: res.stdout,
      stderr: res.stderr,
      explanation: res.explanation,
      executedCommands: res.executedCommands,
    };
    setVfs(res.vfs);
    setAllHistory((prev) => [...prev, entry]);
    setTranscript((prev) => (res.cleared ? [] : [...prev, entry]));
    setDraft("");
  };

  const handleAppendToken = (token: string) => {
    setDraft((prev) => (prev.trim().length === 0 ? token : `${prev.trimEnd()} ${token}`));
  };

  const handleSaveFile = (path: string, content: string) => {
    const res = writeFile(vfs, path, content);
    if (!res.ok) return res.error;
    setVfs(res.vfs);
    return null;
  };

  const handleReset = () => {
    setVfs(createInitialVfs());
    setTranscript([]);
    setAllHistory([]);
    setDraft("");
    setSelectedFile("/home/student/welcome.txt");
    setResetCount((count) => count + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Safe Virtual Linux Terminal
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            {mode === "everyday"
              ? "Practice real Linux commands safely inside your browser by typing or clicking building blocks, and watch virtual folders and files update live."
              : "Sandboxed browser-only VFS simulator enforcing a restricted tokenizer, explicit command allowlist, traversal clamping, ReDoS-safe literal grep, and resource quotas."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={handleReset}>
            Reset workspace
          </Button>
          <LearningModeSwitcher />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <TerminalPanel
            cwd={vfs.cwd}
            draft={draft}
            onDraftChange={setDraft}
            entries={transcript}
            historyCommands={allHistory.map((h) => h.raw)}
            mode={mode}
            onSubmitCommand={runCommand}
            onClearTranscript={() => setTranscript([])}
          />
          <CommandComposer
            vfs={vfs}
            draft={draft}
            onAppendToken={handleAppendToken}
            onClearDraft={() => setDraft("")}
            onRunDraft={() => runCommand(draft)}
          />
        </div>

        <div className="xl:col-span-4">
          <VfsTreeViewer
            key={resetCount}
            vfs={vfs}
            selectedPath={selectedFile}
            onSelectFile={setSelectedFile}
            onSaveFile={handleSaveFile}
          />
        </div>
      </div>

      <MissionPanel
        vfs={vfs}
        history={allHistory}
        mode={mode}
        onInsertCommand={(cmd) => setDraft(cmd)}
      />
    </div>
  );
}
