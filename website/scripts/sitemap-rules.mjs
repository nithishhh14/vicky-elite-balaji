// What the sitemap leaves out, shared by astro.config.mjs and preflight.
//
// 2026-12-29: Google had read only 122 of 213 listed pages. Black Galaxy, both
// Kadappa slabs and the printed murals were among those it had never opened,
// while 64 near-identical glossy tile designs stood in the same queue. The
// designs stay on the site, open to Google, and linked from
// /glossy-tiles-coimbatore/; the sitemap just stops asking for them first.
const DESIGNS = /^\/products\/glossy-/;
// Tools, not content: these carry noindex.
export const NOINDEX = ["/search/", "/shortlist/"];
export const inSitemap = (path) => !NOINDEX.includes(path) && !DESIGNS.test(path);
