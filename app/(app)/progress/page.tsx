import { TrackPlaceholder } from "@/components/shell/track-placeholder";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/progress");

export default function ProgressPage() {
  return (
    <TrackPlaceholder
      title="Learning Progress"
      issueNumber={39}
      summary="This page isn't ready yet. It will show your completed labs, quiz results, and flashcards."
      plannedTopics={[
        "Completed labs and your streak",
        "Quiz scores and topics to review",
        "Flashcards you know, and those to repeat",
        "Export or delete your data",
      ]}
      everydayNote="Your progress stays private in your browser. You don't need an account."
      examNote="See at a glance which topics to revise before an exam or interview."
    />
  );
}
