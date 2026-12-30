import Image from "next/image";
import { cn } from "@/lib/cn";

export interface EducatorMarkProps {
  /** Show the live semantic-coloured wordmark beside the preserved icon SVG. */
  showWordmark?: boolean;
  /** Icon size in pixels. */
  size?: number;
  className?: string;
  wordmarkClassName?: string;
}

/**
 * Renders the preserved /brand/educator_icon.svg asset alongside a live
 * semantic-token wordmark so the lockup remains crisp on both light and dark
 * surfaces without altering the original educator_logo.svg file.
 */
export function EducatorMark({
  showWordmark = true,
  size = 32,
  className,
  wordmarkClassName,
}: EducatorMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/brand/educator_icon.svg"
        alt={showWordmark ? "" : "educator"}
        width={size}
        height={size}
        aria-hidden={showWordmark ? true : undefined}
        className="shrink-0"
      />
      {showWordmark ? (
        <span
          className={cn(
            "text-lg font-bold tracking-tight text-foreground",
            wordmarkClassName,
          )}
        >
          educator
        </span>
      ) : null}
    </span>
  );
}
