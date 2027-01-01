"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  AMAZON_TAG_ES,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  ensurePartnerTag,
  fetchAmazonBundle,
  formatAmazonTimestamp,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface StarProduct {
  id: string;
  name: string;
  badge: string;
  bestFor: string;
  highlight: string;
  queryES: string;
  queryUS: string;
  articleSlug: string;
  fallbackImage: string;
}

const HOME_STAR_PRODUCTS: StarProduct[] = [
  {
    id: "relaxdays-unicornio-xxl",
    name: "Relaxdays Piñata Unicornio XXL",
    badge: "Top Piñatas 3D",
    bestFor: "Cumpleaños en jardín o salón (5 a 10 años)",
    highlight: "Formato grande XXL con gran capacidad para caramelos y mini juguetes",
    queryES: "Relaxdays Pinata Unicornio XXL",
    queryUS: "Relaxdays Unicorn Pinata XXL",
    articleSlug: "pinata-unicornio-3d-relaxdays-xxl",
    fallbackImage: "/images/articles/pinata-unicornio-3d-relaxdays-xxl.webp",
  },
  {
    id: "blue-panda-dinosaurio-cintas",
    name: "Blue Panda Dinosaurio Pull-String",
    badge: "Segura Sin Palo (1–6 años)",
    bestFor: "Pisos, guarderías y peques de 1 a 6 años",
    highlight: "12 cintas de colores para abrir la trampilla sin golpes ni vendajes",
    queryES: "Blue Panda Pinata Dinosaurio Cintas",
    queryUS: "Blue Panda Pull String Dinosaur Pinata",
    articleSlug: "pinata-dinosaurio-pull-string-blue-panda",
    fallbackImage: "/images/articles/pinata-dinosaurio-pull-string-blue-panda.webp",
  },
  {
    id: "joyin-lote-150-juguetes",
    name: "JOYIN Lote 150 Juguetes Piñata",
    badge: "Mejor Relleno Surtido",
    bestFor: "Piñatas y bolsas de 15 a 30 invitados",
    highlight: "Gran variedad de mini juguetes ligeros que no disparan el peso",
    queryES: "JOYIN 150 Juguetes Relleno Pinata",
    queryUS: "JOYIN 150 Pcs Pinata Filler Toys",
    articleSlug: "mejores-juguetes-relleno-pinata-cumpleanos",
    fallbackImage: "/images/articles/mejores-juguetes-relleno-pinata-cumpleanos.webp",
  },
  {
    id: "play-doh-party-bag-15",
    name: "Play-Doh Party Bag 15 Mini Botes",
    badge: "Sin Azúcar · Colegios",
    bestFor: "Relleno educativo libre de dulces y alergias",
    highlight: "15 mini botes de plastilina con etiqueta para escribir el nombre",
    queryES: "Play Doh Party Bag 15 Mini Botes",
    queryUS: "Play Doh Party Bag 15 Pack",
    articleSlug: "play-doh-party-bag-pack-15-mini-botes",
    fallbackImage: "/images/articles/play-doh-party-bag-pack-15-mini-botes.webp",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [searches, setSearches] = useState<Record<string, AmazonLiveItem[]>>({});
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES") return;
    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: HOME_STAR_PRODUCTS.map((p) => p.queryES),
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (!cancelled) setSearches(res.searches);
    });
    return () => {
      cancelled = true;
    };
  }, [region]);

  const anyLiveTimestamp =
    region === "ES"
      ? HOME_STAR_PRODUCTS.map((p) => searches[p.queryES]?.[0])
          .filter((it): it is AmazonLiveItem => Boolean(it?.price_display && it?.fetched_at))
          .map((it) => formatAmazonTimestamp(it.fetched_at))
          .find(Boolean) || null
      : null;

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#f6eee9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Selección Viva en Amazon · Top 4 Esenciales de Piñata
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Imprescindibles probados.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Los cuatro favoritos más buscados de nuestra guía para montar una fiesta sin
              improvisaciones: piñata 3D, piñata segura de cintas, lote surtido de juguetes y
              relleno educativo sin azúcar.
            </p>
          </div>
          <Link href="/guias/" className="more">
            Ver todas las comparativas
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_STAR_PRODUCTS.map((item) => {
            const live = region === "ES" ? searches[item.queryES]?.[0] || null : null;
            const liveImg =
              region === "ES" && !failedImgs[item.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const liveHref =
              region === "ES" && live?.detail_page_url
                ? ensurePartnerTag(live.detail_page_url, AMAZON_TAG_ES)
                : null;

            return (
              <article
                key={item.id}
                data-reveal=""
                className="flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
              >
                <div>
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b border-[#100d0c]/8 bg-white p-4">
                    {liveImg ? (
                      <img
                        src={liveImg}
                        alt={live?.title || item.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImgs((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <img
                        src={item.fallbackImage}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full rounded-xl object-cover"
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-[#100d0c]/90 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#ece0d8]">
                      {item.badge}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-black leading-snug text-[#100d0c]">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-xs font-bold text-[#7a4a00]">{item.bestFor}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                      {item.highlight}
                    </p>

                    {/* Strict Hybrid Mode: ONLY display EUR price/savings/stock in ES live */}
                    {region === "ES" && live?.price_display && (
                      <div className="mt-4 flex flex-wrap items-baseline gap-2 border-t border-[#100d0c]/8 pt-3">
                        <span className="text-xl font-black text-[#100d0c]">
                          {live.price_display}
                        </span>
                        {live.list_price_display &&
                          live.list_price_display !== live.price_display && (
                            <span className="text-xs text-[#100d0c]/45 line-through">
                              {live.list_price_display}
                            </span>
                          )}
                        {typeof live.savings_percentage === "number" &&
                          live.savings_percentage > 0 && (
                            <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                              -{live.savings_percentage}%
                            </span>
                          )}
                        {live.is_out_of_stock ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                            Sin stock
                          </span>
                        ) : live.in_stock ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                            ✓ En stock
                          </span>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-[#100d0c]/8 px-5 pb-5 pt-3.5">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={live?.asin}
                    liveHrefES={liveHref}
                    compact
                    className="w-full"
                    label={
                      region === "ES"
                        ? "Ver oferta en Amazon.es"
                        : "Ver oferta en Amazon"
                    }
                  />
                  <Link
                    href={`/${item.articleSlug}/`}
                    className="block text-center text-xs font-black text-[#0a2a9c] hover:text-[#c8101a]"
                  >
                    Leer análisis completo →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-[#100d0c]/60">
          {anyLiveTimestamp
            ? `Precios y disponibilidad de Amazon España consultados el ${anyLiveTimestamp}. Los precios y el stock pueden variar en Amazon.`
            : "En calidad de Afiliado de Amazon, MiPinata.top obtiene ingresos por las compras adscritas. Haz clic en cada producto para consultar precio y disponibilidad actualizados."}
        </p>
      </div>
    </section>
  );
}
