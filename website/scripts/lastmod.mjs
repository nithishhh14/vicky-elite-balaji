// When did each page's content last change? Written to src/data/lastmod.json,
// which astro.config.mjs puts in the sitemap.
//
//   npm run lastmod            after a build: update the dates that changed
//   node scripts/lastmod.mjs --check    exit 1 if a changed page has an old date
//
// Google uses these dates only while they are true, so they come from a
// fingerprint of the page itself (title, description, main text, pictures),
// not from the build time. "Find similar" is left out: it shifts whenever any
// other product does.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { inSitemap } from "./sitemap-rules.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(ROOT, "dist");
const FILE = join(ROOT, "src/data/lastmod.json");
const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // India

const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : n === "index.html" ? [p] : []; });
const fingerprint = (html) => {
  const main = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "").replace(/<section id="similar"[\s\S]*?<\/section>/, "").replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, "");
  const pictures = [...main.matchAll(/<img[^>]*?\ssrc="([^"]+)"/g)].map((m) => m[1]).join(" ");
  const head = [/<title>([^<]*)/, /name="description" content="([^"]*)/].map((r) => html.match(r)?.[1]).join("|");
  return createHash("sha1").update(head + main.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") + pictures).digest("hex").slice(0, 10);
};

const now = {};
const changed = [];
for (const f of walk(DIST).sort()) {
  const path = "/" + relative(DIST, f).split(sep).join("/").replace(/index\.html$/, "");
  if (!inSitemap(path)) continue;
  const print = fingerprint(readFileSync(f, "utf8"));
  const same = old[path]?.[0] === print;
  now[path] = same ? old[path] : [print, today];
  if (!same) changed.push(path);
}

if (process.argv.includes("--check")) {
  // A page changed today and already dated today is fine; an older date is not.
  console.log(changed.length ? `${changed.length} pages changed since their date was written (run npm run lastmod): ${changed.slice(0, 4).join(", ")}` : `${Object.keys(now).length} page dates match their content`);
  process.exit(changed.length ? 1 : 0);
}
mkdirSync(join(ROOT, "src/data"), { recursive: true });
writeFileSync(FILE, "{\n" + Object.entries(now).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
console.log(`${changed.length} of ${Object.keys(now).length} pages dated ${today}`);
