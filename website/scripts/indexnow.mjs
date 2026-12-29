// Tell Bing (and through it Copilot, DuckDuckGo and others) which pages changed.
// Google does not take part; it uses the sitemap.
//
//   npm run indexnow              pages dated today in src/data/lastmod.json
//   npm run indexnow -- --all     every page in it
//
// Run it after the change is live. The key is public by design: it only shows
// that whoever sends the list also controls the site.
import { readFileSync } from "node:fs";
const HOST = "elitebalaji.com";
const KEY = "b7e41c0f9d2a4e6c8f35a1d07c92be64";
const dates = JSON.parse(readFileSync(new URL("../src/data/lastmod.json", import.meta.url), "utf8"));
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const urlList = Object.entries(dates).filter(([, [, date]]) => process.argv.includes("--all") || date === today).map(([path]) => `https://${HOST}${path}`);
if (!urlList.length) { console.log("nothing changed today"); process.exit(0); }
const live = await fetch(`https://${HOST}/${KEY}.txt`).then((r) => r.text()).catch(() => "");
if (live.trim() !== KEY) { console.error("the key file is not live yet"); process.exit(1); }
const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }) });
console.log(`${urlList.length} pages sent: HTTP ${r.status}`);
process.exit(r.ok ? 0 : 1);
