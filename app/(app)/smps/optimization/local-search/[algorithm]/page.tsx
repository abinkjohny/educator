import { notFound } from "next/navigation";
import { LocalSearchWorkspace } from "@/components/labs/smps/optimization/local-search-workspace";
import {
  LOCAL_SEARCH_SLUGS,
  getLocalSearchBySlug,
} from "@/lib/algorithms/smps/optimization/local-search";

export function generateStaticParams() {
  return LOCAL_SEARCH_SLUGS.map((algorithm) => ({ algorithm }));
}

export default async function SmpsLocalSearchAlgorithmPage({
  params,
}: {
  params: Promise<{ algorithm: string }>;
}) {
  const { algorithm } = await params;
  const entry = getLocalSearchBySlug(algorithm);

  if (!entry) {
    notFound();
  }

  return (
    <LocalSearchWorkspace
      key={entry.metadata.slug}
      slug={entry.metadata.slug}
    />
  );
}
