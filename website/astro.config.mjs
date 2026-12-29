// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { existsSync, readFileSync } from "node:fs";
import sitemap from "@astrojs/sitemap";
import { inSitemap } from "./scripts/sitemap-rules.mjs";

import react from "@astrojs/react";

/** @param {string} path */
const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const changed = existsSync(new URL("./src/data/lastmod.json", import.meta.url)) ? json("./src/data/lastmod.json") : {};
// Our own photographs of each product, for Google Images. Illustrations and
// colour swatches are left out: they are not pictures of what we sell.
/** @param {string} path @param {string} site */
const photos = (path, site) => {
  const id = path.match(/^\/products\/([^/]+)\/$/)?.[1];
  if (!id) return [];
  const p = json(`./src/content/products/${id}.json`);
  const all = [p.image, ...(p.images ?? []).map((/** @type {{ src: string }} */ i) => i.src)];
  return [...new Set(all)].filter((src) => src.startsWith("/") && !/^\/media\/(illustrative|swatches)\//.test(src)).map((src) => ({ url: new URL(src, site).toString() }));
};

export default defineConfig({
  // One place to set the live domain. Set SITE_URL in the host's build
  // environment (Cloudflare Pages ▸ Settings ▸ Environment variables), or
  // replace the fallback below once the real domain is registered.
  // robots.txt and the sitemap are both generated from this value.
  site: process.env.SITE_URL ?? "https://elitebalaji.com",
  integrations: [
    sitemap({
      filter: (url) => inSitemap(new URL(url).pathname),
      serialize: (item) => {
        const { pathname, origin } = new URL(item.url);
        return { ...item, lastmod: changed[pathname]?.[1], img: photos(pathname, origin) };
      },
    }),
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});