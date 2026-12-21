import { getCollection, type CollectionEntry } from "astro:content";
import { imageBadge } from "./image-badge";

// Landing-page data now lives in src/content/guides/*.json (one file per
// page, schema-validated). This module only loads and orders it, and turns
// the stored pattern into a RegExp at build time.
export type Guide = CollectionEntry<"guides">;

export async function loadGuides(): Promise<Guide[]> {
  const guides = await getCollection("guides");
  return guides.sort((a, b) => a.data.h1.localeCompare(b.data.h1));
}

export function guideMatcher(guide: Guide): RegExp {
  return new RegExp(guide.data.match.pattern, guide.data.match.flags);
}

type Product = CollectionEntry<"products">;

// The products a landing page shows, in the order given.
export function guideProducts(guide: Guide, products: Product[]): Product[] {
  const { halls, kind } = guide.data.match;
  const matcher = guideMatcher(guide);
  return products.filter((p) => {
    if (halls && !halls.includes(p.data.hallId)) return false;
    if (kind && p.data.kind !== kind) return false;
    return matcher.test(
      [p.data.name, p.data.category, p.data.finish, p.data.size, p.data.series, p.data.imageAlt, ...p.data.applications].filter(Boolean).join(" ")
    );
  });
}

// Its opening picture: the first real (non-illustrative) product photo, so
// each page opens with material we actually hold.
export function guideHero(guide: Guide, matches: Product[]): Product | undefined {
  return (guide.data.heroProduct ? matches.find((p) => p.id === guide.data.heroProduct) : undefined) ?? matches.find((p) => !imageBadge(p.data.image)) ?? matches[0];
}
