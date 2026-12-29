#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiPinata.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `mipinata-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mipinata-images";
const TOKEN = process.env.MIPINATA_IMG_TOKEN || "mipinata-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm editorial eye-level lifestyle framing across a sunlit birthday dessert table",
  "50mm three-quarter low-angle shot highlighting hanging crepe-paper fringes against leafy garden foliage",
  "85mm shallow depth-of-field macro detail showing pleated tissue paper, satin ribbons, and colorful treats",
  "60-degree overhead flat-lay arranged neatly on a light birch dining table",
  "45-degree diagonal interior framing capturing an organic matte balloon garland and tableware",
  "wide horizontal sunlit backyard celebration angle with natural soft bokeh behind the party setup",
  "clean studio-lit tabletop three-quarter view emphasizing sturdy kraft favor boxes and colorful ribbons",
  "tight editorial still life on a woven linen tablecloth showcasing layered cupcake stands and eco plates",
  "dynamic slightly upward patio view focusing on floating iridescent soap bubbles and festive decor",
  "warm sunlit conservatory perspective framing a kids craft workshop table with water-based face paints and masks",
];

const LIGHTINGS = [
  "crisp warm morning window sunlight casting soft natural shadows across pale linen",
  "golden late-afternoon backyard sunbeams glowing through tissue fringes and latex balloons",
  "bright diffused overcast daylight providing clean true-to-life pastel tones without harsh glare",
  "airy sunlit Scandinavian living room illumination with gentle bouncing window highlights",
  "dappled outdoor garden light filtering through tree leaves onto a festive picnic table",
  "soft bright conservatory skylight highlighting subtle metallic foil accents and paper textures",
  "clean natural midday patio shade with vibrant color fidelity and gentle rim light",
];

const SETTINGS = [
  "bright modern Spanish family patio with warm terracotta floor tiles and potted olive plants",
  "sunlit backyard lawn prepared for an outdoor children's birthday party with wooden pergola",
  "minimalist sunlit dining room with light oak table and soft cream plaster walls",
  "cozy garden terrace with natural linen tablecloth and soft botanical greenery blurred behind",
  "modern playroom corner styled with warm neutral walls and curated birthday backdrop",
  "bright sunlit kitchen island organized for assembling birthday party favor bags",
  "cheerful covered porch overlooking a green garden ready for a weekend birthday celebration",
  "airy contemporary studio loft with pale travertine surface and soft daylight curtains",
  "family park picnic setup on a woven cotton blanket under gentle afternoon shade",
  "bright creative craft studio table with tidy wooden organizers and party supplies",
];

const PALETTES = [
  "warm cream, crimson berry, cobalt blue, and golden ochre accents",
  "sage green, warm terracotta, butter yellow, and matte cream latex",
  "soft lavender, blush rose, champagne gold, and crisp white paper",
  "emerald jungle green, sunny mustard, warm kraft brown, and deep forest tones",
  "vibrant rainbow primary tones balanced against clean natural birch wood",
  "deep midnight navy, metallic silver starlight, and soft sky blue",
  "peach coral, mint pastel, warm sand, and matte pearl accents",
  "turquoise ocean aqua, lilac shimmer, soft buttercream, and crisp kraft beige",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-mipinata-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`API error for ${item.slug}: ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const meta = await compressUnderLimit(rawBuf, outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedList.findIndex((u) => u.slug === item.slug);
  if (existingIdx >= 0) usedList[existingIdx] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp -> ${(meta.bytes / 1024).toFixed(1)} KB (${meta.width}x${meta.height}, q=${meta.quality})`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan requests ${requiredItems.length} images > cap ${MAX_TOTAL_IMAGES}`);
  }

  const usedList = loadUsedPrompts();

  if (args.includes("--all-required")) {
    for (let i = 0; i < requiredItems.length; i++) {
      await generateOne(requiredItems[i], i, usedList);
    }
    console.log(`\nDone. Total WebP images on disk: ${countExistingImages()}/${MAX_TOTAL_IMAGES}`);
    return;
  }

  const slugIdx = args.indexOf("--slug");
  if (slugIdx >= 0 && args[slugIdx + 1]) {
    const slug = args[slugIdx + 1];
    const idx = requiredItems.findIndex((p) => p.slug === slug);
    if (idx < 0) throw new Error(`Slug ${slug} is not in the 20 requiresImage=true list.`);
    await generateOne(requiredItems[idx], idx, usedList);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs [--slug <slug> | --all-required]");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
