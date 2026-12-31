import { BookOpen, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ModeComparisonSection() {
  return (
    <section id="modes" className="border-b border-border bg-background py-16 sm:py-20">
      <div className="w-full space-y-10 px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-text">
            Dual-Level Learning
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Switch between Everyday intuition and Exam rigor anytime
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Designed so a first-time learner and a Computer Science graduate
            reviewing for interviews can study the exact same execution side by
            side.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-accent-subtle text-accent-text">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </div>
              <CardTitle level={3} className="pt-2">Everyday Mode</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-foreground-secondary">
              <p>
                Plain English explanations, familiar real-world analogies, and
                calm step-by-step narration with zero assumed jargon.
              </p>
              <div className="rounded-lg border border-border bg-surface-muted p-3 text-xs leading-relaxed">
                &ldquo;A* works like checking both the miles you have already
                driven and a sensible estimate of the miles still left before
                picking which road to follow next.&rdquo;
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-primary-subtle text-primary-text">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </div>
              <CardTitle level={3} className="pt-2">Exam / Interview Mode</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-foreground-secondary">
              <p>
                Formal definitions, loop invariants, pseudocode, recurrence
                relations, complexity bounds, completeness/optimality
                assumptions, and common traps.
              </p>
              <div className="rounded-lg border border-border bg-surface-muted p-3 font-mono text-xs leading-relaxed">
                f(n) = g(n) + h(n). Optimal under tree search when h(n) is
                admissible, and under graph search when h(n) is consistent.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
