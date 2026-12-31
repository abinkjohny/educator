"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { GLOSSARY_TERMS } from "@/lib/prep";

export function GlossaryWorkspace() {
  const { mode } = useLearningMode();
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("all");
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (track !== "all" && item.track !== track) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.everyday.toLowerCase().includes(q) ||
        item.formal.toLowerCase().includes(q)
      );
    });
  }, [query, track]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Computer Science Glossary"
        summary="Every key term pairs a plain-English Everyday intuition with a crisp formal definition ready for exams and interviews."
      />

      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 p-4">
          <label className="min-w-[220px] flex-1 space-y-1 text-xs font-medium text-foreground">
            Search terms
            <Input
              ref={searchRef}
              aria-label="Search glossary terms"
              placeholder="e.g. heuristic, pruning, stable, pipe..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="w-44 space-y-1 text-xs font-medium text-foreground">
            Track
            <Select
              aria-label="Glossary track filter"
              value={track}
              onChange={(e) => setTrack(e.target.value)}
            >
              <option value="all">All tracks ({GLOSSARY_TERMS.length})</option>
              <option value="dsa">DSA</option>
              <option value="daa">DAA</option>
              <option value="smps">AI: SMPS</option>
              <option value="shell">Linux Shell</option>
            </Select>
          </label>
          <span className="pb-2 text-xs text-muted">
            Showing {filtered.length} term{filtered.length === 1 ? "" : "s"}
          </span>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          onClear={() => {
            setQuery("");
            setTrack("all");
            searchRef.current?.focus();
          }}
        >
          No glossary entries match these filters.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} className="flex flex-col">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{item.term}</CardTitle>
                  <Badge variant="neutral">{item.track.toUpperCase()}</Badge>
                </div>
                <CardDescription>
                  <span className="font-semibold text-foreground">
                    {mode === "everyday" ? "Everyday: " : "Formal: "}
                  </span>
                  {mode === "everyday" ? item.everyday : item.formal}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto space-y-2 pt-2 text-xs text-foreground-secondary">
                <div className="rounded-lg border border-border bg-surface-muted p-2.5">
                  <span className="font-semibold text-foreground">
                    {mode === "everyday" ? "Formal: " : "Everyday: "}
                  </span>
                  {mode === "everyday" ? item.formal : item.everyday}
                </div>
                <Link
                  href={item.labHref}
                  className="inline-block font-semibold text-primary-text hover:underline"
                >
                  Open related lab →
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
