import { EducatorMark } from "@/components/brand/educator-mark";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PrimitivesShowcase } from "@/components/ui/primitives-showcase";

const VIZ_STATES = [
  { key: "default", label: "Unvisited", cue: "Solid thin border", className: "border border-[var(--ed-viz-default-border)] bg-[var(--ed-viz-default-bg)] text-[var(--ed-viz-default-fg)]" },
  { key: "current", label: "Current", cue: "CUR · Bold outline", className: "border-2 border-[var(--ed-viz-current-border)] bg-[var(--ed-viz-current-bg)] text-[var(--ed-viz-current-fg)]" },
  { key: "frontier", label: "Frontier / OPEN", cue: "OPEN · Dashed border", className: "ed-viz-pattern-frontier border-2 border-[var(--ed-viz-frontier-border)] bg-[var(--ed-viz-frontier-bg)] text-[var(--ed-viz-frontier-fg)]" },
  { key: "visited", label: "Visited / CLOSED", cue: "CLOSED · Dotted fill", className: "ed-viz-pattern-visited border border-[var(--ed-viz-visited-border)] bg-[var(--ed-viz-visited-bg)] text-[var(--ed-viz-visited-fg)]" },
  { key: "path", label: "Final Path", cue: "PATH · Bold border", className: "border-2 border-[var(--ed-viz-path-border)] bg-[var(--ed-viz-path-bg)] text-[var(--ed-viz-path-fg)]" },
  { key: "start", label: "Start", cue: "S · Badge marker", className: "border-2 border-[var(--ed-viz-start-border)] bg-[var(--ed-viz-start-bg)] text-[var(--ed-viz-start-fg)]" },
  { key: "goal", label: "Goal", cue: "G · Badge marker", className: "border-2 border-[var(--ed-viz-goal-border)] bg-[var(--ed-viz-goal-bg)] text-[var(--ed-viz-goal-fg)]" },
  { key: "wall", label: "Wall", cue: "WALL · Diagonal hatch", className: "ed-viz-pattern-wall border border-[var(--ed-viz-wall-border)] bg-[var(--ed-viz-wall-bg)] text-[var(--ed-viz-wall-fg)]" },
  { key: "conflict", label: "Conflict", cue: "! · Cross-hatch", className: "ed-viz-pattern-conflict border-2 border-[var(--ed-viz-conflict-border)] bg-[var(--ed-viz-conflict-bg)] text-[var(--ed-viz-conflict-fg)]" },
  { key: "success", label: "Success", cue: "✓ · Solid border", className: "border-2 border-[var(--ed-viz-success-border)] bg-[var(--ed-viz-success-bg)] text-[var(--ed-viz-success-fg)]" },
  { key: "failure", label: "Failure", cue: "✕ · Dotted border", className: "border-2 border-dotted border-[var(--ed-viz-failure-border)] bg-[var(--ed-viz-failure-bg)] text-[var(--ed-viz-failure-fg)]" },
] as const;

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <EducatorMark size={32} />
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-text">
            Milestone M1 · Foundation Verification
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Design System &amp; Theme Architecture
          </h1>
          <p className="max-w-2xl text-base text-muted">
            Temporary verification view for Light, Dark, and System appearance
            modes, semantic tokens, visualization states, and core UI
            primitives. The public homepage and application shell are tracked in
            Milestone M2.
          </p>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Algorithm Visualization States</CardTitle>
            <CardDescription>
              Globally consistent semantic states paired with non-colour cues
              (labels, borders, and patterns).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {VIZ_STATES.map((state) => (
                <div
                  key={state.key}
                  className={`rounded-lg p-3 ${state.className}`}
                >
                  <div className="text-sm font-semibold">{state.label}</div>
                  <div className="text-xs opacity-90">{state.cue}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Foundational UI Primitives</CardTitle>
            <CardDescription>
              Every primitive consumes centralised semantic tokens with keyboard
              and screen-reader support.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PrimitivesShowcase />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
