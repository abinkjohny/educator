/**
 * Pure TypeScript contracts for Educator's sandboxed browser-only Virtual Linux
 * Terminal (M9). Zero React, DOM, Node `fs`, or host shell dependencies.
 */

export interface VfsFile {
  readonly kind: "file";
  readonly name: string;
  readonly content: string;
  readonly modifiedAt: string;
}

export interface VfsDir {
  readonly kind: "dir";
  readonly name: string;
  readonly children: Readonly<Record<string, VfsNode>>;
  readonly modifiedAt: string;
}

export type VfsNode = VfsFile | VfsDir;

export interface VfsState {
  readonly root: VfsDir;
  readonly cwd: string;
}

export interface ShellExplanation {
  readonly everyday: string;
  readonly exam: string;
}

export interface ParsedCommand {
  readonly name: string;
  readonly args: readonly string[];
}

export interface ParsedRedirect {
  readonly mode: "overwrite" | "append";
  readonly target: string;
}

export interface ParsedPipeline {
  readonly stages: readonly ParsedCommand[];
  readonly redirect: ParsedRedirect | null;
}

export interface ShellExecutionResult {
  readonly raw: string;
  readonly ok: boolean;
  readonly blocked: boolean;
  readonly stdout: string;
  readonly stderr: string;
  readonly cleared: boolean;
  readonly vfs: VfsState;
  readonly explanation: ShellExplanation;
  readonly executedCommands: readonly string[];
}

export interface ShellHistoryEntry {
  readonly id: number;
  readonly raw: string;
  readonly cwdBefore: string;
  readonly ok: boolean;
  readonly blocked: boolean;
  readonly stdout: string;
  readonly stderr: string;
  readonly explanation: ShellExplanation;
  readonly executedCommands: readonly string[];
}

export interface ShellMission {
  readonly id: string;
  readonly title: string;
  readonly prompt: string;
  readonly hint: string;
  readonly examConcept: string;
  readonly referenceCommand: string;
  readonly check: (vfs: VfsState, history: readonly ShellHistoryEntry[]) => boolean;
}
