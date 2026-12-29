#!/usr/bin/env node
/**
 * Validates data/seo-plan.json against all anti-cannibalization, volume, image cap, and ISR vault rules.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const CLUSTERS = [
  "pinatas-infantiles-golpear",
  "pinatas-cintas-numeros-tematicas",
  "rellenos-pinata-juguetes-premios",
  "bolsas-cumpleanos-cajitas-recuerdos",
  "kits-tematicos-cumpleanos",
  "vajillas-desechables-manteles-candy-bar",
  "globos-arcos-infladores",
  "accesorios-animacion-maquinas-fiesta",
];
const VALID_SUBTYPES = new Set([
  "single-product",
  "brand",
  "product-type",
  "top-ranking",
  "vs-comparison",
]);

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

if (plan.length !== 320) errors.push(`Expected 320 plan entries, found ${plan.length}`);

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
if (tx.length !== 160) errors.push(`Expected 160 transactional, found ${tx.length}`);
if (info.length !== 160) errors.push(`Expected 160 informational, found ${info.length}`);

const subtypeCounts = {};
for (const p of tx) {
  if (!VALID_SUBTYPES.has(p.transactionalSubtype)) {
    errors.push(`Invalid subtype on ${p.slug}: ${p.transactionalSubtype}`);
  }
  subtypeCounts[p.transactionalSubtype] = (subtypeCounts[p.transactionalSubtype] || 0) + 1;
  if (!Array.isArray(p.amazonBrandsModels) || p.amazonBrandsModels.length < 1) {
    errors.push(`Transactional ${p.slug} missing amazonBrandsModels`);
  }
}

const withImg = plan.filter((p) => p.requiresImage === true);
if (withImg.length !== 20) errors.push(`Expected exactly 20 requiresImage=true, found ${withImg.length}`);
for (const p of withImg) {
  if (p.type !== "transactional") errors.push(`Non-transactional has requiresImage: ${p.slug}`);
  if (p.seoStatus !== "indexed") errors.push(`requiresImage item not in Day-1 indexed: ${p.slug}`);
  if (!p.uniqueVisualBrief) errors.push(`requiresImage item missing uniqueVisualBrief: ${p.slug}`);
}

const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");
if (indexed.length !== 64) errors.push(`Expected 64 Day-1 indexed (20%), found ${indexed.length}`);
if (vault.length !== 256) errors.push(`Expected 256 vault (80%), found ${vault.length}`);

for (const c of CLUSTERS) {
  const cIdx = indexed.filter((p) => p.cluster === c).length;
  if (cIdx < 3) errors.push(`Cluster ${c} has only ${cIdx} Day-1 articles (<3)`);
}

const seenSlugs = new Set();
const seenKw = new Set();
const seenTitles = new Set();
const seenMeta = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

for (const p of plan) {
  if (!/^[a-z0-9-]+$/.test(p.slug) || /\b202[0-9]\b/.test(p.slug)) {
    errors.push(`Bad slug format or year in slug: ${p.slug}`);
  }
  if (seenSlugs.has(p.slug)) errors.push(`Duplicate slug: ${p.slug}`);
  seenSlugs.add(p.slug);

  const kw = String(p.primaryKeyword || "").toLowerCase().trim();
  if (!kw || seenKw.has(kw)) errors.push(`Duplicate/empty primaryKeyword "${kw}" on ${p.slug}`);
  seenKw.add(kw);

  const t = String(p.title || "").toLowerCase().trim();
  if (!t || seenTitles.has(t)) errors.push(`Duplicate/empty title "${p.title}" on ${p.slug}`);
  seenTitles.add(t);

  const md = String(p.metaDescription || "").toLowerCase().trim();
  if (!md || seenMeta.has(md)) errors.push(`Duplicate/empty metaDescription on ${p.slug}`);
  seenMeta.add(md);

  if (!CLUSTERS.includes(p.cluster)) errors.push(`Unknown cluster ${p.cluster} on ${p.slug}`);

  for (const rel of p.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`${p.slug} references missing related slug ${rel}`);
    } else if (target.releaseAt > p.releaseAt) {
      errors.push(`${p.slug} (${p.releaseAt}) links to future vault ${rel} (${target.releaseAt})`);
    }
  }
}

const byDate = new Map();
for (const p of vault) {
  byDate.set(p.releaseAt, (byDate.get(p.releaseAt) || 0) + 1);
}
for (const [dt, cnt] of byDate.entries()) {
  if (cnt > 4) errors.push(`Drip spike on ${dt}: ${cnt} articles`);
}

console.log("=== SEO PLAN AUDIT (MiPinata.top) ===");
console.log(
  `Total: ${plan.length} | TX: ${tx.length} ${JSON.stringify(subtypeCounts)} | INFO: ${info.length}`
);
console.log(
  `Indexed Day-1: ${indexed.length} | Vault: ${vault.length} across ${byDate.size} days | Images: ${withImg.length}`
);

if (errors.length > 0) {
  console.error(`\nSEO PLAN AUDIT FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN AUDIT PASSED (0 errors).");
