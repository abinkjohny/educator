import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export interface EmptyStateProps {
  /** Says what wasn't found. */
  children: ReactNode;
  /** Resets every filter, then moves focus to one, because this button disappears. */
  onClear: () => void;
}

/** Takes the place of a list when no item matches its filters. */
export function EmptyState({ children, onClear }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center text-sm text-muted">
      <p role="status">{children}</p>
      <Button size="sm" variant="outline" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  );
}
