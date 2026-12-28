import Link from "next/link";
import { ArrowRight, GitBranch, NotebookPen, ClipboardList } from "lucide-react";
import {
  GITHUB_CONTRIBUTING_URL,
  GITHUB_ISSUES_URL,
  GITHUB_REPO_URL,
} from "@/lib/navigation";

export function PrepAndOssSection() {
  return (
    <>
      <section id="prep" className="border-b border-border bg-background py-16 sm:py-20">
        <div className="grid w-full gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-10 xl:px-12">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-accent-subtle text-accent-text">
              <NotebookPen className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Pen &amp; Paper Worked Examples
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              University exams are still solved by hand. Planned for Milestone
              M10, every major algorithm pairs live execution with reveal-next-step
              trace tables, hide-and-practice drills, boxed answers, drawing
              guides, and common mistake callouts.
            </p>
            <Link
              href="/pen-and-paper"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-text hover:underline"
            >
              <span>Explore Pen &amp; Paper roadmap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-primary-subtle text-primary-text">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Exam &amp; Interview Preparation
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Build active recall with quizzes that explain both correct and
              incorrect answers, flashcards with missed-card review, a complete
              algorithm revision matrix, readable Python templates, and a
              paired formal/beginner glossary.
            </p>
            <Link
              href="/practice"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-text hover:underline"
            >
              <span>Explore Prep roadmap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="open-source" className="border-b border-border bg-surface py-16 sm:py-20">
        <div className="w-full space-y-5 px-4 text-center sm:px-6 lg:px-10 xl:px-12">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface-muted text-foreground">
            <GitBranch className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Built openly, issue by issue
          </h2>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            educator is licensed under Apache License 2.0 and developed through
            public milestones, linked issues, automated testing, and strict
            educational verification. Contributions are welcome.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              Repository
            </a>
            <a
              href={GITHUB_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted"
            >
              Browse Issues
            </a>
            <a
              href={GITHUB_CONTRIBUTING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted"
            >
              Contributing Guide
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
