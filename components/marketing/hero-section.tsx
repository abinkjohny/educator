import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GITHUB_REPO_URL } from "@/lib/navigation";
import { InteractivePreview } from "@/components/marketing/interactive-preview";

export function HeroSection() {
  return (
    <section className="relative border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <Badge variant="primary">Open Source · Apache-2.0 · Guest-First</Badge>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Computer Science from first intuition to exam mastery.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              educator pairs plain-English analogies and live algorithm execution
              with formal definitions, complexity proofs, pen-and-paper traces,
              and interview practice — with no sign-in required.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <span>Start Exploring</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-border-strong bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>View on GitHub</span>
              </a>
            </div>
            <p className="text-xs text-muted">
              Active build: M0 Governance &amp; M1 Design System complete · M2
              Homepage &amp; Application Shell
            </p>
          </div>

          <div className="lg:col-span-6">
            <InteractivePreview />
          </div>
        </div>
      </div>
    </section>
  );
}
