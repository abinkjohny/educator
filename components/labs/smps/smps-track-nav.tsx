import Link from "next/link";
import { cn } from "@/lib/cn";
import type { PageHref } from "@/lib/navigation";

export type SmpsTrackId =
  | "path-search"
  | "tsp"
  | "local-search"
  | "adversarial"
  | "planning"
  | "csp";

const SMPS_TRACKS: readonly {
  readonly id: SmpsTrackId;
  readonly label: string;
  readonly href: PageHref;
}[] = [
  { id: "path-search", label: "Path Search (9)", href: "/smps/path-search" },
  { id: "tsp", label: "TSP Arena (5)", href: "/smps/optimization/tsp/nearest-neighbor" },
  {
    id: "local-search",
    label: "Local & Stochastic (4)",
    href: "/smps/optimization/local-search/hill-climbing",
  },
  { id: "adversarial", label: "Adversarial (2)", href: "/smps/advanced/adversarial/minimax" },
  { id: "planning", label: "AO* & Planning (2)", href: "/smps/advanced/planning/ao-star" },
  { id: "csp", label: "CSP Coloring (3)", href: "/smps/advanced/csp/backtracking" },
];

export interface SmpsTrackNavProps {
  active: SmpsTrackId;
}

export function SmpsTrackNav({ active }: SmpsTrackNavProps) {
  return (
    <nav
      aria-label="SMPS lab sections"
      className="flex flex-wrap items-center gap-2 border-b border-border pb-3"
    >
      {SMPS_TRACKS.map((track) => {
        const isCurrent = track.id === active;
        return (
          <Link
            key={track.id}
            href={track.href}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
              isCurrent
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
            )}
          >
            {track.label}
          </Link>
        );
      })}
    </nav>
  );
}
