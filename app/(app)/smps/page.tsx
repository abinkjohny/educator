import { PathSearchWorkspace } from "@/components/labs/smps/path-search/path-search-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/smps");

export default function SmpsPage() {
  return <PathSearchWorkspace key="bfs" slug="bfs" />;
}
