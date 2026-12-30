import { PenAndPaperWorkspace } from "@/components/labs/prep/pen-and-paper-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/pen-and-paper");

export default function PenAndPaperPage() {
  return <PenAndPaperWorkspace />;
}
