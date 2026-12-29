import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return { title: "Categoría no encontrada" };

  return {
    title: `${cluster.name} — Comparativas y Guías`,
    description: cluster.description,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/` },
  };
}

export default async function ClusterPage({
  params,
  searchParams,
}: {
  params: Promise<{ cluster: string }>;
  searchParams: Promise<{ pagina?: string }>;
}) {
  const { cluster: clusterId } = await params;
  const sp = await searchParams;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  const page = Math.max(1, Number.parseInt(sp.pagina || "1", 10) || 1);

  return (
    <ClusterHubView
      title={cluster.name}
      badge={`${cluster.icon} Hub Temático`}
      description={cluster.hubIntro}
      articles={articles}
      currentPage={page}
      basePath={`/categoria/${cluster.id}`}
    />
  );
}
