import { notFound } from "next/navigation";
import { TspWorkspace } from "@/components/labs/smps/optimization/tsp-workspace";
import {
  TSP_SOLVER_SLUGS,
  getTspSolverBySlug,
} from "@/lib/algorithms/smps/optimization/tsp";

export function generateStaticParams() {
  return TSP_SOLVER_SLUGS.map((algorithm) => ({ algorithm }));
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
