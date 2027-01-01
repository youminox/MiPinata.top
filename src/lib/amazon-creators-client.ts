import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  live: boolean;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonVariationsResult {
  live: boolean;
  dimensions: string[];
  variations: AmazonVariation[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MEMORY_TTL_MS = 10 * 60 * 1000;
const bundleCache = new Map<string, CacheEntry<AmazonBundleResult>>();
const inflightBundle = new Map<string, Promise<AmazonBundleResult>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const inflightSearch = new Map<string, Promise<AmazonLiveItem[]>>();
const variationsCache = new Map<string, CacheEntry<AmazonVariationsResult>>();
const inflightVariations = new Map<string, Promise<AmazonVariationsResult>>();

const ASIN_RE = /^[A-Z0-9]{10}$/;

function normalizeAsins(asins?: string[]): string[] {
  if (!asins || asins.length === 0) return [];
  return Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
}

function normalizeQueries(queries?: string[]): string[] {
  if (!queries || queries.length === 0) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of queries) {
    const clean = String(raw || "").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function fetchSingleBundleChunk(params: {
  asins: string[];
  searchQueries: string[];
  variationAsin?: string;
  partnerTag: string;
}): Promise<AmazonBundleResult> {
  const body: Record<string, unknown> = {
    action: "bundle",
    country: "ES",
    partner_tag: params.partnerTag,
  };
  if (params.asins.length > 0) body.asins = params.asins.slice(0, 10);
  if (params.searchQueries.length > 0) {
    body.search_queries = params.searchQueries.slice(0, 6);
  }
  if (params.variationAsin && ASIN_RE.test(params.variationAsin)) {
    body.variation_asin = params.variationAsin;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { live: false, items: {}, searches: {}, dimensions: [], variations: [] };
    }

    const data = await res.json();
    return {
      live: Boolean(data?.ok && data?.live),
      items: (data?.items && typeof data.items === "object" ? data.items : {}) as Record<
        string,
        AmazonLiveItem
      >,
      searches: (data?.searches && typeof data.searches === "object"
        ? data.searches
        : {}) as Record<string, AmazonLiveItem[]>,
      dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
      variations: Array.isArray(data?.variations) ? data.variations : [],
    };
  } catch {
    return { live: false, items: {}, searches: {}, dimensions: [], variations: [] };
  }
}

/**
 * Deduplicated, memory-cached client for Amazon Creators API (ES).
 * Automatically chunks search_queries into batches of up to 6 and asins into batches of 10.
 */
export async function fetchAmazonBundle(options: {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  partnerTag?: string;
}): Promise<AmazonBundleResult> {
  const partnerTag = options.partnerTag || AMAZON_TAG_ES;
  const asins = normalizeAsins(options.asins);
  const searchQueries = normalizeQueries(options.searchQueries);
  const variationAsin =
    options.variationAsin && ASIN_RE.test(options.variationAsin.trim().toUpperCase())
      ? options.variationAsin.trim().toUpperCase()
      : undefined;

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return { live: false, items: {}, searches: {}, dimensions: [], variations: [] };
  }

  const cacheKey = JSON.stringify({
    p: partnerTag,
    a: [...asins].sort(),
    q: searchQueries.map((q) => q.toLowerCase()).sort(),
    v: variationAsin || "",
  });

  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const existing = inflightBundle.get(cacheKey);
  if (existing) return existing;

  const task = (async (): Promise<AmazonBundleResult> => {
    const asinChunks = asins.length > 0 ? chunkArray(asins, 10) : [[]];
    const queryChunks = searchQueries.length > 0 ? chunkArray(searchQueries, 6) : [[]];
    const totalCalls = Math.max(asinChunks.length, queryChunks.length);

    const calls: Promise<AmazonBundleResult>[] = [];
    for (let i = 0; i < totalCalls; i++) {
      calls.push(
        fetchSingleBundleChunk({
          asins: asinChunks[i] || [],
          searchQueries: queryChunks[i] || [],
          variationAsin: i === 0 ? variationAsin : undefined,
          partnerTag,
        })
      );
    }

    const parts = await Promise.all(calls);
    const merged: AmazonBundleResult = {
      live: false,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };

    for (const part of parts) {
      if (part.live) merged.live = true;
      Object.assign(merged.items, part.items);
      Object.assign(merged.searches, part.searches);
      if (part.dimensions.length > 0 && merged.dimensions.length === 0) {
        merged.dimensions = part.dimensions;
      }
      if (part.variations.length > 0 && merged.variations.length === 0) {
        merged.variations = part.variations;
      }
    }

    bundleCache.set(cacheKey, {
      value: merged,
      expiresAt: Date.now() + MEMORY_TTL_MS,
    });
    return merged;
  })().finally(() => {
    inflightBundle.delete(cacheKey);
  });

  inflightBundle.set(cacheKey, task);
  return task;
}

export async function fetchAmazonSearchAlternatives(
  keywords: string,
  limit = 3,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonLiveItem[]> {
  const clean = keywords.trim();
  if (!clean) return [];

  const cacheKey = `${partnerTag}:${clean.toLowerCase()}:${limit}`;
  const now = Date.now();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > now) return cached.value;

  const existing = inflightSearch.get(cacheKey);
  if (existing) return existing;

  const task = (async (): Promise<AmazonLiveItem[]> => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: partnerTag,
          keywords: clean,
          limit: Math.min(Math.max(limit, 1), 6),
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return [];
      const data = await res.json();
      const results = Array.isArray(data?.results) ? (data.results as AmazonLiveItem[]) : [];
      searchCache.set(cacheKey, {
        value: results,
        expiresAt: Date.now() + MEMORY_TTL_MS,
      });
      return results;
    } catch {
      return [];
    }
  })().finally(() => {
    inflightSearch.delete(cacheKey);
  });

  inflightSearch.set(cacheKey, task);
  return task;
}

export async function fetchAmazonVariations(
  asin: string,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonVariationsResult> {
  const cleanAsin = asin.trim().toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) {
    return { live: false, dimensions: [], variations: [] };
  }

  const cacheKey = `${partnerTag}:${cleanAsin}`;
  const now = Date.now();
  const cached = variationsCache.get(cacheKey);
  if (cached && cached.expiresAt > now) return cached.value;

  const existing = inflightVariations.get(cacheKey);
  if (existing) return existing;

  const task = (async (): Promise<AmazonVariationsResult> => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: partnerTag,
          asin: cleanAsin,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return { live: false, dimensions: [], variations: [] };
      const data = await res.json();
      const result: AmazonVariationsResult = {
        live: Boolean(data?.ok && data?.live),
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };
      variationsCache.set(cacheKey, {
        value: result,
        expiresAt: Date.now() + MEMORY_TTL_MS,
      });
      return result;
    } catch {
      return { live: false, dimensions: [], variations: [] };
    }
  })().finally(() => {
    inflightVariations.delete(cacheKey);
  });

  inflightVariations.set(cacheKey, task);
  return task;
}

export function formatAmazonTimestamp(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}

export function ensurePartnerTag(url: string | null | undefined, tag = AMAZON_TAG_ES): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (!u.searchParams.get("tag")) {
      u.searchParams.set("tag", tag);
    }
    return u.toString();
  } catch {
    return url;
  }
}
