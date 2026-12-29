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
import { VFS_QUOTAS, resolveNode, type VfsDir, type VfsState } from "@/lib/shell";
import { cn } from "@/lib/cn";

export interface VfsTreeViewerProps {
  vfs: VfsState;
  selectedPath: string | null;
  onSelectFile: (path: string) => void;
  onSaveFile: (path: string, content: string) => void;
}

export function VfsTreeViewer({
  vfs,
  selectedPath,
  onSelectFile,
  onSaveFile,
}: VfsTreeViewerProps) {
  const [showHidden, setShowHidden] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState<string>("");
  const [editingPath, setEditingPath] = useState<string | null>(null);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const activeNode = selectedPath ? resolveNode(vfs.root, selectedPath) : null;
  const activeFile = activeNode?.kind === "file" ? activeNode : null;

  const openFile = (path: string) => {
    onSelectFile(path);
    const node = resolveNode(vfs.root, path);
    if (node?.kind === "file") {
      setEditingPath(path);
      setDraft(node.content);
      setSaveNote(null);
    }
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
    if (!selectedPath || !activeFile) return;
    if (draft.length > VFS_QUOTAS.MAX_FILE_BYTES) {
      setSaveNote(`Exceeds sandbox limit (${VFS_QUOTAS.MAX_FILE_BYTES} bytes).`);
      return;
    }
    onSaveFile(selectedPath, draft);
    setSaveNote("Saved inside browser virtual filesystem.");
  };

  const currentEditorText = editingPath === selectedPath ? draft : activeFile?.content ?? "";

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
        <div
          aria-label="Virtual filesystem tree"
          className="max-h-64 overflow-y-auto rounded-lg border border-border bg-surface p-2"
        >
          <p className="mb-1 px-2 font-mono text-[11px] font-semibold text-muted">/</p>
          {renderDir(vfs.root, "/", 0)}
        </div>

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
              >
                Save file
              </Button>
            </div>
            <textarea
              aria-label={`Edit ${selectedPath}`}
              value={currentEditorText}
              onChange={(e) => {
                setEditingPath(selectedPath);
                setDraft(e.target.value);
                setSaveNote(null);
              }}
              rows={5}
              className="w-full rounded-md border border-border-strong bg-surface p-2 font-mono text-xs text-foreground"
            />
            {saveNote ? (
              <p className="text-xs text-muted">{saveNote}</p>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-muted">Select any file above to inspect or edit plain text.</p>
        )}
      </CardContent>
    </Card>
  );
}
