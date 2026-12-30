import { DaaLabWorkspace } from "@/components/labs/daa/daa-lab-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/daa");

export default function DaaPage() {
  return <DaaLabWorkspace key="complexity" slug="complexity" />;
}
