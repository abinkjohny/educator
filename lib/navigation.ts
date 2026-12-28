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

export type NavGroup = "overview" | "labs" | "preparation" | "system";

export interface AppNavItem {
  href: string;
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
    status: "planned",
  },
  {
    href: "/daa",
    label: "DAA",
    shortDescription: "Asymptotic complexity, Greedy, DP, Backtracking, and Master Theorem.",
    milestone: "M5",
    issueNumber: 33,
    group: "labs",
    icon: TrendingUp,
    status: "planned",
  },
  {
    href: "/smps",
    label: "AI: SMPS",
    shortDescription: "Path search (9 algos), TSP, local search, Minimax, AO*, planning, and CSP.",
    milestone: "M6–M8",
    issueNumber: 34,
    group: "labs",
    icon: Brain,
    status: "planned",
  },
  {
    href: "/shell",
    label: "Linux Shell",
    shortDescription: "Safe virtual filesystem terminal simulator with pipes, redirection, and missions.",
    milestone: "M9",
    issueNumber: 37,
    group: "labs",
    icon: Terminal,
    status: "planned",
  },
  {
    href: "/pen-and-paper",
    label: "Pen & Paper",
    shortDescription: "Step-by-step worked examples, trace tables, and reveal-next-step practice.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: NotebookPen,
    status: "planned",
  },
  {
    href: "/practice",
    label: "Practice",
    shortDescription: "Multiple-choice, tracing, complexity, exam, and interview quizzes with explanations.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: ClipboardList,
    status: "planned",
  },
  {
    href: "/flashcards",
    label: "Flashcards",
    shortDescription: "Active-recall revision cards with missed-card review.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: Layers,
    status: "planned",
  },
  {
    href: "/glossary",
    label: "Glossary",
    shortDescription: "Formal Computer Science definitions paired with beginner-friendly explanations.",
    milestone: "M10",
    issueNumber: 38,
    group: "preparation",
    icon: BookA,
    status: "planned",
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
