import Link from "next/link";
import { cn } from "@/lib/cn";
import type { PageHref } from "@/lib/navigation";

export interface AlgorithmNavItem {
  readonly slug: string;
  readonly name: string;
  readonly href: PageHref;
}

export interface AlgorithmNavProps {
  /** Name of the list for screen readers, such as "DSA algorithms". */
  label: string;
  items: readonly AlgorithmNavItem[];
  /** Slug of the open lab. */
  current: string;
  /** Smaller links, for a list below another list. */
  compact?: boolean;
}

/** Links to the labs of one track or section. */
export function AlgorithmNav({ label, items, current, compact = false }: AlgorithmNavProps) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-2">
      {items.map((item) => {
        const active = item.slug === current;
        return (
          <Link
            key={item.slug}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-lg border py-1.5 font-medium transition-colors",
              compact ? "px-2.5 text-xs sm:text-sm" : "px-3 text-sm",
              active
                ? "border-primary bg-primary-subtle text-primary-text"
                : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
            )}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
