import { notFound } from "next/navigation";
import { DaaLabWorkspace } from "@/components/labs/daa/daa-lab-workspace";
import { DAA_TOPIC_SLUGS, getDaaTopicBySlug } from "@/lib/algorithms/daa";

export function generateStaticParams() {
  return DAA_TOPIC_SLUGS.map((topic) => ({ topic }));
}

export default async function DaaTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const entry = getDaaTopicBySlug(topic);

  if (!entry) {
    notFound();
  }

  return <DaaLabWorkspace key={entry.slug} slug={entry.slug} />;
}
