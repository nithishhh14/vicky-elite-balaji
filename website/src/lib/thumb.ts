// Compact WebP copy of an image (made by scripts/make-thumbs.mjs), for use as
// srcset. `src` keeps pointing at the original, so image search and the
// illustrative-label checks still see the real file. Returns undefined when
// there is no copy: the original is then used.
import { existsSync } from "node:fs";
import { join } from "node:path";

/** Cards and thumbnails: always the compact copy. */
export const thumb = (src: string) => {
  const t = src.replace("/media/", "/media/_t/").replace(/\.\w+$/, ".webp");
  return src.startsWith("/media/") && existsSync(join(process.cwd(), "public", t)) ? t : undefined;
};

/** Full-width heroes: compact on phones, original on large screens. */
export const heroSet = (src: string) => {
  const t = thumb(src);
  return t ? { srcset: `${t} 720w, ${src} 1400w`, sizes: "(max-width: 767px) 60vw, 100vw" } : {};
};
