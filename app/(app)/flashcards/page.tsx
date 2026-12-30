import { FlashcardsWorkspace } from "@/components/labs/prep/flashcards-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/flashcards");

export default function FlashcardsPage() {
  return <FlashcardsWorkspace />;
}
