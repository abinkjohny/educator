import { PracticeWorkspace } from "@/components/labs/prep/practice-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/practice");

export default function PracticePage() {
  return <PracticeWorkspace />;
}
