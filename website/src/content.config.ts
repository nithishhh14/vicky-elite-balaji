import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const halls = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/halls" }),
  schema: z.object({
    name: z.string(),
    order: z.number(),
    tagline: z.string(),
    intro: z.string(),
    heroImage: z.string(),
    heroAlt: z.string(),
    hasRealContent: z.boolean(),
    materialColor: z.string(),
    materialTexture: z.enum(["stone", "ceramic", "cement", "porcelain"]),
    applications: z.array(z.string()),
    enquiryNote: z.string(),
    // Optional search-result copy, written from real Search Console queries
    // when the generated "Name in Coimbatore" isn't what people type. The
    // title is used whole (no brand suffix is added), so it carries its own.
    seoTitle: z.string().max(65).optional(),
    seoDescription: z.string().min(50).max(160).optional(),
    // Tamil version of this hall's page (/ta/halls/<id>/). A translation of
    // the English fields above, never new claims. Product names stay in
    // English on purpose: that is how they are printed on boxes and bills.
    ta: z.object({
      name: z.string(),
      tagline: z.string(),
      intro: z.string(),
      applications: z.array(z.string()),
      enquiryNote: z.string(),
      seoTitle: z.string().max(65),
      seoDescription: z.string().min(50).max(160),
    }).strict().optional(),
  }).strict(),
});

// Canonical product record. One shape for every real product across every
// hall (tile or material), so one record powers the catalogue card, search/
// filters, the product detail page, related-product ranking, structured
// data, and any future marketing/agent consumer -- instead of maintaining
// two differently-shaped collections that had to be branched on everywhere
// they were used.
const products = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/products" }),
  schema: z.object({
    kind: z.enum(["tile", "material"]),
    hallId: z.string(),
    name: z.string(),
    brand: z.string().optional(),
    series: z.string().optional(),
    code: z.string().optional(),
    category: z.string().optional(),
    size: z.string().optional(),
    finish: z.string(),
    // Optional: sorting falls back to name, so a new record never has to
    // hunt for a free number and two records can safely share one.
    order: z.number().default(999),
    applications: z.array(z.string()),
    image: z.string(),
    imageAlt: z.string(),
    // Additional real photos (texture close-up, lifestyle/application shots,
    // alternate angles). Optional -- most products still have exactly one
    // verified image; `image`/`imageAlt` above always remains the primary/
    // fallback shot so nothing breaks for products without a gallery.
    images: z.array(z.object({ src: z.string(), alt: z.string() })).optional(),
    sourceCatalogue: z.string().optional(),
    note: z.string().optional(),
    // "About this stone": general facts about the variety and how to choose
    // it. Only what can be checked; never a claim about the origin, price or
    // stock of our own slab.
    about: z.array(z.string()).optional(),
    // Real packing/technical spec fields, sourced from the actual supplier
    // catalogue (e.g. BEJ Ceramic's packing-details page) -- left absent
    // wherever that page wasn't part of the verified source material.
    thickness: z.string().optional(),
    qtyPerBox: z.string().optional(),
    coverageArea: z.string().optional(),
    weight: z.string().optional(),
    // Optional search-result copy, written from real Search Console queries
    // when the generated "Name in Coimbatore" isn't what people type. The
    // title is used whole (no brand suffix is added), so it carries its own.
    seoTitle: z.string().max(65).optional(),
    seoDescription: z.string().min(50).max(160).optional(),
  }).strict(),
});

// Bespoke/made-to-order capabilities (CNC engraving, tile printing, inlay,
// sculptures...). Previously an inline array on each hall's JSON, which
// forced every consumer to flatMap across all halls just to find them. A
// dedicated collection makes each capability directly addressable and
// leaves room for real, verified sub-capabilities later without another
// data migration -- see "capabilities" below, left empty until confirmed.
const services = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/services" }),
  schema: z.object({
    hallId: z.string(),
    name: z.string(),
    category: z.string(),
    description: z.string(),
    capabilities: z.array(z.string()).optional(),
    order: z.number().default(999),
  }).strict(),
});

// Local search landing pages ("Floor Tiles in Coimbatore"). Data, not code:
// a new page is one JSON file here, validated like every other record. The
// filename is the URL slug and must end in -coimbatore (see src/pages/[guide].astro).
const guides = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/guides" }),
  schema: z.object({
    h1: z.string(),
    title: z.string().max(65),
    description: z.string().min(50).max(160),
    eyebrow: z.string(),
    intro: z.array(z.string()).min(1),
    // Which real products belong on the page. `pattern` is a regular
    // expression matched against each product's own fields.
    match: z.object({
      pattern: z.string(),
      flags: z.string().default("i"),
      halls: z.array(z.string()).optional(),
      kind: z.enum(["tile", "material"]).optional(),
    }).strict(),
    choose: z.array(z.object({ title: z.string(), detail: z.string() }).strict()).min(1),
    faq: z.array(z.object({ q: z.string(), a: z.string() }).strict()).min(1),
    related: z.array(z.string()),
    enquiry: z.string(),
    // Product whose image heads the page. Optional: by default the first
    // matched product with a real photo is used.
    heroProduct: z.string().optional(),
    // How many matched products the page lists (default 12). A whole
    // collection page sets it high enough to show every design.
    limit: z.number().int().positive().optional(),
  }).strict(),
});

export const collections = { halls, products, services, guides };
