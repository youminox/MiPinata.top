#!/usr/bin/env node
/**
 * Vault CLI for MiPinata.top (fuxion.site ISR model)
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const args = process.argv.slice(2);
const cmd = args[0] || "status";

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const todayIso = new Date().toISOString().slice(0, 10);

if (cmd === "status") {
  const indexed = plan.filter((p) => p.seoStatus === "indexed");
  const vault = plan.filter((p) => p.seoStatus === "vault");
  const unlockedVault = vault.filter((p) => p.releaseAt <= todayIso);
  const lockedVault = vault.filter((p) => p.releaseAt > todayIso);

  const byMonth = new Map();
  for (const item of vault) {
    const ym = item.releaseAt.slice(0, 7);
    byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
  }

  console.log("=== VAULT STATUS (MiPinata.top) ===");
  console.log(`Today: ${todayIso}`);
  console.log(`Total planned: ${plan.length}`);
  console.log(`Day-1 indexed: ${indexed.length} (${((indexed.length / plan.length) * 100).toFixed(1)}%)`);
  console.log(`Vault scheduled: ${vault.length} (${((vault.length / plan.length) * 100).toFixed(1)}%)`);
  console.log(`Currently active (indexed + unlocked): ${indexed.length + unlockedVault.length}`);
  console.log(`Still in vault (noindex, follow): ${lockedVault.length}`);
  console.log("\nMonthly release schedule (vault):");
  for (const [ym, cnt] of Array.from(byMonth.entries()).sort()) {
    console.log(`  ${ym}: ${cnt} artículos`);
  }
} else if (cmd === "release") {
  const countIdx = args.indexOf("--count");
  const count = countIdx >= 0 ? Number.parseInt(args[countIdx + 1] || "10", 10) : 10;
  const locked = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const item of locked) {
    item.seoStatus = "indexed";
    item.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }

  const compact = "[\n" + plan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n";
  fs.writeFileSync(PLAN_PATH, compact, "utf8");
  console.log(`Released ${locked.length} vault articles to indexed (${todayIso}). Run rebuild-article-index.mjs.`);
} else {
  console.log("Usage: node scripts/manage_vault.mjs [status | release --count N]");
}
