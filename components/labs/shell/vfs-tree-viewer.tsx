"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, FileText, Folder, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { resolveNode, type VfsDir, type VfsState } from "@/lib/shell";
import { cn } from "@/lib/cn";

export interface VfsTreeViewerProps {
  vfs: VfsState;
  selectedPath: string | null;
  onSelectFile: (path: string) => void;
  /** Writes the file and returns an error message, or null when it was saved. */
  onSaveFile: (path: string, content: string) => string | null;
}

/** An edit in progress, and the file content it started from. */
interface FileDraft {
  base: string;
  text: string;
}

export function VfsTreeViewer({
  vfs,
  selectedPath,
  onSelectFile,
  onSaveFile,
}: VfsTreeViewerProps) {
  const [showHidden, setShowHidden] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [drafts, setDrafts] = useState<Record<string, FileDraft>>({});
  const [lastSave, setLastSave] = useState<{ path: string; content: string } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const activeNode = selectedPath ? resolveNode(vfs.root, selectedPath) : null;
  const activeFile = activeNode?.kind === "file" ? activeNode : null;

  // Without unsaved edits the editor shows the file itself, so terminal
  // writes appear straight away.
  const draft = selectedPath ? drafts[selectedPath] : undefined;
  const fileContent = activeFile?.content ?? "";
  const editorText = draft?.text ?? fileContent;
  const hasUnsavedEdits = draft !== undefined && draft.text !== fileContent;
  const hasConflict = hasUnsavedEdits && draft.base !== fileContent;
  const isSaved =
    !hasUnsavedEdits &&
    lastSave?.path === selectedPath &&
    lastSave?.content === fileContent;

  const openFile = (path: string) => {
    onSelectFile(path);
    setSaveError(null);
  };

  const discardDraft = (path: string) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[path];
      return next;
    });
    setSaveError(null);
  };

  const editDraft = (path: string, text: string) => {
    setSaveError(null);
    setLastSave(null);
    if (text === fileContent) {
      discardDraft(path);
      return;
    }
    setDrafts((prev) => ({
      ...prev,
      [path]: { base: prev[path]?.base ?? fileContent, text },
    }));
  };

  const renderDir = (dir: VfsDir, path: string, depth: number) => {
    const entries = Object.values(dir.children)
      .filter((entry) => showHidden || !entry.name.startsWith("."))
      .sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === "dir" ? -1 : 1;
        return a.name.localeCompare(b.name);
      });

    return (
      <ul key={path} className={cn("space-y-0.5", depth > 0 && "pl-4")}>
        {entries.map((entry) => {
          const entryPath = path === "/" ? `/${entry.name}` : `${path}/${entry.name}`;
          if (entry.kind === "dir") {
            const isCollapsed = collapsed[entryPath] === true;
            const isCwd = entryPath === vfs.cwd;
            return (
              <li key={entryPath}>
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() =>
                    setCollapsed((prev) => ({
                      ...prev,
                      [entryPath]: !prev[entryPath],
                    }))
                  }
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs font-medium transition-colors",
                    isCwd
                      ? "bg-primary-subtle text-primary-text"
                      : "text-foreground hover:bg-surface-muted",
                  )}
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {isCollapsed ? (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                  ) : (
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-primary-text" aria-hidden="true" />
                  )}
                  <span className="truncate font-mono">{entry.name}/</span>
                  {isCwd ? (
                    <span className="ml-auto text-[10px] font-semibold uppercase">cwd</span>
                  ) : null}
                </button>
                {!isCollapsed ? renderDir(entry, entryPath, depth + 1) : null}
              </li>
            );
          }

          const isSelected = entryPath === selectedPath;
          return (
            <li key={entryPath}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => openFile(entryPath)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 pl-6 text-left text-xs transition-colors",
                  isSelected
                    ? "bg-accent-subtle font-semibold text-accent-text"
                    : "text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate font-mono">{entry.name}</span>
                <span className="ml-auto font-mono text-[10px] text-muted">
                  {entry.content.length}B
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    );
  };

  const handleSave = () => {
    if (!selectedPath || !hasUnsavedEdits) return;
    const error = onSaveFile(selectedPath, editorText);
    if (error) {
      setSaveError(error);
      return;
    }
    discardDraft(selectedPath);
    setLastSave({ path: selectedPath, content: editorText });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Virtual Directory Tree</CardTitle>
            <CardDescription>Click folders to expand or files to view &amp; edit safely.</CardDescription>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted">
            <input
              type="checkbox"
              checked={showHidden}
              onChange={(e) => setShowHidden(e.target.checked)}
            />
            Show hidden
          </label>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ScrollArea
          label="Virtual filesystem tree"
          className="max-h-64 rounded-lg border border-border bg-surface p-2"
        >
          <p className="mb-1 px-2 font-mono text-[11px] font-semibold text-muted">/</p>
          {renderDir(vfs.root, "/", 0)}
        </ScrollArea>

        {selectedPath && activeFile ? (
          <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="truncate font-mono text-xs font-semibold text-foreground">
                {selectedPath}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={handleSave}
                disabled={!hasUnsavedEdits || hasConflict}
              >
                Save file
              </Button>
            </div>
            <textarea
              aria-label={`Edit ${selectedPath}`}
              value={editorText}
              onChange={(e) => editDraft(selectedPath, e.target.value)}
              rows={5}
              className="w-full rounded-md border border-border-strong bg-surface p-2 font-mono text-xs text-foreground"
            />
            <div role="status" className="text-xs text-muted">
              {hasConflict ? (
                <p className="font-medium text-foreground">
                  This file changed in the terminal while you were editing. Which version do you want?
                </p>
              ) : saveError ? (
                <p className="font-medium text-error-text">{saveError}</p>
              ) : hasUnsavedEdits ? (
                <p>Unsaved changes.</p>
              ) : isSaved ? (
                <p>Saved inside browser virtual filesystem.</p>
              ) : null}
            </div>
            {hasConflict ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setDrafts((prev) => ({
                      ...prev,
                      [selectedPath]: { base: fileContent, text: editorText },
                    }))
                  }
                >
                  Keep my edits
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => discardDraft(selectedPath)}
                >
                  Load terminal version
                </Button>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-muted">Select any file above to inspect or edit plain text.</p>
        )}
      </CardContent>
    </Card>
  );
}
