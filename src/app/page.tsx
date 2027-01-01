import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelPinataScrollFilm from "@/components/home/RavelPinataScrollFilm";
import RavelPinataShowcaseSection from "@/components/home/RavelPinataShowcaseSection";
import PartyPinataCalculator from "@/components/PartyPinataCalculator";
import AmazonHomeShowcase from "@/components/AmazonHomeShowcase";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Piñatas, Fiestas Infantiles, Calculadora de Dulces y Kits Amazon`,
  description:
    "Plataforma en español especializada en fiestas infantiles, piñatas y celebraciones temáticas. Calcula dulces, mini juguetes, recuerdos y presupuesto, y compara Blue Panda, Relaxdays, Amscan, Meri Meri, JOYIN y Play-Doh en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Piñatas, Calculadora de Fiestas y Comparativas Amazon`,
    description:
      "Calcula cantidades exactas de dulces, juguetes y materiales para cumpleaños infantiles y descubre comparativas reales en Amazon España y USA/Latam.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuántos kilos de dulces y juguetes caben en una piñata infantil estándar?",
    a: "Una piñata estándar de 45–55 cm soporta con seguridad entre 1,8 y 2,5 kg de relleno mixto (aproximadamente 1,2 kg de golosinas envueltas y 70–90 mini juguetes ligeros). Si superas ese peso, el cartón o la cuerda pueden rasgarse antes de empezar.",
  },
  {
    q: "¿Cuándo conviene elegir una piñata de cintas (pull-string) en lugar de una de golpear?",
    a: "Para niños de 1 a 5 años, fiestas en salones interiores o colegios donde no es seguro usar un palo. En el sistema pull-string cada niño tira de una cinta hasta abrir la trampilla inferior, sin golpes y conservando la piñata como recuerdo.",
  },
  {
    q: "¿Cómo armar un relleno de piñata sin azúcar ni riesgos para alergias?",
    a: "Sustituye los caramelos por packs seguros y muy valorados como Play-Doh Party Bag (mini botes), tatuajes temporales luminosos, pegatinas, sellos entintados, mini libretas, pulseras slap o bolsitas de snacks libres de gluten y frutos secos.",
  },
  {
    q: "¿Cuántos globos y qué tamaños necesito para hacer un arco orgánico en casa?",
    a: "Para un arco fotográfico de 3 metros calcula alrededor de 100 a 110 globos repartidos en 35% de 5 pulgadas (relleno), 38% de 10 pulgadas, 22% de 12 pulgadas y 5% gigantes de 18 pulgadas, inflados en 35 minutos con un inflador eléctrico de doble boquilla como Idaodan 600W.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Piñata & Party Film (700svh) + Fixed Rail */}
      <RavelPinataScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Piñata Ribbon */}
      <RavelPinataShowcaseSection />

      {/* 3. Interactive Party, Candy, Toy & Budget Calculator */}
      <PartyPinataCalculator publishedSlugs={publishedSlugs} />

      {/* 3.5 Live Amazon Creators API Showcase (Top 4 Star Party & Piñata Products) */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Productos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  detalladas de piñatas, rellenos, bolsas, kits temáticos, vajillas ecológicas,
                  infladores de globos y máquinas de fiesta en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-4 text-xs font-black text-[#0a2a9c] group-hover:text-[#c8101a]">
                      Leer análisis →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Celebration Silos / Categories */}
      <section
        id="categorias"
        className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24"
      >
        <div className="wrap">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura de Silos · 8 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Organiza cada detalle.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cada categoría agrupa rankings pilares, reseñas de productos reales en Amazon,
              guías de marca, comparativas cara a cara y tutoriales de manualidades, juegos por
              edades y tendencias de cumpleaños.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <Link
                key={cluster.id}
                href={`/categoria/${cluster.id}/`}
                data-reveal=""
                className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a] hover:bg-white hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{cluster.icon}</span>
                    <span className="rounded-full bg-[#100d0c] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#ece0d8]">
                      {countByCluster.get(cluster.id) || 0} guías
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                    {cluster.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {cluster.description}
                  </p>
                </div>
                <p className="mt-5 text-xs font-black text-[#c8101a]">Entrar al hub →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Tendencias, DIY y Juegos Infantiles
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías prácticas paso a paso.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Fórmulas reales de dulces por invitado, manualidades de piñatas caseras,
                  temáticas en tendencia, talleres interactivos, alergias alimentarias y juegos
                  ordenados por edad.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#0a2a9c] hover:shadow-lg"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      {info.readTime}
                    </span>
                    <h3 className="mt-2 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#0a2a9c]">
                      {info.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#100d0c]/75">
                      {info.metaDescription}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-black text-[#c8101a]">Leer guía →</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Home FAQs + Editorial Methodology */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#7a4a00] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Preguntas Clave
            </span>
            <h2 className="ravel-h text-4xl sm:text-5xl">
              Dudas frecuentes antes de comprar.
            </h2>
            <p className="text-base leading-relaxed text-[#100d0c]/80">
              Resolvemos las cuatro preguntas que más ahorran dinero y contratiempos al preparar
              un cumpleaños infantil en casa, jardín o colegio.
            </p>
            <div className="pt-2">
              <Link href="/sobre-nosotros/" className="more">
                Conoce nuestra metodología editorial
              </Link>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {HOME_FAQS.map((item, idx) => (
              <details
                key={item.q}
                open={idx === 0}
                className="group rounded-[1.25rem] border border-[#100d0c]/12 bg-[#f6eee9] p-5 transition-colors open:border-[#c8101a]/45 open:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-black text-[#100d0c]">
                  <span>{item.q}</span>
                  <span className="shrink-0 font-mono text-lg text-[#c8101a] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
