"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";

/**
 * Takes the place of a page that crashed. The sidebar and top bar keep working.
 * Next.js already logs the error to the console.
 */
export default function AppError({ retry }: { retry: () => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        titleRef={titleRef}
        title="Something went wrong"
        summary="This page stopped working, but the others still do. Try again starts it from the beginning."
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => retry()}>Try again</Button>
        <Link href="/dashboard" className="text-sm font-medium text-primary-text hover:underline">
          Go to the dashboard
        </Link>
      </div>
    </div>
  );
}
