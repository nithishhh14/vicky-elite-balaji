// Compact WebP copies of card and hero images, under public/media/_t/.
// Run after adding images: node scripts/make-thumbs.mjs
// Pages fall back to the original when a copy is missing, so forgetting this
// costs speed, never a broken image. Existing copies are left alone: /media
// is cached for 30 days and changed artwork ships under a new filename.
import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const PUB = "public";
const wanted = new Set();
for (const dir of ["products", "halls"]) {
  for (const f of readdirSync(`src/content/${dir}`)) {
    const d = JSON.parse(readFileSync(`src/content/${dir}/${f}`, "utf8"));
    [d.image, d.heroImage, ...(d.images ?? []).map((i) => i.src)].filter(Boolean).forEach((s) => wanted.add(s));
  }
}
for (const m of readFileSync("src/lib/media-library.ts", "utf8").matchAll(/"thumb": "([^"]+)"/g)) wanted.add(m[1]);
for (const root of ["src/pages", "src/lib"]) {
  for (const f of readdirSync(root, { recursive: true }).filter((f) => /\.(astro|ts)$/.test(f)))
    for (const m of readFileSync(join(root, f), "utf8").matchAll(/["'`](\/media\/[^"'`$ ]+\.(?:jpe?g|png))["'`]/g)) wanted.add(m[1]);
}
let made = 0, before = 0, after = 0;
for (const src of wanted) {
  if (!src.startsWith("/media/") || src.startsWith("/media/brand/") || !existsSync(PUB + src)) continue;
  const out = PUB + src.replace("/media/", "/media/_t/").replace(/\.\w+$/, ".webp");
  if (existsSync(out)) continue;
  mkdirSync(dirname(out), { recursive: true });
  const buf = readFileSync(PUB + src);
  const info = await sharp(buf).rotate().resize({ width: 720, withoutEnlargement: true }).webp({ quality: 74 }).toFile(out);
  made++; before += buf.length; after += info.size;
}
console.log(`${made} made, ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
