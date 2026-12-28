import { TrackPlaceholder } from "@/components/shell/track-placeholder";

export default function GlossaryPage() {
  return (
    <TrackPlaceholder
      title="Computer Science Glossary"
      milestone="M10"
      issueNumber={38}
      summary="Searchable glossary pairing every formal Computer Science definition with a beginner-friendly explanation."
      plannedTopics={[
        "Paired Everyday & formal definitions",
        "DSA, DAA, AI: SMPS & shell terms",
        "Cross-links into relevant labs",
      ]}
      everydayNote="Decode unfamiliar words in simple English without losing track of the lesson."
      examNote="Keep crisp textbook definitions ready for short-answer questions and interviews."
    />
  );
}
