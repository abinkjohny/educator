import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({
  invalid = false,
  className,
  children,
  ...props
}: SelectProps) {
  return (
    <select
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cn(
        "h-9 w-full cursor-pointer rounded-lg border bg-surface px-3 text-sm text-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        invalid ? "border-error" : "border-border-strong",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
