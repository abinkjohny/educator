import { notFound } from "next/navigation";
import { DsaLabWorkspace } from "@/components/labs/dsa/dsa-lab-workspace";
import {
  DSA_ALGORITHM_SLUGS,
  getDsaAlgorithmBySlug,
} from "@/lib/algorithms/dsa";
import { pageMetadata } from "@/lib/page-metadata";

export function generateStaticParams() {
  return DSA_ALGORITHM_SLUGS.map((algorithm) => ({ algorithm }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/[algorithm]">) {
  const { algorithm } = await params;
  return pageMetadata(`/dsa/${algorithm}`);
}

export default async function DsaAlgorithmPage({
  params,
}: {
  params: Promise<{ algorithm: string }>;
}) {
  const { algorithm } = await params;
  const entry = getDsaAlgorithmBySlug(algorithm);

  if (!entry) {
    notFound();
  }

  return <DsaLabWorkspace key={entry.slug} slug={entry.slug} />;
}
