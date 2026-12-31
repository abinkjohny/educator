import { GlossaryWorkspace } from "@/components/labs/prep/glossary-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/glossary");

export default function GlossaryPage() {
  return <GlossaryWorkspace />;
}
