import { notFound } from "next/navigation";
import { TspWorkspace } from "@/components/labs/smps/optimization/tsp-workspace";
import {
  TSP_SOLVER_SLUGS,
  getTspSolverBySlug,
} from "@/lib/algorithms/smps/optimization/tsp";
import { pageMetadata } from "@/lib/page-metadata";

export function generateStaticParams() {
  return TSP_SOLVER_SLUGS.map((algorithm) => ({ algorithm }));
}

export async function generateMetadata({ params }: PageProps<"/smps/optimization/tsp/[algorithm]">) {
  const { algorithm } = await params;
  return pageMetadata(`/smps/optimization/tsp/${algorithm}`);
}

export default async function SmpsTspAlgorithmPage({
  params,
}: {
  params: Promise<{ algorithm: string }>;
}) {
  const { algorithm } = await params;
  const entry = getTspSolverBySlug(algorithm);

  if (!entry) {
    notFound();
  }

  return <TspWorkspace key={entry.metadata.slug} slug={entry.metadata.slug} />;
}
