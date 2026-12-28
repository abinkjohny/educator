import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "neutral"
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "info";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-border bg-surface-muted text-foreground-secondary",
  primary: "border-primary bg-primary-subtle text-primary-text",
  accent: "border-accent bg-accent-subtle text-accent-text",
  success: "border-success bg-success-subtle text-success-text",
  warning: "border-warning bg-warning-subtle text-warning-text",
  error: "border-error bg-error-subtle text-error-text",
  info: "border-info bg-info-subtle text-info-text",
};

export function Badge({
  variant = "neutral",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
