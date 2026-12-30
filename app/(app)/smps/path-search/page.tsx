import { PathSearchWorkspace } from "@/components/labs/smps/path-search/path-search-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/smps/path-search");

export default function SmpsPathSearchPage() {
  return <PathSearchWorkspace key="bfs" slug="bfs" />;
}
