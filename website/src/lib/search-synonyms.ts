// Query understanding for /search/. Pure functions, no network, no AI.
//
// 1. Multi-word phrases are collapsed to one canonical token first
//    ("anti skid" -> "anti-skid", "wall hung" -> "wall-hung").
// 2. Each remaining term expands to alternatives; an item matches a term if
//    ANY alternative appears in its text. Every term must match (AND).
//
// Tamil / Tanglish: add entries to TERM_SYNONYMS below as the business
// confirms the words customers actually type (e.g. "tharai" = floor). The
// structure needs no code change.

const PHRASES: [RegExp, string][] = [
  [/\banti[\s-]?skid\b/g, "anti-skid"],
  [/\bwall[\s-]?hung\b/g, "wall-hung"],
  [/\bwall[\s-]?mounted\b/g, "wall-hung"],
  [/\btable[\s-]?top\b/g, "countertop"],
  [/\bcounter[\s-]?top\b/g, "countertop"],
  [/\bkitchen slab\b/g, "countertop"],
  [/\blarge[\s-]?format\b/g, "large-format"],
  [/\bsingle[\s-]?piece\b/g, "one-piece"],
  [/\bone[\s-]?piece\b/g, "one-piece"],
  [/\bhealth faucet\b/g, "health-faucet"],
  // Most basins are named "Art Basin" etc.; "wash" must not narrow them out.
  [/\bwash[\s-]?basins?\b/g, "basin"],
  [/\bmarble[\s-]?look\b/g, "marble"],
  [/\bdouble[\s-]?charge[d]?\b/g, "double-charge"],
  [/\bcar[\s-]?parking\b/g, "parking"],
  [/\bwood[\s-]?look\b/g, "wood"],
  [/\bpolished glazed vitrified\b/g, "pgvt"],
  [/\bglazed vitrified\b/g, "gvt"],
  [/\bstone[\s-]?look\b/g, "stone"],
  // Sizes: feet/inch shorthand -> millimetres. Order matters (longest first).
  [/\b(2\s?x\s?4|24\s?x\s?48)\b/g, "600x1200"],
  [/\b(4\s?x\s?2)\b/g, "600x1200"],
  [/\b(2\s?x\s?2|24\s?x\s?24)\b/g, "600x600"],
  [/\b(1\s?x\s?2|12\s?x\s?24)\b/g, "300x600"],
  [/\b(1\s?x\s?1|12\s?x\s?12)\b/g, "300x300"],
  [/\b(12\s?x\s?18)\b/g, "300x450"],
  [/\b(8\s?x\s?4|4\s?x\s?8)\b/g, "1200x2400"],
  [/\b(2\s?x\s?1\.?5|800\s?x\s?800)\b/g, "800x800"],
  [/(\d{3,4})\s?(?:x|\*|×|by)\s?(\d{3,4})\s?(?:mm)?/g, "$1x$2"],
];

