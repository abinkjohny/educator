import { notFound } from "next/navigation";
import { DsaLabWorkspace } from "@/components/labs/dsa/dsa-lab-workspace";
import {
  DSA_ALGORITHM_SLUGS,
  getDsaAlgorithmBySlug,
} from "@/lib/algorithms/dsa";

export function generateStaticParams() {
  return DSA_ALGORITHM_SLUGS.map((algorithm) => ({ algorithm }));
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
