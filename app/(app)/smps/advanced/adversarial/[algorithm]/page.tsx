import { notFound } from "next/navigation";
import { AdversarialWorkspace } from "@/components/labs/smps/advanced/adversarial-workspace";
import {
  ADVERSARIAL_SLUGS,
  getAdversarialBySlug,
} from "@/lib/algorithms/smps/advanced/adversarial";
import { pageMetadata } from "@/lib/page-metadata";

export function generateStaticParams() {
  return ADVERSARIAL_SLUGS.map((algorithm) => ({ algorithm }));
}

export async function generateMetadata({ params }: PageProps<"/smps/advanced/adversarial/[algorithm]">) {
  const { algorithm } = await params;
  return pageMetadata(`/smps/advanced/adversarial/${algorithm}`);
}

export default async function SmpsAdversarialAlgorithmPage({
  params,
}: {
  params: Promise<{ algorithm: string }>;
}) {
  const { algorithm } = await params;
  const entry = getAdversarialBySlug(algorithm);
  if (!entry) notFound();
  return <AdversarialWorkspace key={entry.metadata.slug} slug={entry.metadata.slug} />;
}
