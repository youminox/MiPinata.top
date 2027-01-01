"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  AMAZON_TAG_ES,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  ensurePartnerTag,
  fetchAmazonBundle,
  fetchAmazonSearchAlternatives,
  fetchAmazonVariations,
  formatAmazonTimestamp,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
  sectionId?: string;
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
  sectionId = "modelos-analizados",
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [loadingLive, setLoadingLive] = useState(false);
  const [itemsByAsin, setItemsByAsin] = useState<Record<string, AmazonLiveItem>>({});
  const [searchesByQuery, setSearchesByQuery] = useState<Record<string, AmazonLiveItem[]>>({});
  const [extraAltsByQuery, setExtraAltsByQuery] = useState<Record<string, AmazonLiveItem[]>>({});
  const [variationsByAsin, setVariationsByAsin] = useState<
    Record<string, { dimensions: string[]; variations: AmazonVariation[] }>
  >({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const querySignature = useMemo(
    () => products.map((p) => `${p.asinES || ""}|${p.queryES || ""}`).join("::"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;

    let cancelled = false;
    const asins = products
      .map((p) => p.asinES?.trim().toUpperCase() || "")
      .filter(Boolean);
    const searchQueries = products
      .filter((p) => !p.asinES && p.queryES)
      .map((p) => p.queryES.trim());

    setLoadingLive(true);

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: asins[0],
      partnerTag: AMAZON_TAG_ES,
    })
      .then(async (bundle) => {
        if (cancelled) return;
        setItemsByAsin(bundle.items);
        setSearchesByQuery(bundle.searches);

        const nextVars: Record<string, { dimensions: string[]; variations: AmazonVariation[] }> = {};
        if (asins[0] && bundle.variations.length > 0) {
          nextVars[asins[0]] = {
            dimensions: bundle.dimensions,
            variations: bundle.variations,
          };
        }

        // Resolve primary ASINs for variations (first 2 resolved products) and OOS alternatives
        const resolvedAsins: string[] = [];
        const oosQueries: string[] = [];

        for (const p of products) {
          const item =
            (p.asinES && bundle.items[p.asinES.toUpperCase()]) ||
            bundle.searches[p.queryES.trim()]?.[0] ||
            null;
          if (item?.asin) {
            if (!resolvedAsins.includes(item.asin)) resolvedAsins.push(item.asin);
            if (item.is_out_of_stock) {
              const existingInStock = (bundle.searches[p.queryES.trim()] || []).filter(
                (x) => x.in_stock && x.asin !== item.asin
              );
              if (existingInStock.length === 0 && p.queryES) {
                oosQueries.push(p.queryES.trim());
              }
            }
          }
        }

        // Fetch variations for top resolved product(s) not already fetched via bundle
        const varTargets = resolvedAsins.filter((a) => !nextVars[a]).slice(0, 2);
        const [varResults, altResults] = await Promise.all([
          Promise.all(
            varTargets.map(async (asin) => ({
              asin,
              res: await fetchAmazonVariations(asin, AMAZON_TAG_ES),
            }))
          ),
          Promise.all(
            oosQueries.slice(0, 3).map(async (q) => ({
              q,
              alts: await fetchAmazonSearchAlternatives(q, 3, AMAZON_TAG_ES),
            }))
          ),
        ]);

        if (cancelled) return;

        for (const vr of varResults) {
          if (vr.res.variations.length > 1) {
            nextVars[vr.asin] = {
              dimensions: vr.res.dimensions,
              variations: vr.res.variations,
            };
          }
        }
        if (Object.keys(nextVars).length > 0) {
          setVariationsByAsin((prev) => ({ ...prev, ...nextVars }));
        }

        if (altResults.length > 0) {
          const altsMap: Record<string, AmazonLiveItem[]> = {};
          for (const ar of altResults) {
            altsMap[ar.q] = ar.alts;
          }
          setExtraAltsByQuery((prev) => ({ ...prev, ...altsMap }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingLive(false);
      });

    return () => {
      cancelled = true;
    };
  }, [region, querySignature, products]);

  const resolvedRows = useMemo(() => {
    return products.map((product) => {
      const q = product.queryES.trim();
      const fromAsin = product.asinES ? itemsByAsin[product.asinES.toUpperCase()] : undefined;
      const searchHits = searchesByQuery[q] || [];
      const liveItem = region === "ES" ? fromAsin || searchHits[0] || null : null;
      const combinedAlts = [
        ...searchHits.slice(fromAsin ? 0 : 1),
        ...(extraAltsByQuery[q] || []),
      ];
      const uniqueAlts: AmazonLiveItem[] = [];
      const seenAlt = new Set<string>();
      for (const alt of combinedAlts) {
        if (alt.asin && !seenAlt.has(alt.asin)) {
          seenAlt.add(alt.asin);
          uniqueAlts.push(alt);
        }
      }
      const varEntry = liveItem?.asin ? variationsByAsin[liveItem.asin] : undefined;
      return {
        product,
        liveItem,
        alternatives: uniqueAlts,
        variations: varEntry?.variations || [],
        variationDimensions: varEntry?.dimensions || [],
      };
    });
  }, [products, itemsByAsin, searchesByQuery, extraAltsByQuery, variationsByAsin, region]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    for (const row of resolvedRows) {
      if (row.liveItem?.price_display && row.liveItem?.fetched_at) {
        return formatAmazonTimestamp(row.liveItem.fetched_at);
      }
    }
    return null;
  }, [resolvedRows, region]);

  const hasAnyLiveESPrice =
    region === "ES" && resolvedRows.some((r) => Boolean(r.liveItem?.price_display));

  return (
    <section id={sectionId} className="scroll-mt-28 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
          <p className="text-xs font-semibold text-[#100d0c]/65">
            {region === "ES"
              ? hasAnyLiveESPrice
                ? "Precios y disponibilidad consultados en vivo en Amazon España (EUR)."
                : "Enlaces verificados a Amazon España (EUR). Haz clic para ver el precio actualizado."
              : "Enlaces verificados a Amazon USA / Latam (USD). Haz clic para consultar oferta actual."}
          </p>
        </div>

        {products.length > 1 && (
          <div
            role="tablist"
            aria-label="Modo de visualización de productos"
            className="inline-flex items-center rounded-full border border-[#100d0c]/15 bg-[#f6eee9] p-1 text-xs font-bold"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-6">
          {resolvedRows.map((row, idx) => (
            <AmazonProductCard
              key={row.product.name}
              product={row.product}
              index={idx}
              region={region}
              liveItem={row.liveItem}
              alternatives={row.alternatives}
              variations={row.variations}
              variationDimensions={row.variationDimensions}
              loadingLive={loadingLive}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/14 bg-white shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider">
                    Modelo
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider">
                    Ideal para
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider">
                    Claves técnicas
                  </th>
                  {hasAnyLiveESPrice && (
                    <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider">
                      Amazon.es
                    </th>
                  )}
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider">
                    Enlace
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {resolvedRows.map((row, idx) => {
                  const { product, liveItem } = row;
                  const img =
                    region === "ES"
                      ? liveItem?.image_medium_url || liveItem?.image_large_url || null
                      : null;
                  const liveHref =
                    region === "ES" && liveItem?.detail_page_url
                      ? ensurePartnerTag(liveItem.detail_page_url, AMAZON_TAG_ES)
                      : null;
                  return (
                    <tr
                      key={product.name}
                      className={idx % 2 === 0 ? "bg-white" : "bg-[#f6eee9]/50"}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {img && (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                              <img
                                src={img}
                                alt={product.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <div>
                            {product.badge && (
                              <span className="inline-block rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                                {product.badge}
                              </span>
                            )}
                            <p className="mt-1 font-black text-[#100d0c]">{product.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs leading-relaxed text-[#100d0c]/85">
                        {product.bestFor}
                      </td>
                      <td className="px-4 py-4">
                        <ul className="space-y-1 text-xs text-[#100d0c]/80">
                          {(product.keySpecs || []).slice(0, 2).map((spec) => (
                            <li key={spec} className="flex items-start gap-1.5">
                              <span className="text-[#c8101a]">•</span>
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      {hasAnyLiveESPrice && (
                        <td className="px-4 py-4">
                          {liveItem?.price_display ? (
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-baseline gap-1.5">
                                <span className="font-mono text-base font-black text-[#100d0c]">
                                  {liveItem.price_display}
                                </span>
                                {liveItem.list_price_display &&
                                  liveItem.list_price_display !== liveItem.price_display && (
                                    <span className="text-xs text-[#100d0c]/45 line-through">
                                      {liveItem.list_price_display}
                                    </span>
                                  )}
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {typeof liveItem.savings_percentage === "number" &&
                                  liveItem.savings_percentage > 0 && (
                                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                                      -{liveItem.savings_percentage}%
                                    </span>
                                  )}
                                {liveItem.is_out_of_stock ? (
                                  <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                                    Sin stock
                                  </span>
                                ) : liveItem.in_stock ? (
                                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                                    ✓ En stock
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-[#100d0c]/55">Ver en Amazon</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-4">
                        <AmazonButton
                          queryES={product.queryES}
                          queryUS={product.queryUS}
                          asinES={liveItem?.asin || product.asinES}
                          asinUS={product.asinUS}
                          liveHrefES={liveHref}
                          compact
                          label="Ver oferta"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {hasAnyLiveESPrice && latestFetchedAt && (
            <p className="text-[11px] text-[#100d0c]/60">
              Precios y disponibilidad en Amazon.es consultados el {latestFetchedAt}. Sujetos a
              cambios del vendedor.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
