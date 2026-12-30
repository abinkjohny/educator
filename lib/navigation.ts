import {
  BarChart3,
  BookA,
  Brain,
  Code2,
  ClipboardList,
  Layers,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Terminal,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";
import type { DaaTopicSlug } from "@/lib/algorithms/daa/types";
import type { DsaAlgorithmSlug } from "@/lib/algorithms/dsa/types";
import type { AdversarialSlug } from "@/lib/algorithms/smps/advanced/adversarial/types";
import type { CspSlug } from "@/lib/algorithms/smps/advanced/csp/types";
import type { PlanningSlug } from "@/lib/algorithms/smps/advanced/planning/types";
import type { LocalSearchSlug } from "@/lib/algorithms/smps/optimization/local-search/types";
import type { TspSolverSlug } from "@/lib/algorithms/smps/optimization/tsp/types";
import type { SearchAlgorithmSlug } from "@/lib/algorithms/smps/path-search/types";

/** Address of a lab. Next.js would accept any last part, so the slugs make it exact. */
export type LabHref =
  | `/dsa/${DsaAlgorithmSlug}`
  | `/daa/${DaaTopicSlug}`
  | `/smps/path-search/${SearchAlgorithmSlug}`
  | `/smps/optimization/tsp/${TspSolverSlug}`
  | `/smps/optimization/local-search/${LocalSearchSlug}`
  | `/smps/advanced/adversarial/${AdversarialSlug}`
  | `/smps/advanced/planning/${PlanningSlug}`
  | `/smps/advanced/csp/${CspSlug}`;

/** Address of any page. Use it for links kept in data, so typos fail type checking. */
export type PageHref = Route | LabHref;

export type NavGroup = "overview" | "labs" | "preparation" | "system";

export interface AppNavItem {
  href: PageHref;
  label: string;
  shortDescription: string;
  milestone: string;
  issueNumber: number;
  group: NavGroup;
  icon: LucideIcon;
  status: "ready" | "planned";
}

export const GITHUB_REPO_URL = "https://github.com/abinkjohny/educator";
export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`;
export const GITHUB_MILESTONES_URL = `${GITHUB_REPO_URL}/milestones`;
export const GITHUB_CONTRIBUTING_URL = `${GITHUB_REPO_URL}/blob/development/.github/CONTRIBUTING.md`;
export const GITHUB_LICENSE_URL = `${GITHUB_REPO_URL}/blob/development/LICENSE`;
export const DOCS_SOURCE_URL = `${GITHUB_REPO_URL}/tree/development/docs`;

export const MARKETING_NAV_LINKS = [
  { href: "#tracks", label: "Tracks" },
  { href: "#modes", label: "Everyday vs Exam" },
  { href: "#labs", label: "Labs" },
  { href: "#prep", label: "Exam Prep" },
  { href: "#open-source", label: "Open Source" },
] as const;

export const APP_NAV_GROUPS: ReadonlyArray<{ id: NavGroup; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "labs", label: "Interactive Labs" },
  { id: "preparation", label: "Exam & Interview" },
  { id: "system", label: "Preferences" },
];

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortDescription: "Navigate all learning tracks, revision tools, and preferences.",
    milestone: "M2",
    issueNumber: 30,
    group: "overview",
    icon: LayoutDashboard,
    status: "ready",
  },
  {
    href: "/dsa",
    label: "DSA",
    shortDescription: "Sorting algorithms (Bubble, Insertion, Merge, Quick) and Binary Search.",
    milestone: "M4",
    issueNumber: 32,
    group: "labs",
    icon: Code2,
    status: "ready",
  },
  {
    href: "/daa",
    label: "DAA",
    shortDescription: "Asymptotic complexity, Greedy, DP, Backtracking, and Master Theorem.",
    milestone: "M5",
    issueNumber: 33,
    group: "labs",
    icon: TrendingUp,
    status: "ready",
  },
  {
    href: "/smps",
    label: "AI: SMPS",
    shortDescription: "Path search (9 algos), TSP, local search, Minimax, AO*, planning, and CSP.",
    milestone: "M6–M8",
    issueNumber: 34,
    group: "labs",
    icon: Brain,
    status: "ready",
  },
  {
    href: "/shell",
    label: "Linux Shell",
    shortDescription: "Safe virtual filesystem terminal simulator with pipes, redirection, and missions.",
    milestone: "M9",
    issueNumber: 37,
    group: "labs",
    icon: Terminal,
    status: "ready",
  },
  {
    href: "/pen-and-paper",
    label: "Pen & Paper",
    shortDescription: "Step-by-step worked examples, trace tables, and reveal-next-step practice.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: NotebookPen,
    status: "ready",
  },
  {
    href: "/practice",
    label: "Practice",
    shortDescription: "Multiple-choice, tracing, complexity, exam, and interview quizzes with explanations.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: ClipboardList,
    status: "ready",
  },
  {
    href: "/flashcards",
    label: "Flashcards",
    shortDescription: "Active-recall revision cards with missed-card review.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: Layers,
    status: "ready",
  },
  {
    href: "/glossary",
    label: "Glossary",
    shortDescription: "Formal Computer Science definitions paired with beginner-friendly explanations.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: BookA,
    status: "ready",
  },
  {
    href: "/progress",
    label: "Progress",
    shortDescription: "Guest-first local persistence for completed modules, quizzes, and flashcards.",
    milestone: "M11",
    issueNumber: 39,
    group: "preparation",
    icon: BarChart3,
    status: "planned",
  },
  {
    href: "/settings",
    label: "Settings",
    shortDescription: "Configure appearance mode (Light / Dark / System) and explanation depth.",
    milestone: "M2",
    issueNumber: 30,
    group: "system",
    icon: Settings,
    status: "ready",
  },
];
