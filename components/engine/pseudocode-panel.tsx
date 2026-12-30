import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/cn";
import type { PseudocodeLine } from "@/lib/engine/types";

export interface PseudocodePanelProps {
  lines: readonly PseudocodeLine[];
  activeLine?: number;
  title?: string;
  className?: string;
}

export function PseudocodePanel({
  lines,
  activeLine,
  title = "Pseudocode",
  className,
}: PseudocodePanelProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-code-border bg-code-bg text-code-fg",
        className,
      )}
    >
      <div className="border-b border-code-border bg-code-header px-3 py-1.5 text-xs font-semibold text-code-muted">
        {title}
      </div>
      <ScrollArea label={title}>
        <ol
          aria-label={title}
          className="w-max min-w-full py-2 font-mono text-xs leading-relaxed"
        >
          {lines.map((line) => {
            const isActive = activeLine === line.lineNumber;
            const indentPx = (line.indent ?? 0) * 16;
            return (
              <li
                key={line.lineNumber}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "flex items-start gap-2 border-l-2 px-3 py-0.5 transition-colors",
                  isActive
                    ? "border-primary bg-primary-subtle font-semibold text-foreground"
                    : "border-transparent text-code-fg",
                )}
              >
                <span
                  aria-hidden="true"
                  className="w-3 shrink-0 select-none text-primary-text"
                >
                  {isActive ? "▸" : ""}
                </span>
                <span className="tabular-nums w-5 shrink-0 select-none text-right text-code-muted">
                  {line.lineNumber}
                </span>
                <span
                  className="whitespace-pre"
                  style={{ paddingLeft: indentPx > 0 ? `${indentPx}px` : undefined }}
                >
                  {line.text}
                </span>
              </li>
            );
          })}
        </ol>
      </ScrollArea>
    </div>
  );
}