const TERM_SYNONYMS: Record<string, string[]> = {
  tile: ["tile", "vitrified", "ceramic", "gvt", "pgvt", "porcelain"],
  tiles: ["tile", "vitrified", "ceramic", "gvt", "pgvt", "porcelain"],
  vitrified: ["vitrified", "gvt", "pgvt", "tile"],
  granite: ["granite"],
  marble: ["marble", "statuario", "carrara", "calacatta", "veined"],
  quartz: ["quartz", "engineered"],
  kota: ["kota"],
  // The town is spelled three ways; the catalogue uses "Kadappa".
  kadappa: ["kadappa", "cuddapah"],
  kadapa: ["kadappa", "cuddapah"],
  cuddapah: ["kadappa", "cuddapah"],
  athangudi: ["athangudi"],
  chettinad: ["chettinad", "athangudi"],
  toilet: ["wc", "ewc", "closet", "toilet"],
  commode: ["wc", "ewc", "closet", "toilet"],
  wc: ["wc", "ewc", "closet", "toilet"],
  basin: ["basin", "wash basin", "sink"],
  washbasin: ["basin", "wash basin"],
  sink: ["sink", "basin"],
  tap: ["tap", "faucet", "mixer", "fitting"],
  faucet: ["faucet", "tap", "mixer", "fitting"],
  bathroom: ["bathroom", "washroom", "bath", "toilet", "sanitary"],
  bath: ["bathroom", "washroom", "bath", "sanitary"],
  toilets: ["bathroom", "washroom", "toilet"],
  kitchen: ["kitchen", "countertop", "counter", "platform"],
  countertop: ["countertop", "counter", "worktop", "platform", "vanity"],
  floor: ["floor", "flooring"],
  flooring: ["floor", "flooring"],
  wall: ["wall", "cladding", "backsplash"],
  outdoor: ["outdoor", "exterior", "pathway", "driveway", "courtyard", "parking", "veranda"],
  exterior: ["outdoor", "exterior", "pathway", "driveway", "courtyard", "elevation", "facade"],
  elevation: ["elevation", "facade", "exterior", "cladding"],
  parking: ["parking", "driveway"],
  stairs: ["stair", "step"],
  staircase: ["stair", "step"],
  villa: ["floor", "flooring", "living"],
  living: ["living", "floor", "flooring"],
  "anti-skid": ["anti-skid", "anti skid", "matt", "outdoor", "parking"],
  matte: ["matt", "matte"],
  matt: ["matt", "matte"],
  glossy: ["gloss", "glossy", "polished"],
  shiny: ["gloss", "glossy", "polished"],
  black: ["black"],
  white: ["white"],
  grey: ["grey", "gray"],
  gray: ["grey", "gray"],
  gold: ["gold", "brown", "beige", "galaxy"],
  engraved: ["engrav", "cnc", "carv", "name board", "sculpture"],
  engraving: ["engrav", "cnc", "carv", "name board", "sculpture"],
  nameplate: ["name board", "engrav"],
  "wall-hung": ["wall-hung", "wall hung", "wall-mounted", "wall mounted"],
  "large-format": ["large format", "large-format", "1200", "1600", "2400", "slab"],
  gvt: ["gvt", "glazed vitrified", "vitrified"],
  pgvt: ["pgvt", "polished glazed", "glossy"],
  "double-charge": ["double charge", "double-charge", "vitrified"],
  wood: ["wood", "teak"],
  wooden: ["wood", "teak"],
  teak: ["teak", "wood"],
  teakwood: ["teak", "wood"],
  sandstone: ["sandstone"],
  stone: ["stone", "granite", "kota", "kadappa", "marble", "limestone"],
  ceramic: ["ceramic"],
  // Listed only so it is never "corrected" to gloss.
  glass: ["glass"],
  // Embossed / 3D prints are made to order under custom tile printing.
  embossed: ["embossed", "printed"],
  "3d": ["embossed", "printed"],
  photo: ["printed"],
  mural: ["mural", "printed"],
  // Deity murals are printed to order from any artwork.
  god: ["mural", "printed"],
  murugan: ["mural", "printed"],
  ganesha: ["mural", "printed"],
  vinayagar: ["mural", "printed"],
  // Tamil / Tanglish: seeded conservatively; extend as confirmed.
  tharai: ["floor", "flooring"],
  kal: ["stone", "granite", "kota", "kadappa"],
  // Tamil script. The catalogue itself is in English, so each Tamil word
  // maps onto the English words the products are described with.
  "டைல்ஸ்": ["tile", "vitrified", "ceramic"],
  "டைல்": ["tile", "vitrified", "ceramic"],
  "செராமிக்": ["ceramic"],
  "கிரானைட்": ["granite"],
  "மார்பிள்": ["marble"],
  "கடப்பா": ["kadappa", "cuddapah"],
  "கோட்டா": ["kota"],
  "கல்": ["stone", "granite", "kota", "kadappa"],
  "தரை": ["floor", "flooring"],
  "சுவர்": ["wall", "cladding", "backsplash"],
  "குளியலறை": ["bathroom", "washroom", "bath"],
  "சமையலறை": ["kitchen", "countertop", "counter"],
  "பேசின்": ["basin", "wash basin"],
  "சிங்க்": ["sink"],
  "குவார்ட்ஸ்": ["quartz", "engineered"],
  "அட்ஹெசிவ்": ["adhesive"],
};

// Also mood words ("luxury bathroom", "beautiful floor"): they describe taste,
// not a product attribute, so they must not filter results down to nothing.
const STOPWORDS = new Set(["for", "the", "a", "an", "and", "in", "of", "with", "my", "to", "type", "design", "designs", "best", "near", "me", "i", "want", "need", "something", "some", "luxury", "luxurious", "premium", "beautiful", "modern", "nice", "good", "new", "latest", "look", "looking",
  // Where and how to buy, not what: "granite price in coimbatore" means granite.
  "price", "prices", "rate", "rates", "cost", "shop", "shops", "store", "showroom", "dealer", "dealers", "supplier", "suppliers", "buy", "online", "available", "finish", "colour", "color",
  "coimbatore", "karamadai", "mettupalayam", "nilgiris", "india"]);

