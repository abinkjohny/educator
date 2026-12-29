"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { useLearningMode } from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import {
  FLASHCARDS,
  createInitialDeckState,
  filterFlashcards,
  getDeckStats,
  markFlashcard,
  resetFlashcardDeck,
  type FlashcardDeckState,
} from "@/lib/prep";
import { canUseShortcut } from "@/lib/keyboard";

export function FlashcardsWorkspace() {
  const { mode } = useLearningMode();
  const [deckState, setDeckState] = useState<FlashcardDeckState>(() =>
    createInitialDeckState(),
  );
  const [track, setTrack] = useState("all");
  const [missedOnly, setMissedOnly] = useState(false);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const visibleCards = useMemo(
    () => filterFlashcards(FLASHCARDS, deckState, { track, missedOnly }),
    [deckState, track, missedOnly],
  );
  const stats = useMemo(() => getDeckStats(FLASHCARDS, deckState), [deckState]);
  const safeIndex = visibleCards.length > 0 ? Math.min(index, visibleCards.length - 1) : 0;
  const activeCard = visibleCards[safeIndex] ?? null;

  const advance = (delta: number) => {
    if (visibleCards.length === 0) return;
    setIndex((prev) => (prev + delta + visibleCards.length) % visibleCards.length);
    setRevealed(false);
  };

  const handleMark = (mark: "known" | "review_again") => {
    if (!activeCard) return;
    setDeckState((prev) => markFlashcard(prev, activeCard.id, mark));
    setRevealed(false);
    if (!missedOnly && visibleCards.length > 1) {
      setIndex((prev) => (prev + 1) % visibleCards.length);
    }
  };

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!canUseShortcut(event)) {
      return;
    }
    if (event.key === " ") {
      event.preventDefault();
      setRevealed((r) => !r);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      advance(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      advance(-1);
    }
  });

  // Listen on the document so the shortcuts work as soon as the page opens.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Active-Recall Flashcards
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            Flip cards to test memory before exams or interviews. Press <kbd className="rounded border border-border px-1 font-mono text-xs">Space</kbd> to reveal and arrow keys to step.
          </p>
        </div>
        <LearningModeSwitcher />
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-end justify-between gap-4 p-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="w-40 space-y-1 text-xs font-medium text-foreground">
              Track
              <Select
                aria-label="Flashcard track filter"
                value={track}
                onChange={(e) => {
                  setTrack(e.target.value);
                  setIndex(0);
                  setRevealed(false);
                }}
              >
                <option value="all">All tracks</option>
                <option value="dsa">DSA</option>
                <option value="daa">DAA</option>
                <option value="smps">AI: SMPS</option>
                <option value="shell">Linux Shell</option>
              </Select>
            </label>
            <Button
              size="sm"
              variant={missedOnly ? "primary" : "outline"}
              aria-pressed={missedOnly}
              onClick={() => {
                setMissedOnly((m) => !m);
                setIndex(0);
                setRevealed(false);
              }}
            >
              Missed / Review Again ({stats.reviewAgain})
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Badge variant="success">Known: {stats.known}</Badge>
            <Badge variant="warning">Review: {stats.reviewAgain}</Badge>
            <Badge variant="neutral">Unseen: {stats.unseen}</Badge>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setDeckState(resetFlashcardDeck());
                setIndex(0);
                setRevealed(false);
              }}
            >
              Reset deck
            </Button>
          </div>
        </CardContent>
      </Card>

      <Progress
        value={stats.known}
        max={stats.total}
        label={`Mastered ${stats.known} of ${stats.total} cards`}
      />

      {activeCard ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="primary">{activeCard.track.toUpperCase()}</Badge>
                <span className="text-xs text-muted">
                  Card {safeIndex + 1} / {visibleCards.length}
                </span>
              </div>
              {deckState.marks[activeCard.id] ? (
                <Badge
                  variant={
                    deckState.marks[activeCard.id] === "known" ? "success" : "warning"
                  }
                >
                  {deckState.marks[activeCard.id] === "known"
                    ? "Known"
                    : "Review Again"}
                </Badge>
              ) : null}
            </div>
            <CardTitle className="pt-2 text-xl">{activeCard.front}</CardTitle>
            <CardDescription>
              Try answering aloud before clicking Reveal Answer.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {revealed ? (
              <div className="space-y-2 rounded-xl border border-primary bg-primary-subtle p-4 text-sm text-foreground">
                <Badge variant={mode === "everyday" ? "primary" : "accent"}>
                  {mode === "everyday" ? "Everyday" : "Exam / Interview"}
                </Badge>
                <p className="leading-relaxed">
                  {mode === "everyday"
                    ? activeCard.everydayAnswer
                    : activeCard.examAnswer}
                </p>
                <Link
                  href={activeCard.labHref}
                  className="inline-block text-xs font-semibold text-primary-text hover:underline"
                >
                  Revisit interactive lab →
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-6 text-center text-sm text-muted">
                Answer hidden — click <strong>Reveal answer</strong> or press Space.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => advance(-1)}>
                  Previous
                </Button>
                <Button size="sm" variant="outline" onClick={() => advance(1)}>
                  Next
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setRevealed((r) => !r)}
                >
                  {revealed ? "Hide answer" : "Reveal answer"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleMark("review_again")}
                >
                  Review again
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleMark("known")}
                >
                  Mark known
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted">
            No cards match the current filter. Toggle off <strong>Missed / Review Again</strong> or choose another track.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
