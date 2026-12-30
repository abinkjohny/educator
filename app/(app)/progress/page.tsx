import { TrackPlaceholder } from "@/components/shell/track-placeholder";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/progress");

export default function ProgressPage() {
  return (
    <TrackPlaceholder
      title="Learning Progress"
      milestone="M11"
      issueNumber={39}
      summary="Guest-first local persistence (versioned IndexedDB storage abstraction) tracking completed modules, quiz results, and flashcard state."
      plannedTopics={[
        "Completed modules & streak overview",
        "Quiz scores & topic review",
        "Flashcard mastery state",
        "Local export & reset controls",
        "Deferred optional WorkOS AuthKit boundary",
      ]}
      everydayNote="Keep your learning progress saved privately in your browser — no account required."
      examNote="Clean versioned storage abstraction keeps guest access mandatory even if optional cloud sync is approved later."
    />
  );
}
