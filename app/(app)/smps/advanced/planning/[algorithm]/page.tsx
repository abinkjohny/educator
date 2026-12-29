import { notFound } from "next/navigation";
import { PlanningWorkspace } from "@/components/labs/smps/advanced/planning-workspace";
import { PLANNING_SLUGS } from "@/lib/algorithms/smps/advanced/planning";

export function generateStaticParams() {
  return PLANNING_SLUGS.map((algorithm) => ({ algorithm }));
}

export default async function SmpsPlanningAlgorithmPage({
  params,
}: {
  params: Promise<{ algorithm: string }>;
}) {
  const { algorithm } = await params;
  if (!PLANNING_SLUGS.includes(algorithm as (typeof PLANNING_SLUGS)[number])) {
    notFound();
  }
  return <PlanningWorkspace key={algorithm} slug={algorithm as (typeof PLANNING_SLUGS)[number]} />;
}
