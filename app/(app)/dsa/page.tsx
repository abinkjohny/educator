import { DsaLabWorkspace } from "@/components/labs/dsa/dsa-lab-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/dsa");

export default function DsaPage() {
  return <DsaLabWorkspace key="bubble-sort" slug="bubble-sort" />;
}
