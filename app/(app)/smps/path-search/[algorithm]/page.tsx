import { notFound } from "next/navigation";
import { PathSearchWorkspace } from "@/components/labs/smps/path-search/path-search-workspace";
import {
  PATH_SEARCH_SLUGS,
  getPathSearchBySlug,
} from "@/lib/algorithms/smps/path-search";

export function generateStaticParams() {
  return PATH_SEARCH_SLUGS.map((algorithm) => ({ algorithm }));
}

export default async function SmpsPathSearchAlgorithmPage({
  params,
}: {
  params: Promise<{ algorithm: string }>;
}) {
  const { algorithm } = await params;
  const entry = getPathSearchBySlug(algorithm);

  if (!entry) {
    notFound();
  }

  return <PathSearchWorkspace key={entry.metadata.slug} slug={entry.metadata.slug} />;
}
