#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const index = [];
for (const f of files) {
  const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
  index.push({
    slug: a.slug,
    type: a.type,
    transactionalSubtype: a.transactionalSubtype ?? null,
    cluster: a.cluster,
    title: a.title,
    metaDescription: a.metaDescription,
    primaryKeyword: a.primaryKeyword,
    wordCount: a.wordCount || 0,
    requiresImage: Boolean(a.requiresImage),
    image: a.image ?? null,
    imageWidth: a.imageWidth ?? null,
    imageHeight: a.imageHeight ?? null,
    imageAlt: a.imageAlt ?? null,
    readTime: a.readTime || `${Math.max(4, Math.ceil((a.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: a.seoStatus || "indexed",
    releaseAt: a.releaseAt,
    publishedAt: a.publishedAt || a.releaseAt,
    updatedAt: a.updatedAt || a.releaseAt,
  });
}

fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);
