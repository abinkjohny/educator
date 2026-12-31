import { TspWorkspace } from "@/components/labs/smps/optimization/tsp-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/smps/optimization");

export default function SmpsOptimizationPage() {
  return <TspWorkspace key="nearest-neighbor" slug="nearest-neighbor" />;
}
