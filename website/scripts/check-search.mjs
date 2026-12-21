// Does site search find what customers type? Runs the real matching code over
// the built index: npm run build && node scripts/check-search.mjs
//
// Each line is [what they type, text the FIRST result must contain]. Spellings
// come from Search Console and from how the words sound; add to it when a
// real customer word finds nothing.
import { readFileSync } from "node:fs";
import { expandQuery, matchesQuery, fixSpelling, rankMatches } from "../src/lib/search-synonyms.ts";

const items = JSON.parse(readFileSync(new URL("../dist/search-index.json", import.meta.url), "utf8"));
// Same text both search boxes match against (search.astro, SearchOverlay.astro).
const text = (i) =>
  [i.name, i.hall === "Granite & Marbles" && i.category !== "Hall" ? "" : i.hall, i.category, i.finish, i.size, ...i.applications, ...i.colours, ...i.character, ...i.applicationTags]
    .join(" ")
    .toLowerCase();
const texts = new Map(items.map((i) => [i, text(i)]));
const search = (typed) => {
  const { query } = fixSpelling(typed, [...texts.values()]);
  const groups = expandQuery(query);
  return rankMatches(items.filter((i) => groups.length && matchesQuery(texts.get(i), groups)), query);
};

const FINDS = [
  ["kadappa", "kadappa"], ["kadapa", "kadappa"], ["cuddapah", "kadappa"], ["cudappah", "kadappa"], ["கடப்பா", "kadappa"],
  ["kota", "kota"], ["kotah stone", "kota"],
  ["grannite", "granite"], ["granite price in coimbatore", "granite"], ["கிரானைட்", "granite"],
  ["marbel", "marble"], ["blue sapphire", "blue sapphire"], ["kondagattu", "kondagattu"],
  ["athangudi", "athangudi"], ["attangudi", "athangudi"], ["chettinad tiles", "athangudi"],
  ["parking tiles", "parking"], ["elevation tiles", "elevation"], ["bathroom tiles", "bathroom"], ["vetrified tiles", "vitrified"], ["2x4", ""],
  ["wash basin", "basin"], ["sinks", "sink"], ["kichen sink", "kitchen sink"], ["toilet", "sanitaryware"], ["tap", "sanitaryware"],
  ["buddha", "buddha"], ["god tiles", "printed"], ["embossed", "printed"], ["adhesive", "adhesive"],
];
// Things we do not sell must say so, not be "corrected" into something we do.
const EMPTY = ["glass", "curtain", "plywood", "paint", "furniture", "zzqqxx"];

const wrong = [];
for (const [typed, want] of FINDS) {
  const first = search(typed)[0];
  if (!first || !first.name.toLowerCase().includes(want)) wrong.push(`"${typed}" -> ${first?.name ?? "nothing"}`);
}
for (const typed of EMPTY) {
  const first = search(typed)[0];
  if (first) wrong.push(`"${typed}" should find nothing, found ${first.name}`);
}
console.log(wrong.length ? `Search: ${wrong.join("; ")}` : `Search: ${FINDS.length + EMPTY.length} customer words answered correctly.`);
process.exit(wrong.length ? 1 : 0);
