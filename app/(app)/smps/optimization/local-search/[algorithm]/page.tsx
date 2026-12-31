import { notFound } from "next/navigation";
import { LocalSearchWorkspace } from "@/components/labs/smps/optimization/local-search-workspace";
import {
  LOCAL_SEARCH_SLUGS,
  getLocalSearchBySlug,
} from "@/lib/algorithms/smps/optimization/local-search";
import { pageMetadata } from "@/lib/page-metadata";

export function generateStaticParams() {
  return LOCAL_SEARCH_SLUGS.map((algorithm) => ({ algorithm }));
}

export async function generateMetadata({ params }: PageProps<"/smps/optimization/local-search/[algorithm]">) {
  const { algorithm } = await params;
  return pageMetadata(`/smps/optimization/local-search/${algorithm}`);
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
