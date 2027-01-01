import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import AmazonButton from "@/components/AmazonButton";
import { getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData, type ArticleTable } from "@/lib/types";

const STATIC_PRICE_HEADER_RE = /precio|coste|rango|€|\$|usd|eur/i;

function sanitizeStaticTable(table?: ArticleTable): ArticleTable | null {
  if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows) || table.rows.length === 0) {
    return null;
  }
  const keepIndices = table.headers
    .map((h, idx) => (STATIC_PRICE_HEADER_RE.test(h) ? -1 : idx))
    .filter((idx) => idx >= 0);

  if (keepIndices.length === 0) return null;

  return {
    caption: table.caption,
    headers: keepIndices.map((idx) => table.headers[idx]),
    rows: table.rows.map((row) => keepIndices.map((idx) => row[idx] ?? "")),
  };
}

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const showImage = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );
  const sanitizedComparisonTable = sanitizeStaticTable(article.comparisonTable);

  const tocItems: { id: string; label: string }[] = [];
  if (sanitizedComparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis del producto y alternativas en Amazon"
            : article.transactionalSubtype === "vs-comparison"
              ? "Productos enfrentados cara a cara"
              : "Mejores opciones recomendadas en Amazon"
          : "Producto recomendado en Amazon",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (article.type === "transactional" && article.products && article.products.length >= 2) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((prod, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: prod.name,
      })),
    });
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": schemaGraph,
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="pb-20 pt-28 sm:pt-32">
        <div className="wrap">
          {/* Breadcrumbs */}
          <nav
            aria-label="Migas de pan"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-[#100d0c]/65"
          >
            <Link href="/" className="hover:text-[#c8101a]">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#100d0c]">{article.title}</span>
          </nav>

          {/* Transparent Affiliate Disclosure */}
          <div className="mb-6 rounded-2xl border border-[#100d0c]/12 bg-white/80 px-4 py-3 text-xs leading-relaxed text-[#100d0c]/75">
            <strong>Transparencia editorial:</strong> En calidad de Afiliado de Amazon,{" "}
            {SITE_DOMAIN} obtiene ingresos por las compras adscritas que cumplen los requisitos
            aplicables, sin coste adicional para ti.{" "}
            <Link href="/aviso-afiliados-amazon/" className="font-bold text-[#c8101a] underline">
              Aviso completo
            </Link>
            .
          </div>

          {/* Header Variant: WITH Real WebP Photo vs Clean Typographic Editorial Header */}
          {showImage && article.image ? (
            <header className="grid items-center gap-8 rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-6 text-[#ece0d8] sm:p-10 lg:grid-cols-12">
              <div className="min-w-0 space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white"
                    >
                      {cluster.shortName}
                    </Link>
                  )}
                  {article.transactionalSubtype && (
                    <span className="rounded-full bg-white/12 px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#ece0d8]">
                      {SUBTYPE_LABELS[article.transactionalSubtype]}
                    </span>
                  )}
                  <span className="font-mono text-xs text-[#ece0d8]/70">{article.readTime}</span>
                </div>

                <h1 className="text-3xl font-black leading-[1.03] tracking-[-0.04em] text-white sm:text-5xl">
                  {article.title}
                </h1>
                <p className="text-base leading-relaxed text-[#ece0d8]/82">
                  {article.metaDescription}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs text-[#ece0d8]/65">
                  <span>
                    Por{" "}
                    <Link
                      href="/carlos-eden-lingan-borja/"
                      className="font-bold text-white underline"
                    >
                      {LEGAL_OWNER.name}
                    </Link>
                  </span>
                  <span>·</span>
                  <span>Actualizado: {article.updatedAt || article.releaseAt}</span>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <div className="overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#1e1917] shadow-2xl">
                  <img
                    src={article.image}
                    alt={article.imageAlt || article.title}
                    width={article.imageWidth || 840}
                    height={article.imageHeight || 560}
                    className="aspect-[3/2] h-auto w-full object-cover"
                  />
                </div>
              </div>
            </header>
          ) : (
            <header className="relative overflow-hidden rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-7 text-[#ece0d8] sm:p-11">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#c8101a]/20 blur-3xl"
              />
              <div className="relative z-10 max-w-4xl space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white"
                    >
                      {cluster.shortName}
                    </Link>
                  )}
                  <span className="rounded-full bg-white/12 px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#ece0d8]">
                    {article.transactionalSubtype
                      ? SUBTYPE_LABELS[article.transactionalSubtype]
                      : "Guía de Fiestas y Piñatas"}
                  </span>
                  <span className="font-mono text-xs text-[#ece0d8]/70">{article.readTime}</span>
                  {!isPublished && (
                    <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                      Programado: {article.releaseAt}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-black leading-[1.03] tracking-[-0.04em] text-white sm:text-5xl">
                  {article.title}
                </h1>
                <p className="text-base leading-relaxed text-[#ece0d8]/82">
                  {article.metaDescription}
                </p>

                {article.partySpecBadge && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {article.partySpecBadge.recommendedAges && (
                      <span className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs text-white">
                        Edad: {article.partySpecBadge.recommendedAges}
                      </span>
                    )}
                    {article.partySpecBadge.capacityOrPieces && (
                      <span className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs text-white">
                        Capacidad/Piezas: {article.partySpecBadge.capacityOrPieces}
                      </span>
                    )}
                    {article.partySpecBadge.materialOrFormat && (
                      <span className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs text-white">
                        Formato: {article.partySpecBadge.materialOrFormat}
                      </span>
                    )}
                    {article.partySpecBadge.safetyStandard && (
                      <span className="rounded-lg bg-[#c8101a]/30 px-3 py-1 font-mono text-xs font-bold text-white">
                        {article.partySpecBadge.safetyStandard}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-[#ece0d8]/65">
                  <span>
                    Por{" "}
                    <Link
                      href="/carlos-eden-lingan-borja/"
                      className="font-bold text-white underline"
                    >
                      {LEGAL_OWNER.name}
                    </Link>
                  </span>
                  <span>·</span>
                  <span>Actualizado: {article.updatedAt || article.releaseAt}</span>
                </div>
              </div>
            </header>
          )}

          {/* Main Grid */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-10 lg:col-span-8">
              {/* Direct Answer / Quick Verdict Box */}
              <section className="rounded-[1.75rem] border-l-4 border-[#c8101a] bg-white p-6 shadow-sm sm:p-8">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  {article.type === "transactional"
                    ? "Veredicto Rápido y Puntos Clave"
                    : "Respuesta Directa"}
                </p>
                <p className="mt-3 text-[17px] leading-relaxed text-[#100d0c]">
                  {article.directAnswer}
                </p>
                {article.type === "transactional" && article.products && article.products[0] && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f6eee9] px-4 py-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase text-[#7a4a00]">
                        Destacado de la guía
                      </p>
                      <p className="text-sm font-black text-[#100d0c]">
                        {article.products[0].name}
                      </p>
                    </div>
                    <AmazonButton
                      queryES={article.products[0].queryES}
                      queryUS={article.products[0].queryUS}
                      asinES={article.products[0].asinES}
                      asinUS={article.products[0].asinUS}
                      compact
                      label="Ver en Amazon"
                    />
                  </div>
                )}
              </section>

              {/* Mobile TOC */}
              {tocItems.length > 0 && (
                <nav
                  aria-label="Tabla de contenidos"
                  className="rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] p-5 lg:hidden"
                >
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/70">
                    Contenido de esta guía
                  </p>
                  <ol className="mt-3 space-y-1.5 text-sm font-bold text-[#100d0c]">
                    {tocItems.map((item, i) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="inline-flex items-baseline gap-2 hover:text-[#c8101a]"
                        >
                          <span className="font-mono text-xs text-[#c8101a]">{i + 1}.</span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Above-the-fold Comparison Table (Static price columns stripped for strict Amazon compliance) */}
              {sanitizedComparisonTable && sanitizedComparisonTable.rows.length > 0 && (
                <section id="tabla-comparativa" className="scroll-mt-28 space-y-4">
                  <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                    {sanitizedComparisonTable.caption || "Tabla comparativa rápida"}
                  </h2>
                  <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/14 bg-white shadow-sm">
                    <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                      <thead className="bg-[#100d0c] text-[#ece0d8]">
                        <tr>
                          {sanitizedComparisonTable.headers.map((h) => (
                            <th
                              key={h}
                              className="px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#100d0c]/10">
                        {sanitizedComparisonTable.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={rIdx % 2 === 0 ? "bg-white" : "bg-[#f6eee9]/60"}
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3.5 ${
                                  cIdx === 0 ? "font-black text-[#100d0c]" : "text-[#100d0c]/85"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Products Block (Live Amazon ES Creators API cards + comparison toggle) */}
              {article.type === "transactional" &&
                article.products &&
                article.products.length > 0 && (
                  <AmazonLiveComparisonBlock
                    products={article.products}
                    sectionId="modelos-analizados"
                    heading={
                      article.transactionalSubtype === "single-product"
                        ? "Análisis detallado y alternativas reales en Amazon"
                        : article.transactionalSubtype === "vs-comparison"
                          ? "Modelos enfrentados cara a cara en Amazon"
                          : "Productos reales analizados y comparados en Amazon"
                    }
                  />
                )}

              {/* Editorial Body Sections */}
              {article.sections.map((sec, idx) => {
                const secId = sec.id || slugifyId(sec.heading, idx);
                return (
                  <section
                    key={secId}
                    id={secId}
                    data-reveal=""
                    className="scroll-mt-28 space-y-4 rounded-[1.75rem] border border-[#100d0c]/10 bg-white p-6 shadow-sm sm:p-8"
                  >
                    {sec.level === 3 ? (
                      <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                        {sec.heading}
                      </h3>
                    ) : (
                      <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                        {sec.heading}
                      </h2>
                    )}

                    {(sec.paragraphs || []).map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[16.5px] leading-[1.68] text-[#100d0c]/88"
                      >
                        {para}
                      </p>
                    ))}

                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-2.5 pt-1 text-[16px] leading-relaxed text-[#100d0c]/88">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5">
                            <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.callout && (
                      <div className="mt-4 rounded-2xl border border-[#0a2a9c]/20 bg-[#0a2a9c]/5 p-5">
                        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                          {sec.callout.label}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#100d0c]/90">
                          {sec.callout.text}
                        </p>
                      </div>
                    )}

                    {(() => {
                      const cleanSecTable = sanitizeStaticTable(sec.table);
                      if (!cleanSecTable) return null;
                      return (
                        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#100d0c]/12">
                          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                            <thead className="bg-[#f6eee9] text-[#100d0c]">
                              <tr>
                                {cleanSecTable.headers.map((h) => (
                                  <th
                                    key={h}
                                    className="px-4 py-3 font-mono text-xs font-bold uppercase"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#100d0c]/10">
                              {cleanSecTable.rows.map((r, ri) => (
                                <tr key={ri}>
                                  {r.map((cell, ci) => (
                                    <td
                                      key={ci}
                                      className={`px-4 py-3 ${
                                        ci === 0 ? "font-bold text-[#100d0c]" : "text-[#100d0c]/82"
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </section>
                );
              })}

              {/* Contextual Amazon Live Block for Informational Articles */}
              {article.type === "informational" &&
                article.products &&
                article.products.length > 0 && (
                  <AmazonLiveComparisonBlock
                    products={article.products}
                    sectionId="modelos-analizados"
                    heading="Producto recomendado en Amazon para aplicar esta guía"
                  />
                )}

              {/* Buyer's Guide Block */}
              {article.buyersGuide && (
                <section
                  id="guia-de-compra"
                  data-reveal=""
                  className="scroll-mt-28 space-y-4 rounded-[1.75rem] border border-[#100d0c]/14 bg-[#f6eee9] p-6 sm:p-8"
                >
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                    Criterios Clave de Elección
                  </p>
                  <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                    {article.buyersGuide.heading}
                  </h2>
                  {article.buyersGuide.paragraphs.map((p, i) => (
                    <p key={i} className="text-[16.5px] leading-[1.68] text-[#100d0c]/88">
                      {p}
                    </p>
                  ))}
                </section>
              )}

              {/* Smooth FAQ Accordion */}
              {article.faqs && article.faqs.length > 0 && (
                <section
                  id="preguntas-frecuentes"
                  data-reveal=""
                  className="scroll-mt-28 space-y-4"
                >
                  <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                    Preguntas frecuentes
                  </h2>
                  <div className="space-y-3">
                    {article.faqs.map((faq, idx) => (
                      <details
                        key={idx}
                        open={idx === 0}
                        className="group rounded-[1.25rem] border border-[#100d0c]/12 bg-white p-5 transition-colors open:border-[#c8101a]/45"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-black text-[#100d0c]">
                          <span>{faq.question}</span>
                          <span className="shrink-0 font-mono text-lg text-[#c8101a] transition-transform group-open:rotate-45">
                            +
                          </span>
                        </summary>
                        <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* E-E-A-T Editorial Author & Methodology Box */}
              <section className="rounded-[1.75rem] border border-[#100d0c]/14 bg-[#100d0c] p-6 text-[#ece0d8] sm:p-8">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Metodología Editorial y Autoría E-E-A-T
                </p>
                <p className="mt-2 text-lg font-black text-white">
                  Revisado por {LEGAL_OWNER.name} · Equipo Editorial de {SITE_DOMAIN}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#ece0d8]/80">
                  Evaluamos piñatas, lotes de juguetes, kits de decoración y vajillas comprobando
                  medidas reales en centímetros, capacidad de carga en kilos, seguridad por tramo de
                  edad (normativa EN 71 / piezas pequeñas) y relación calidad-precio en Amazon
                  España y USA/Latam.
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs font-black">
                  <Link href="/sobre-nosotros/" className="text-white underline hover:text-[#ff9da2]">
                    Cómo investigamos los productos →
                  </Link>
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className="text-[#ece0d8]/85 underline hover:text-white"
                  >
                    Perfil del propietario legal →
                  </Link>
                </div>
              </section>
            </div>

            {/* Sticky Sidebar: TOC + Party Calculator CTA + Related Published Articles */}
            <aside className="min-w-0 space-y-6 lg:col-span-4">
              <div className="space-y-6 lg:sticky lg:top-24">
                {tocItems.length > 0 && (
                  <nav
                    aria-label="Índice del artículo"
                    className="hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm lg:block"
                  >
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                      En esta página
                    </p>
                    <ol className="mt-3 space-y-2 text-sm font-bold text-[#100d0c]/85">
                      {tocItems.map((item, i) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="inline-flex items-baseline gap-2 transition-colors hover:text-[#c8101a]"
                          >
                            <span className="font-mono text-xs text-[#c8101a]">{i + 1}.</span>
                            <span>{item.label}</span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}

                <div className="rounded-[1.5rem] border border-[#100d0c]/14 bg-[#100d0c] p-6 text-[#ece0d8]">
                  <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                    Herramienta Gratuita
                  </span>
                  <h3 className="mt-3 text-xl font-black leading-snug text-white">
                    Calculadora de Dulces, Piñata y Presupuesto
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#ece0d8]/80">
                    Calcula en 10 segundos cuántos gramos de caramelos, mini juguetes, bolsas de
                    recuerdos, vajilla y globos necesitas según invitados y edades.
                  </p>
                  <Link
                    href="/calculadora-fiesta/"
                    className="btn mt-5 w-full text-center text-base"
                  >
                    Calcular mi fiesta
                  </Link>
                </div>

                {related.length > 0 && (
                  <div className="rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                      Guías y Rankings Relacionados
                    </p>
                    <ul className="mt-4 space-y-3">
                      {related.map((rel) => (
                        <li
                          key={rel.slug}
                          className="border-b border-[#100d0c]/10 pb-3 last:border-b-0 last:pb-0"
                        >
                          <Link
                            href={`/${rel.slug}/`}
                            className="group block text-sm font-black leading-snug text-[#100d0c] hover:text-[#c8101a]"
                          >
                            <span>{rel.title}</span>
                            <span className="mt-1 block font-mono text-[10px] font-bold uppercase text-[#100d0c]/55">
                              {rel.transactionalSubtype
                                ? SUBTYPE_LABELS[rel.transactionalSubtype]
                                : "Guía Práctica"}{" "}
                              · {rel.readTime}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