// Edit distance where swapping two neighbouring letters counts as one slip
// ("marbel"). Stops early once a word is further away than `max`.
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > max) return max + 1;
    before = prev;
    prev = row;
  }
  return prev[b.length];
}

// Spelling help. Only a word that appears nowhere in the catalogue is touched:
// it is swapped for the nearest word that does ("grannite" -> "granite"), one
// slip for short words and two for longer ones, and the caller says so on
// screen. Words we know, short words, sizes and Tamil script are left alone.
export function fixSpelling(raw: string, haystacks: string[]): { query: string; fixed: boolean } {
  let q = raw.toLowerCase().trim();
  for (const [re, rep] of PHRASES) q = q.replace(re, rep);
  const seen = new Map<string, number>();
  let fixed = false;
  const words = q.split(/\s+/).map((w) => {
    const singular = w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;
    if (!/^[a-z]{4,}$/.test(w) || STOPWORDS.has(w) || w in TERM_SYNONYMS || singular in TERM_SYNONYMS) return w;
    if (haystacks.some((h) => h.includes(singular))) return w;
    if (!seen.size) {
      for (const h of haystacks) for (const v of h.toLowerCase().match(/[a-z]{4,}/g) ?? []) seen.set(v, (seen.get(v) ?? 0) + 1);
      // A word we have synonyms for is the likelier meaning in a tie.
      for (const k of Object.keys(TERM_SYNONYMS)) if (/^[a-z]{4,}$/.test(k)) seen.set(k, (seen.get(k) ?? 0) + 1000);
    }
    const max = singular.length < 6 ? 1 : 2;
    let best = "";
    let bestD = max + 1;
    for (const [v, n] of seen) {
      // People rarely miss the first letter; insisting on it keeps guesses sane.
      if (v[0] !== singular[0]) continue;
      const d = distance(singular, v, max);
      if (d < bestD || (d === bestD && d <= max && n > (seen.get(best) ?? 0))) {
        best = v;
        bestD = d;
      }
    }
    if (!best || bestD > max) return w;
    fixed = true;
    return best;
  });
  return { query: fixed ? words.join(" ") : raw, fixed };
}

export function expandQuery(raw: string): string[][] {
  let q = raw.toLowerCase().trim();
  for (const [re, rep] of PHRASES) q = q.replace(re, rep);
  return q
    .split(/\s+/)
    // \p{M}: Tamil vowel signs and the pulli are combining marks; without
    // them "டைல்ஸ்" was cut down to a string that matched nothing.
    .map((t) => t.replace(/[^\p{L}\p{M}\p{N}x.-]/gu, ""))
    .filter((t) => t && !STOPWORDS.has(t))
    .map((t) => {
      // Plurals: "ceramics" must find "ceramic". Only ever widens a match.
      const singular = t.length > 3 && /[^s]s$/.test(t) ? t.slice(0, -1) : t;
      const base = TERM_SYNONYMS[t] ?? TERM_SYNONYMS[singular];
      const alts = new Set<string>([t, singular, ...(base ?? [])]);
      // "600x1200" should also match "600 x 1200" and "600 × 1200" in data.
      const size = t.match(/^(\d{3,4})x(\d{3,4})$/);
      if (size) {
        alts.add(`${size[1]} x ${size[2]}`);
        alts.add(`${size[1]}×${size[2]}`);
        alts.add(`${size[1]} × ${size[2]}`);
      }
      return [...alts];
    });
}

// Order for results that already match: the word in the product's own name
// first, then its category, so "marble" leads with marble slabs. A word
// counts from its start only: "kota" must not lead with "Akota Grey".
export function rankMatches<T extends { name: string; category: string }>(list: T[], query: string): T[] {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !STOPWORDS.has(w)).map((w) => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w));
  if (!words.length) return list;
  const starts = (text: string, w: string) => (" " + text.toLowerCase()).split(/[^\p{L}\p{M}\p{N}]+/u).some((t) => t.startsWith(w));
  const score = (i: T) => words.reduce((n, w) => n + (starts(i.name, w) ? 2 : 0) + (starts(i.category, w) ? 1 : 0), 0);
  return list
    .map((item, i) => ({ item, i, s: score(item) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.item);
}

export function matchesQuery(haystack: string, groups: string[][]): boolean {
  const h = haystack.toLowerCase();
  return groups.every((alts) => alts.some((a) => h.includes(a)));
}
