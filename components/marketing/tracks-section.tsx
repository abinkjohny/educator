import Link from "next/link";
import { ArrowRight, Brain, Code2, Terminal, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TRACKS = [
  {
    href: "/dsa",
    title: "Data Structures & Algorithms",
    milestone: "M4",
    status: "ready",
    icon: Code2,
    summary:
      "Bubble Sort, Insertion Sort, Merge Sort, Quick Sort, and Binary Search with synchronized traces, pseudocode, edge cases, and Python templates.",
  },
  {
    href: "/daa",
    title: "Design & Analysis of Algorithms",
    milestone: "M5",
    status: "ready",
    icon: TrendingUp,
    summary:
      "Asymptotic bounds (Big O, Omega, Theta), human-scale growth comparisons, Greedy, Dynamic Programming, Backtracking, and an interactive Master Theorem solver.",
  },
  {
    href: "/smps",
    title: "AI: SMPS Laboratories",
    milestone: "M6–M8",
    status: "ready",
    icon: Brain,
    summary:
      "Nine path-search algorithms, TSP Arena, local/stochastic search, Minimax & Alpha-Beta pruning, AO*, Blocks World planning, and CSP Map Coloring.",
  },
  {
    href: "/shell",
    title: "Safe Virtual Linux Terminal",
    milestone: "M9",
    status: "ready",
    icon: Terminal,
    summary:
      "Sandboxed browser-only filesystem simulator supporting pipes, redirection, click-to-build command composer, tree view, and guided missions.",
  },
] as const;

export function TracksSection() {
  return (
    <section id="tracks" className="border-b border-border bg-surface py-16 sm:py-20">
      <div className="w-full space-y-10 px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-text">
            Learning Tracks
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Four integrated tracks, one consistent learning model
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Every visualization state, trace table, and step control shares a
            single tested execution engine so concepts build naturally across
            subjects.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {TRACKS.map(({ href, title, milestone, status, icon: Icon, summary }) => (
            <Card key={href} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-muted text-primary-text">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <Badge variant={status === "ready" ? "success" : "neutral"}>
                    {status === "ready" ? "Ready" : `Planned · ${milestone}`}
                  </Badge>
                </div>
                <CardTitle level={3} className="pt-2">{title}</CardTitle>
                <CardDescription>{summary}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto pt-3">
                <Link
                  href={href}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-text hover:underline"
                >
                  <span>{status === "ready" ? "Open lab" : "View track roadmap"}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
