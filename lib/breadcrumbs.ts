import type { PageHref } from "@/lib/navigation";

/** The part of a page list entry that breadcrumbs need. */
export interface Crumb {
  readonly path: string;
  readonly label: string;
  /** Null for a level without a page, such as TSP. */
  readonly href: PageHref | null;
}

/** The levels from the top of the app down to `path`. Unknown addresses end at the last known level. */
export function trailTo(path: string, crumbs: readonly Crumb[]): Crumb[] {
  return crumbs
    .filter((crumb) => path === crumb.path || path.startsWith(`${crumb.path}/`))
    .sort((a, b) => a.path.length - b.path.length);
}
