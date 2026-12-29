import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Fiestas y Piñatas`,
  description: `Explora el catálogo completo de rankings de productos Amazon, comparativas de piñatas, kits temáticos, manualidades y juegos infantiles en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function GuidesIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.pagina || "1", 10) || 1);
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas"
      badge="Archivo Editorial Activo"
      description="Rankings comerciales, reseñas de productos reales en Amazon España y USA/Latam, manualidades paso a paso, fórmulas de cantidades y tendencias en español."
      articles={articles}
      currentPage={page}
      basePath="/guias"
    />
  );
}
