import { TrackPlaceholder } from "@/components/shell/track-placeholder";

export default function PenAndPaperPage() {
  return (
    <TrackPlaceholder
      title="Pen & Paper Worked Examples"
      milestone="M10"
      issueNumber={38}
      summary="Exam-ready hand-solved walkthroughs aligned directly with the genuine M3 algorithm execution traces."
      plannedTopics={[
        "What is it? & everyday analogy",
        "Problem statement & setup diagram",
        "Trace tables generated from real execution",
        "Reveal-next-step & hide-and-practice",
        "Boxed final answers & drawing guides",
        "Common mistakes & practice questions",
      ]}
      everydayNote="Walk slowly through a single worked example like a clean notebook page."
      examNote="Practice producing exact hand-solved tables and final answers without relying on live code."
    />
  );
}
