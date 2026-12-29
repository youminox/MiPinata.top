import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ArticleCardDTO, ArticleData, SeoStatus, TransactionalSubtype } from "@/lib/types";
import { LAUNCH_DATE_ISO } from "@/lib/site";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_FILE = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_IMAGE_BYTES = 100 * 1024;

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Evaluates dynamically whether an article is currently published & indexable.
 * - Day-1 "indexed" articles are always published.
 * - Scheduled "vault" articles unlock automatically once todayIso >= releaseAt
 *   (unless paused via VAULT_DRIP_DISABLED="true" or VAULT_PAUSE_UNTIL="YYYY-MM-DD").
 */
export function isArticlePublished(
  article: { seoStatus?: SeoStatus; releaseAt?: string },
  now: Date | string = new Date()
): boolean {
  const todayIso = typeof now === "string" ? now.slice(0, 10) : getTodayIso(now);
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

function hasValidLocalWebp(imgPath?: string | null): boolean {
  if (!imgPath || typeof imgPath !== "string") return false;
  const clean = imgPath.replace(/^\/+/, "");
  const abs = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(abs)) return false;
  try {
    const stat = fs.statSync(abs);
    return stat.size > 0 && stat.size < MAX_IMAGE_BYTES;
  } catch {
    return false;
  }
}

let cachedRawIndex: ArticleCardDTO[] | null = null;

function normalizeIndexEntry(a: Partial<ArticleCardDTO> & { slug: string }): ArticleCardDTO {
  const type = a.type === "transactional" ? "transactional" : "informational";
  const validImage =
    type === "transactional" && a.requiresImage && hasValidLocalWebp(a.image)
      ? a.image || null
      : null;
  const releaseAt = a.releaseAt || a.publishedAt || LAUNCH_DATE_ISO;
  return {
    slug: a.slug,
    type,
    transactionalSubtype:
      type === "transactional"
        ? ((a.transactionalSubtype as TransactionalSubtype) || "top-ranking")
        : null,
    cluster: a.cluster || "pinatas-infantiles-golpear",
    title: a.title || a.slug,
    metaDescription: a.metaDescription || "",
    primaryKeyword: a.primaryKeyword || a.title || a.slug,
    wordCount: a.wordCount || 0,
    requiresImage: Boolean(a.requiresImage && validImage),
    image: validImage,
    imageWidth: validImage ? a.imageWidth || 840 : null,
    imageHeight: validImage ? a.imageHeight || 560 : null,
    imageAlt: validImage ? a.imageAlt || a.title || a.slug : null,
    readTime: a.readTime || `${Math.max(4, Math.ceil((a.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: a.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt,
    publishedAt: a.publishedAt || releaseAt,
    updatedAt: a.updatedAt || releaseAt,
  };
}

export function getAllArticleIndex(): ArticleCardDTO[] {
  if (cachedRawIndex) return cachedRawIndex;

  if (fs.existsSync(INDEX_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8")) as ArticleCardDTO[];
      if (Array.isArray(raw) && raw.length > 0) {
        cachedRawIndex = raw.map(normalizeIndexEntry);
        return cachedRawIndex;
      }
    } catch {
      // fall through
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const list: ArticleCardDTO[] = [];
  for (const file of files) {
    try {
      const parsed = JSON.parse(
        fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")
      ) as ArticleData;
      if (parsed && parsed.slug) {
        list.push(normalizeIndexEntry(parsed));
      }
    } catch {
      // ignore invalid
    }
  }
  cachedRawIndex = list;
  return cachedRawIndex;
}

export function getPublishedArticleIndex(now: Date = new Date()): ArticleCardDTO[] {
  return getAllArticleIndex().filter((a) => isArticlePublished(a, now));
}

export function getPublishedArticlesByCluster(
  clusterId: string,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.cluster === clusterId)
    .sort((a, b) => {
      if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
      if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
      return b.releaseAt.localeCompare(a.releaseAt);
    });
}

export function getFeaturedTransactionalArticlesWithImages(
  limit = 20,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "transactional" && a.requiresImage && Boolean(a.image))
    .slice(0, limit);
}

export function getFeaturedInformationalArticles(
  limit = 8,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "informational")
    .slice(0, limit);
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const clean = slug.replace(/[^a-z0-9-]/gi, "");
  if (!clean) return null;
  const fp = path.join(ARTICLES_DIR, `${clean}.json`);
  if (!fs.existsSync(fp)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(fp, "utf8")) as ArticleData;
    const validImage =
      data.type === "transactional" && data.requiresImage && hasValidLocalWebp(data.image)
        ? data.image
        : null;
    const releaseAt = data.releaseAt || data.publishedAt || LAUNCH_DATE_ISO;
    return {
      ...data,
      requiresImage: Boolean(data.requiresImage && validImage),
      image: validImage,
      imageWidth: validImage ? data.imageWidth || 840 : null,
      imageHeight: validImage ? data.imageHeight || 560 : null,
      imageAlt: validImage ? data.imageAlt || data.title : null,
      releaseAt,
      publishedAt: data.publishedAt || releaseAt,
      updatedAt: data.updatedAt || releaseAt,
    };
  } catch {
    return null;
  }
}

export function getRelatedPublishedArticles(
  article: ArticleData,
  limit = 6,
  now: Date = new Date()
): ArticleCardDTO[] {
  const published = getPublishedArticleIndex(now);
  const bySlug = new Map(published.map((a) => [a.slug, a]));
  const picked: ArticleCardDTO[] = [];
  const seen = new Set<string>([article.slug]);

  for (const rel of article.relatedSlugs || []) {
    const found = bySlug.get(rel);
    if (found && !seen.has(found.slug)) {
      picked.push(found);
      seen.add(found.slug);
    }
    if (picked.length >= limit) return picked;
  }

  // Fill from same cluster, prioritizing transactional pillars & active guides
  const sameCluster = published
    .filter((a) => a.cluster === article.cluster && !seen.has(a.slug))
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
      if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
      return b.releaseAt.localeCompare(a.releaseAt);
    });

  for (const item of sameCluster) {
    picked.push(item);
    seen.add(item.slug);
    if (picked.length >= limit) return picked;
  }

  return picked;
}
