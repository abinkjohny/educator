import { notFound } from "next/navigation";
import { CspWorkspace } from "@/components/labs/smps/advanced/csp-workspace";
import { CSP_SLUGS, getCspBySlug } from "@/lib/algorithms/smps/advanced/csp";

export function generateStaticParams() {
  return CSP_SLUGS.map((algorithm) => ({ algorithm }));
}

export default async function SmpsCspAlgorithmPage({
  params,
}: {
  params: Promise<{ algorithm: string }>;
}) {
  const { algorithm } = await params;
  const entry = getCspBySlug(algorithm);
  if (!entry) notFound();
  return <CspWorkspace key={entry.metadata.slug} slug={entry.metadata.slug} />;
}
