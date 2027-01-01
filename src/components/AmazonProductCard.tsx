"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  AMAZON_TAG_ES,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  ensurePartnerTag,
  formatAmazonTimestamp,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

export interface AmazonProductCardProps {
  product: ArticleProduct;
  index: number;
  region?: AmazonRegion;
  liveItem?: AmazonLiveItem | null;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonVariation[];
  variationDimensions?: string[];
  loadingLive?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  region: controlledRegion,
  liveItem,
  alternatives = [],
  variations = [],
  variationDimensions = [],
  loadingLive = false,
}: AmazonProductCardProps) {
  const [internalRegion, setInternalRegion] = useState<AmazonRegion>("ES");
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const region = controlledRegion ?? internalRegion;

  useEffect(() => {
    if (controlledRegion !== undefined) return;
    setInternalRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setInternalRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [controlledRegion]);

  useEffect(() => {
    setImgFailed(false);
  }, [selectedVariationAsin, liveItem?.image_large_url, liveItem?.image_medium_url]);

  const activeVariation =
    region === "ES" && variations.length > 1 && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  const isESLive = region === "ES" && Boolean(liveItem);

  const displayImageUrl = isESLive
    ? activeVariation?.image_url || liveItem?.image_large_url || liveItem?.image_medium_url || null
    : null;

  const displayPrice = isESLive
    ? activeVariation
      ? activeVariation.price_display
      : liveItem?.price_display || null
    : null;

  const displayListPrice = isESLive
    ? activeVariation
      ? activeVariation.list_price_display
      : liveItem?.list_price_display || null
    : null;

  const displaySavingsPct = isESLive
    ? activeVariation
      ? activeVariation.savings_percentage
      : liveItem?.savings_percentage ?? null
    : null;

  const displayInStock = isESLive
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;

  const displayOutOfStock = isESLive
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const displayLiveHref = isESLive
    ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;

  const effectiveAsinES = activeVariation?.asin || liveItem?.asin || product.asinES;
  const formattedTimestamp = isESLive ? formatAmazonTimestamp(liveItem?.fetched_at) : null;

  const inStockAlternatives = alternatives
    .filter((alt) => alt.in_stock && alt.asin !== liveItem?.asin)
    .slice(0, 3);

  return (
    <div
      data-reveal=""
      className="rounded-[1.75rem] border border-[#100d0c]/14 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl sm:p-8"
    >
      <div className="flex flex-col gap-6 border-b border-[#100d0c]/10 pb-6 md:flex-row md:items-start">
        {/* HD Amazon Product Photo in Clean White Frame (ES Live) */}
        {displayImageUrl && !imgFailed && (
          <a
            href={
              ensurePartnerTag(displayLiveHref, AMAZON_TAG_ES) ||
              `https://www.amazon.es/s?k=${encodeURIComponent(product.queryES)}&tag=${AMAZON_TAG_ES}`
            }
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="mx-auto flex h-44 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-xs transition-transform duration-300 hover:scale-[1.03] md:mx-0"
            aria-label={`Ver foto de ${product.name} en Amazon España`}
          >
            <img
              src={displayImageUrl}
              alt={activeVariation?.title || liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        )}

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
              #{index + 1}
            </span>
            {product.badge && (
              <span className="rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                {product.badge}
              </span>
            )}
            {isESLive && displayPrice && displayInStock && !displayOutOfStock && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                ✓ En stock
              </span>
            )}
            {loadingLive && region === "ES" && !liveItem && (
              <span className="rounded-full bg-[#f6eee9] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#100d0c]/55">
                Consultando Amazon.es…
              </span>
            )}
          </div>

          <h3 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {product.name}
          </h3>
          <p className="text-sm font-bold text-[#7a4a00]">Ideal para: {product.bestFor}</p>

          {/* Strict Hybrid Mode Price Display: ONLY in ES when live price_display is available */}
          {isESLive && displayPrice && (
            <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
              <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                {displayPrice}
              </span>
              {displayListPrice && displayListPrice !== displayPrice && (
                <span className="text-sm font-semibold text-[#100d0c]/45 line-through">
                  {displayListPrice}
                </span>
              )}
              {typeof displaySavingsPct === "number" && displaySavingsPct > 0 && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
                  -{displaySavingsPct}%
                </span>
              )}
            </div>
          )}

          {/* Out-of-Stock Amber Alert + Automatic In-Stock Alternatives */}
          {displayOutOfStock && (
            <div className="mt-3 rounded-2xl border border-amber-400/60 bg-amber-50 p-4">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900">
                <span aria-hidden="true">⚠</span>
                <span>Temporalmente sin stock en Amazon España</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
                Este modelo exacto figura ahora mismo sin disponibilidad directa. Puedes comprobar
                otros vendedores o elegir una alternativa en stock:
              </p>
              {inStockAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {inStockAlternatives.map((alt) => {
                    const altHref =
                      ensurePartnerTag(alt.detail_page_url, AMAZON_TAG_ES) ||
                      `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
                    return (
                      <a
                        key={alt.asin}
                        href={altHref}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex items-center gap-2.5 rounded-xl border border-amber-300/70 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                      >
                        {(alt.image_medium_url || alt.image_large_url) && (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                            <img
                              src={alt.image_medium_url || alt.image_large_url!}
                              alt={alt.title || "Alternativa en stock"}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-bold leading-snug text-[#100d0c]">
                            {alt.title || `Alternativa ${alt.asin}`}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            {alt.price_display && (
                              <span className="font-mono text-xs font-black text-[#c8101a]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="font-mono text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Interactive GetVariations Selector when variations.length > 1 */}
          {region === "ES" && variations.length > 1 && (
            <div className="mt-3 rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9]/70 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                Opciones disponibles en Amazon.es
                {variationDimensions.length > 0 ? ` (${variationDimensions.join(" / ")})` : ""}:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 8).map((v) => {
                  const active = (selectedVariationAsin || liveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span className={active ? "text-white/90" : "text-[#100d0c]/60"}>
                          · {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0">
          <AmazonButton
            queryES={product.queryES}
            queryUS={product.queryUS}
            asinES={effectiveAsinES}
            asinUS={product.asinUS}
            liveHrefES={displayLiveHref}
          />
        </div>
      </div>

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-xl border border-[#100d0c]/12 bg-[#f6eee9] px-3 py-1.5 font-mono text-xs font-bold text-[#100d0c]"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <p className="mt-5 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/15 bg-emerald-50/70 p-4">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro) => (
              <li key={pro} className="flex items-start gap-2">
                <span className="font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-900/15 bg-rose-50/60 p-4">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-rose-900">
            Aspectos a mejorar
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con) => (
              <li key={con} className="flex items-start gap-2">
                <span className="font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs font-semibold text-[#100d0c]/60">
          {isESLive && displayPrice && formattedTimestamp
            ? `Precio y disponibilidad en Amazon.es actualizados el ${formattedTimestamp}. Los precios pueden variar.`
            : region === "ES"
              ? "Consulta disponibilidad y precio actualizado directamente en Amazon España."
              : "Consulta disponibilidad y precio actualizado directamente en Amazon USA / Latam."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={effectiveAsinES}
          asinUS={product.asinUS}
          liveHrefES={displayLiveHref}
          compact
          label="Consultar oferta actual"
        />
      </div>
    </div>
  );
}
