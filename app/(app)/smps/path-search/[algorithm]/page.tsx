import { notFound } from "next/navigation";
import { PathSearchWorkspace } from "@/components/labs/smps/path-search/path-search-workspace";
import {
  PATH_SEARCH_SLUGS,
  getPathSearchBySlug,
} from "@/lib/algorithms/smps/path-search";
import { pageMetadata } from "@/lib/page-metadata";

export function generateStaticParams() {
  return PATH_SEARCH_SLUGS.map((algorithm) => ({ algorithm }));
}

export async function generateMetadata({ params }: PageProps<"/smps/path-search/[algorithm]">) {
  const { algorithm } = await params;
  return pageMetadata(`/smps/path-search/${algorithm}`);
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
