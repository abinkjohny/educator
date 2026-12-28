import { TrackPlaceholder } from "@/components/shell/track-placeholder";

export default function DsaPage() {
  return (
    <TrackPlaceholder
      title="DSA Learning Lab"
      milestone="M4"
      issueNumber={32}
      summary="Interactive sorting and searching algorithms powered by pure TypeScript execution traces built on the M3 learning engine."
      plannedTopics={[
        "Bubble Sort",
        "Insertion Sort",
        "Merge Sort",
        "Quick Sort",
        "Binary Search",
        "Edge-case inputs & Python templates",
      ]}
      everydayNote="Visualize how cards or sorted books get rearranged step by step with plain-English narration."
      examNote="Synchronized pseudocode, trace tables, best/average/worst time & space complexity, stability, and common exam mistakes."
    />
  );
}
