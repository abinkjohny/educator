import { DAA_TOPICS } from "@/lib/algorithms/daa";
import { DSA_ALGORITHMS } from "@/lib/algorithms/dsa";
import { ADVERSARIAL_ALGORITHMS } from "@/lib/algorithms/smps/advanced/adversarial";
import { CSP_ALGORITHMS } from "@/lib/algorithms/smps/advanced/csp";
import {
  aoStarDefinition,
  goalStackPlanningDefinition,
} from "@/lib/algorithms/smps/advanced/planning";
import { LOCAL_SEARCH_ALGORITHMS } from "@/lib/algorithms/smps/optimization/local-search";
import { TSP_SOLVERS } from "@/lib/algorithms/smps/optimization/tsp";
import { PATH_SEARCH_ALGORITHMS } from "@/lib/algorithms/smps/path-search";
import type { Crumb } from "@/lib/breadcrumbs";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";
import {
  APP_NAV_ITEMS,
  type LabHref,
  type NavGroup,
  type PageHref,
} from "@/lib/navigation";
import { SITE_DESCRIPTION } from "@/lib/site";

interface PageDetails {
  readonly label: string;
  readonly description: string;
  /** Address one level up, or null at the top. */
  readonly parent: string | null;
  /** Sidebar group. The homepage has none. */
  readonly section: NavGroup | null;
}

/** An address of the app, or a level inside addresses that has no page itself. */
export type PageEntry = PageDetails &
  (
    | {
        readonly hasPage: true;
        readonly path: PageHref;
        /** The address search engines should prefer. Differs when two show the same lab. */
        readonly canonical: PageHref;
      }
    | { readonly hasPage: false; readonly path: string }
  );

/** Pages that open a lab with an address of its own. */
const OPENS_LAB: { readonly [path: string]: LabHref | undefined } = {
  "/dsa": "/dsa/bubble-sort",
  "/daa": "/daa/complexity",
  "/smps": "/smps/path-search/bfs",
  "/smps/path-search": "/smps/path-search/bfs",
  "/smps/optimization": "/smps/optimization/tsp/nearest-neighbor",
  "/smps/advanced": "/smps/advanced/adversarial/minimax",
};

function parentOf(path: string): string | null {
  return path.slice(0, path.lastIndexOf("/")) || null;
}

function page(
  path: PageHref,
  label: string,
  description: string,
  section: NavGroup | null = "labs",
): PageEntry {
  return {
    path,
    canonical: OPENS_LAB[path] ?? path,
    label,
    description,
    parent: parentOf(path),
    section,
    hasPage: true,
  };
}

function lab(path: LabHref, { name, everyday }: AlgorithmMetadata): PageEntry {
  return page(path, name, everyday.summary);
}

function levelWithoutPage(path: string, label: string, description: string): PageEntry {
  return { path, label, description, parent: parentOf(path), section: "labs", hasPage: false };
}

/**
 * Every page, described once. Top-level pages come from `lib/navigation.ts` and
 * labs from the algorithm registries, so neither is repeated here.
 *
 * This loads every algorithm. Use it in server code and tests, and pass client
 * components only the entries they need.
 */
export const PAGES: readonly PageEntry[] = [
  page("/", "Home", SITE_DESCRIPTION, null),
  ...APP_NAV_ITEMS.map((item) => page(item.href, item.label, item.shortDescription, item.group)),

  ...DSA_ALGORITHMS.map(({ slug, definition }) => lab(`/dsa/${slug}`, definition.metadata)),
  ...DAA_TOPICS.map((topic) => page(`/daa/${topic.slug}`, topic.name, topic.everydaySummary)),

  page(
    "/smps/path-search",
    "Path Search",
    "Nine ways to find a route on an editable grid, from BFS to IDA*.",
  ),
  ...PATH_SEARCH_ALGORITHMS.map(({ metadata }) =>
    lab(`/smps/path-search/${metadata.slug}`, metadata),
  ),

  page(
    "/smps/optimization",
    "Optimization",
    "Better answers step by step, for city tours and hilly landscapes.",
  ),
  levelWithoutPage(
    "/smps/optimization/tsp",
    "TSP",
    "Five ways to find a short round trip through every city.",
  ),
  ...TSP_SOLVERS.map(({ metadata }) => lab(`/smps/optimization/tsp/${metadata.slug}`, metadata)),
  levelWithoutPage(
    "/smps/optimization/local-search",
    "Local Search",
    "Four ways to climb a landscape, and what stops each one.",
  ),
  ...LOCAL_SEARCH_ALGORITHMS.map(({ metadata }) =>
    lab(`/smps/optimization/local-search/${metadata.slug}`, metadata),
  ),

  page("/smps/advanced", "Advanced", "Game trees, planning, and map coloring."),
  levelWithoutPage(
    "/smps/advanced/adversarial",
    "Adversarial",
    "Choosing a move when the opponent plays well too.",
  ),
  ...ADVERSARIAL_ALGORITHMS.map(({ metadata }) =>
    lab(`/smps/advanced/adversarial/${metadata.slug}`, metadata),
  ),
  levelWithoutPage(
    "/smps/advanced/planning",
    "Planning",
    "Breaking a goal into smaller goals.",
  ),
  ...[aoStarDefinition, goalStackPlanningDefinition].map(({ metadata }) =>
    lab(`/smps/advanced/planning/${metadata.slug}`, metadata),
  ),
  levelWithoutPage(
    "/smps/advanced/csp",
    "CSP",
    "Coloring a map so that no two neighbors match.",
  ),
  ...CSP_ALGORITHMS.map(({ metadata }) => lab(`/smps/advanced/csp/${metadata.slug}`, metadata)),
];

/** The page list, cut down to what the header needs in the browser. */
export const CRUMBS: readonly Crumb[] = PAGES.map((entry) => ({
  path: entry.path,
  label: entry.label,
  href: entry.hasPage ? entry.path : null,
}));
