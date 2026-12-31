"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Shown at the top, or only announced when `heading` takes its place. */
  title: string;
  heading?: ReactNode;
  closeLabel?: string;
  /** "left" is a full-height panel that also closes with a click beside it. */
  placement?: "center" | "left";
  children: ReactNode;
  className?: string;
}

const PLACEMENT = {
  center: {
    dialog: "m-auto w-full max-w-lg rounded-xl border bg-surface-elevated",
    header: "py-3",
    body: "p-4 text-sm text-foreground-secondary",
  },
  left: {
    dialog: "h-dvh max-h-none w-72 max-w-[85vw] flex-col border-r bg-surface open:flex",
    header: "h-16 shrink-0",
    body: "flex min-h-0 flex-1 flex-col",
  },
} as const;

/**
 * Accessible modal dialog powered by the native HTML <dialog> element,
 * providing built-in focus trapping, Escape handling, and backdrop support.
 * Its contents exist only while it is open.
 */
export function Dialog({
  open,
  onClose,
  title,
  heading,
  closeLabel = "Close dialog",
  placement = "center",
  children,
  className,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const styles = PLACEMENT[placement];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={heading ? title : undefined}
      aria-labelledby={heading ? undefined : titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the backdrop has the dialog itself as its target.
        if (placement === "left" && event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "border-border p-0 text-foreground shadow-lg backdrop:bg-black/50",
        styles.dialog,
        className,
      )}
    >
      {open ? (
        <>
          <div
            className={cn(
              "flex items-center justify-between gap-3 border-b border-border px-4",
              styles.header,
            )}
          >
            {heading ?? (
              <h2 id={titleId} className="text-base font-semibold text-foreground">
                {title}
              </h2>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className={styles.body}>{children}</div>
        </>
      ) : null}
    </dialog>
  );
}
