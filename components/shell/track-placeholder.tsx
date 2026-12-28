import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GITHUB_ISSUES_URL } from "@/lib/navigation";

export interface TrackPlaceholderProps {
  title: string;
  milestone: string;
  issueNumber: number;
  summary: string;
  plannedTopics: readonly string[];
  everydayNote: string;
  examNote: string;
}

export function TrackPlaceholder({
  title,
  milestone,
  issueNumber,
  summary,
  plannedTopics,
  everydayNote,
  examNote,
}: TrackPlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="info">Planned · Milestone {milestone}</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {summary}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Everyday Perspective</CardTitle>
            <CardDescription>Plain-English intuition planned for this track</CardDescription>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-foreground-secondary">
            {everydayNote}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Exam / Interview Perspective</CardTitle>
            <CardDescription>Technical rigor planned for this track</CardDescription>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-foreground-secondary">
            {examNote}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planned Scope</CardTitle>
          <CardDescription>
            Tracked openly on GitHub under issue #{issueNumber}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="grid gap-2 text-sm text-foreground-secondary sm:grid-cols-2">
            {plannedTopics.map((topic) => (
              <li
                key={topic}
                className="rounded-lg border border-border bg-surface-muted px-3 py-2"
              >
                {topic}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm font-medium">
            <a
              href={`${GITHUB_ISSUES_URL}/${issueNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary-text hover:underline"
            >
              <span>Track issue #{issueNumber} on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-foreground-secondary hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
