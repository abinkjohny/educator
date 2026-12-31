import { useId } from "react";
import Link from "next/link";
import { Ellipsis } from "lucide-react";
import type { Crumb } from "@/lib/breadcrumbs";
import { cn } from "@/lib/cn";

/** Levels that stay visible when the header is short of room. */
const ALWAYS_SHOWN = 2;

function Level({ crumb, className }: { crumb: Crumb; className?: string }) {
  return crumb.href ? (
    <Link href={crumb.href} className={cn("hover:text-foreground hover:underline", className)}>
      {crumb.label}
    </Link>
  ) : (
    <span className={className}>{crumb.label}</span>
  );
}

function Separator() {
  return <span aria-hidden="true">/</span>;
}

/**
 * The path to a nested page. From 31rem of room, the longest path fits on one
 * line. With less, the first levels move into a menu, and a long page name
 * wraps to a second line.
 */
export function Breadcrumbs({ trail, pathname }: { trail: readonly Crumb[]; pathname: string }) {
  const menuId = useId();
  const inMenu = trail.slice(0, -ALWAYS_SHOWN);

  return (
    <nav aria-label="Breadcrumb" className="@container min-w-0 flex-1 text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 text-foreground-secondary">
        {inMenu.length > 0 ? (
          <li className="flex items-center gap-1.5 @min-[31rem]:hidden">
            <button
              type="button"
              popoverTarget={menuId}
              aria-label="Show the levels above"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-surface-muted hover:text-foreground"
            >
              <Ellipsis className="h-4 w-4" aria-hidden="true" />
            </button>
            {/* Below the button, or in browsers that can't place it there, below the header. */}
            <ul
              id={menuId}
              popover="auto"
              className="fixed inset-auto top-16 left-4 m-0 min-w-40 rounded-lg border border-border bg-surface-elevated p-1 text-sm text-foreground-secondary shadow-lg [position-area:bottom_span-right] supports-[position-area:bottom]:top-auto supports-[position-area:bottom]:left-auto"
            >
              {inMenu.map((crumb) => (
                <li key={crumb.path}>
                  <Level crumb={crumb} className="block rounded-md px-3 py-2" />
                </li>
              ))}
            </ul>
            <Separator />
          </li>
        ) : null}
        {trail.map((crumb, index) =>
          crumb.path === pathname ? (
            <li key={crumb.path} className="min-w-0 truncate font-semibold text-foreground">
              <span aria-current="page">{crumb.label}</span>
            </li>
          ) : (
            <li
              key={crumb.path}
              className={cn(
                "items-center gap-1.5",
                index < inMenu.length ? "hidden @min-[31rem]:flex" : "flex",
              )}
            >
              <Level crumb={crumb} className="py-0.5 whitespace-nowrap" />
              {index < trail.length - 1 ? <Separator /> : null}
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
