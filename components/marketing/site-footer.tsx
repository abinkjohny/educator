import Link from "next/link";
import { EducatorMark } from "@/components/brand/educator-mark";
import {
  DOCS_SOURCE_URL,
  GITHUB_CONTRIBUTING_URL,
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_REPO_URL,
} from "@/lib/navigation";

export function SiteFooter() {
  return (
    <footer className="bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <EducatorMark size={26} />
          <p className="text-xs text-muted">
            Copyright 2026 BrightMinds Academy · Licensed under Apache License
            2.0.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-foreground-secondary"
        >
          <Link href="/dashboard" className="hover:text-foreground">
            Learning Lab
          </Link>
          <Link href="/settings" className="hover:text-foreground">
            Settings
          </Link>
          <a
            href={DOCS_SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            Documentation
          </a>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            GitHub
          </a>
          <a
            href={GITHUB_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            Issues
          </a>
          <a
            href={GITHUB_CONTRIBUTING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            Contributing
          </a>
          <a
            href={GITHUB_LICENSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            License
          </a>
        </nav>
      </div>
    </footer>
  );
}
