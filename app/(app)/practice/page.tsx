import { TrackPlaceholder } from "@/components/shell/track-placeholder";

export default function PracticePage() {
  return (
    <TrackPlaceholder
      title="Practice Quizzes & Revision Matrix"
      milestone="M10"
      issueNumber={38}
      summary="Multiple-choice, conceptual, tracing, complexity, exam, and interview questions alongside the algorithm revision matrix and Python templates."
      plannedTopics={[
        "MCQ & conceptual questions",
        "Algorithm tracing drills",
        "Complexity analysis questions",
        "Explanations for correct & incorrect answers",
        "Algorithm revision matrix",
        "Read-only Python code templates",
      ]}
      everydayNote="Check understanding gently with plain-English feedback explaining every option."
      examNote="Compare time/space complexity, completeness, optimality, data structures, and pitfalls across algorithms."
    />
  );
}
