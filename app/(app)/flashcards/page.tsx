import { TrackPlaceholder } from "@/components/shell/track-placeholder";

export default function FlashcardsPage() {
  return (
    <TrackPlaceholder
      title="Active-Recall Flashcards"
      milestone="M10"
      issueNumber={38}
      summary="Focused revision cards supporting reveal, mark known, review again, and missed-card study sessions."
      plannedTopics={[
        "Reveal answer control",
        "Mark known / review again",
        "Missed-card revision queue",
        "Keyboard shortcuts",
      ]}
      everydayNote="Quickly revisit tricky concepts with bite-sized intuitive prompts."
      examNote="Drill definitions, invariants, heuristics, and asymptotic bounds right before exams or interviews."
    />
  );
}
