import { AdversarialWorkspace } from "@/components/labs/smps/advanced/adversarial-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/smps/advanced");

export default function SmpsAdvancedPage() {
  return <AdversarialWorkspace key="minimax" slug="minimax" />;
}
