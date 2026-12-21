import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { loadGuides, guideProducts, guideHero } from "../lib/guides";
import { byOrder } from "../lib/order";
import { sanitarywareCategories } from "../lib/stone-varieties";
import { deriveColours, deriveCharacterTags, deriveApplicationTags } from "../lib/facets";

// Build-time search index over the real product dataset only — no invented
// entries. Consumed client-side by /search/. Facet fields (colours,
// character, applicationTags) are derived from the same real fields shown
// on the product page itself, not entered separately — see src/lib/facets.ts.
export const GET: APIRoute = async () => {
  const halls = await getCollection("halls");
  const hallName = (id: string) => halls.find((h) => h.id === id)?.data.name ?? id;

  const products = (await getCollection("products")).map((p) => ({
    id: p.id,
    url: `/products/${p.id}/`,
    name: p.data.name,
    hall: hallName(p.data.hallId),
    category: p.data.brand ?? p.data.category ?? "",
    finish: p.data.finish,
    size: p.data.size ?? "",
    applications: p.data.applications,
    image: p.data.image,
    colours: deriveColours(p.data.name, p.data.finish, p.data.imageAlt),
    character: deriveCharacterTags(p.data.name, p.data.finish, p.data.imageAlt),
    applicationTags: deriveApplicationTags(p.data.applications),
  }));

  const hallEntries = halls.map((h) => ({
    id: h.id,
    url: `/halls/${h.id}/`,
    name: h.data.name,
    hall: h.data.name,
    category: "Hall",
    finish: "",
    size: "",
    // The sanitaryware hall also presents closets, taps and showers, which
    // have no product pages of their own; without these words a search for
    // "tap" or "toilet" found nothing.
    applications:
      h.id === "sanitaryware"
        ? [...h.data.applications, ...sanitarywareCategories.flatMap((c) => [c.label, c.blurb, ...c.varieties.map((v) => v.name)])]
        : h.data.applications,
    image: h.data.heroImage || "",
    colours: [] as string[],
    character: [] as string[],
    applicationTags: deriveApplicationTags(h.data.applications),
  }));

  // Real made-to-order capabilities (services collection) and the two
  // editorial category pages, so "engraved stone" or "name plate" finds them.
  const serviceEntries = (await getCollection("services")).map((s) => ({
    id: `service-${s.id}`,
    url: "/custom/",
    name: s.data.name,
    hall: "Custom Stonecraft",
    category: "Made to order",
    finish: "",
    size: "",
    applications: [s.data.description],
    image: "/media/client/stonecraft/engraved-rose-granite-720.jpg",
    colours: [] as string[],
    character: ["handcrafted"],
    applicationTags: deriveApplicationTags([s.data.description]),
  }));

  const pageEntries = [
    {
      id: "page-custom-stonecraft",
      url: "/custom/",
      name: "Custom Stonecraft",
      hall: "Custom Stonecraft",
      category: "Our work",
      finish: "Engraved, polished",
      size: "",
      applications: ["Engraved name plates and welcome signs", "Tulsi madams and pooja units", "Granite dining tables, outdoor table sets and garden benches", "Temple and decorative stone work", "CNC engraving"],
      image: "/media/client/stonecraft/tulsi-madam-engraved-black-720.jpg",
      colours: ["black", "grey", "red", "white"],
      character: ["handcrafted"],
      applicationTags: ["exterior"],
    },
    {
      id: "page-granite",
      url: "/granite/",
      name: "Granite slabs",
      hall: "Granite & Marbles",
      category: "Natural granite slab",
      finish: "Polished, leathered, honed, flamed",
      size: "",
      applications: ["Kitchen countertops", "Islands", "Staircases", "Flooring", "Wall cladding", "Vanity tops", "Window sills", "Commercial surfaces"],
      image: "/media/client/granite/black-galaxy-slabs-720.jpg",
      colours: ["black", "brown", "grey"],
      character: ["polished"],
      applicationTags: ["kitchen", "countertop", "staircase", "flooring", "walls", "commercial"],
    },
  ];

  // The "<material> in Coimbatore" pages: real answers to "parking tiles" or
  // "elevation tiles", which no single product is named after.
  const all = (await getCollection("products")).sort(byOrder);
  const guideEntries = (await loadGuides()).map((g) => {
    const hero = guideHero(g, guideProducts(g, all));
    return {
      id: `guide-${g.id}`,
      url: `/${g.id}/`,
      name: g.data.h1,
      hall: hallName(g.data.match.halls?.[0] ?? hero?.data.hallId ?? "tiles"),
      category: "Buying guide",
      finish: "",
      size: "",
      applications: [g.data.eyebrow],
      image: hero?.data.image ?? "",
      colours: [] as string[],
      character: [] as string[],
      applicationTags: [] as string[],
    };
  });

  const items = [...products, ...hallEntries, ...serviceEntries, ...pageEntries, ...guideEntries];
  return new Response(JSON.stringify(items), { headers: { "Content-Type": "application/json" } });
};
