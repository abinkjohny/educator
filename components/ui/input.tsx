import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({
  invalid = false,
  className,
  ...props
}: InputProps) {
  return (
    <input
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cn(
        "h-9 w-full rounded-lg border bg-surface px-3 text-sm text-foreground placeholder:text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        invalid ? "border-error" : "border-border-strong",
        className,
      )}
      {...props}
    />
  );
}
