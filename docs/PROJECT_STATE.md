# Vicky / Elite Balaji — Current Project State

_Last updated: 2026-10-25 — health check after a month away; SEO scheduler made robust (timeouts, retries, hidden launch, exit codes, self-repairing history, no repeat proposals). Previous: 2026-09-24 — site live, SEO agent, 3D viewer. See `docs/DECISIONS.md`._


## 2026-12-29 (later) — finish demo rebuilt, lighter phones, search visibility
- `FinishDemo` (homepage and `/custom/`) replaces the three.js `StoneViewer`;
  React no longer loads on phones; 14 stone pages have their own facts and
  photo-led titles; sitemap has true dates and photos. Details:
  `docs/NEXT_SESSION.md` → "Move the light, speed and visibility".

## 2026-12-29 — New Year scene, showroom news, search research
- Date-driven seasonal layer that removes itself, new-showroom section on the
  homepage (**no opening date: not confirmed by the owner**), three searched-for answers added, demand research refreshed. Details:
  `docs/NEXT_SESSION.md` → "New Year scene, showroom opening".

## 2026-12-26 — readability and small-phone pass (LIVE `2482bc8`)
- Readable text colours, small-phone header, keyboard menu, lighter pages,
  Kadappa page answers its main search, longer retries for the SEO jobs, 0
  build-tool advisories. Details: `docs/NEXT_SESSION.md` → "Readability and
  small-phone pass".

## 2026-12-21 — quality check (LIVE, commit `248853f`)
- Preflight 27/27; GitHub check green on Linux (first time since late
  September); Cloudflare branch preview built on Node 22.24.0 and passed 22
  phone/desktop customer journeys; live recrawl: 213 pages, no broken links.
- Fixed: CI that never reached the website tests, build-tool advisories,
  search that found nothing for common spellings, stretched light viewer,
  Cloudflare email rewriting, developer notes in page source, build-date
  "Last updated". Details: `docs/NEXT_SESSION.md` → "Quality check".

## 2026-10-25 (evening) — ceramic tiles section (LIVE)

- Owner: ceramic is in stock but can't be photographed yet; the site had no
  ceramic category at all and searching "ceramics" returned 0.
- Six category records in the Tiles hall (`ceramic-*.json`): floor,
  anti-skid floor, bathroom wall, kitchen wall, highlighter/décor, elevation.
  No sizes or brands claimed. Images are AI-generated (FLUX.1-Krea-dev on HF
  ZeroGPU; Qwen-Image Space was broken) in `/media/illustrative/`, so every
  card shows "Illustrative image". **Replace with real showroom photos as
  soon as they can be taken** (new filenames — /media is cached 30 days).
- `/ceramic-tiles-coimbatore/` landing page (guides can now name a
  `heroProduct`), linked from the floor, wall and bathroom tile pages.
- Search: plurals match ("ceramics" → 35 results); Tamil vowel signs no
  longer stripped; Tamil words mapped (டைல்ஸ் → 54 results).
- Preflight 24/24 on 145 pages.

## 2026-10-25 (later) — search-driven website pass, Tamil pages, cleanup (LIVE)

- Phone hero visible at once; hero down to 2 buttons; `seoTitle` /
  `seoDescription` on halls + products written from real queries; contact
  page retitled; Athangudi page states the tiles are BEJ's ceramic series;
  showroom strip (directions/call/WhatsApp) on hall + landing pages.
- Tamil: `/ta/` + `/ta/halls/<id>/` ×8, hreflang pairs, header switch,
  self-hosted Noto Sans Tamil on Tamil pages only. 138 pages built.
- Removed Email agent and Laya classifier (`docs/DECISIONS.md`).
- Verified: preflight 24/24 (Playwright on every page incl. Tamil, at
  1920/1366/375), Vicky tests 31/31, checked in the browser at phone and
  desktop widths.

## 2026-10-25 — health check; scheduler made robust

- Verified: live site, preflight 24/24, Vicky tests 31/31, Search Console
  reachable, history 2026-09-20 → 10-23 complete (34 days with data).
- Fixed in `agents/seo/`: 60 s request timeout; transient-network retry
  (3×, 120 s); `daily` repairs the last 10 days; stdout forced to UTF-8
  (weekly job had never completed); proposals deduplicated across runs.
- `scripts/run_job.cmd` passes the exit code through; tasks launch via hidden
  PowerShell (`scripts/install_schedule.py`, re-registered 2026-10-25).
  Verified end-to-end with the exact scheduled command line.
- Not verified: an actual Task Scheduler trigger firing (Task Scheduler
  cannot launch from inside the Claude session) — check
  `vicky_data/state/logs/schedule.log` after the next 07:30.

## 2026-09-24 — LIVE; SEO agent running; paused for another project

**Live:** https://elitebalaji.com (Cloudflare Pages from `main`). Canonical =
apex. Search Console verified as `sc-domain:elitebalaji.com`, sitemap read
2026-09-22 with 0 errors. First real traffic: 41 impressions / 4 clicks on
09-20, 25 / 1 on 09-21; homepage averages position 2.5. Product snippets
report "invalid" by design — no prices are published, so Product rich
results cannot validate; not a penalty.

**Verified numbers:** 129 pages, 89 products, 14 landing pages, preflight
24/24, Vicky tests 24/24. Live-measured vs The Tile Bros on a phone: 4.9 s vs
19.2 s load, 1.5 MB vs 11.6 MB.

**Website, this period**
- Header: edge to edge, emblem in the corner, taglines hang below the name so
  "Elite Balaji" sits on the menu's line at every width. qa.mjs now renders
  1920 and fails on any brand/nav overlap.
- Catalogue: Bath Spaces naming; Blue Sapphire (was Black Pearl; 301 kept);
  real photos on all five cards; Emerald Gold replaced as
  `marble-emerald-gold-slab.jpg`.
- _(Replaced 2026-12-29 by `FinishDemo`, no three.js.)_ `StoneViewer` — three.js, our own slab photos, the visitor drags the light.
  181 KB gz, lazy-loaded, skipped under reduced motion.
- `data-sheen` cursor highlight on stone imagery; spotlight retuned warm.
- Landing pages all scoped by hall; check-content enforces it and fails
  pages that select nothing. Checks also added for `-720` thumbnails.
- Applications grouped by material type.

**Vicky, this period**
- `vicky_store.py` + `vicky_data/` (config tracked, state gitignored);
  Operations panel in the dashboard.
- `agents/seo/` — daily snapshot, health check, weekly opportunities with
  evidence chains and provenance; approvals only. CLI
  `python -m agents.seo`. 60 days backfilled. Tasks registered in Task
  Scheduler (`\Vicky\seo-daily` 07:30, `seo-health` 07:40,
  `seo-opportunities` Mon 08:00) — **execution unverified**.
- `lead_agent.py` Maps scraping is concurrent (4 pages) with images, media
  and fonts blocked.
- `agents/classify.py` — rule classifiers first, Laya only where they abstain.
- MCP servers: playwright, searchconsole-mcp (service account
  `vicky-agent@vicky-agent-508408.iam.gserviceaccount.com`, Restricted in
  GSC), comfy-mcp (absolute exe path), hf-mcp-server (anonymous),
  ltx-video, ltx-video-official.

**Not done / blocked** — see NEXT_SESSION "Blocked" and "Known issues".

## 2026-09-17 — ready to launch on elitebalaji.com

- 129 pages, 89 products. Astro 7.3.3, 0 npm vulnerabilities, fonts
  self-hosted, `npm run preflight` 23/23 with the real domain, CI workflow in
  place. Not pushed or deployed yet (awaiting go-ahead).
- Operating model, roles, migration and launch procedure:
  `docs/OPERATIONS_PLAN.md`. Market demand vs catalogue:
  `docs/MARKET_WINNING_PRODUCTS.md`.

## 2026-09-16 (evening) — snapshot (commit `2390a2e`)

- **129 pages, 89 products, 390 media files.** `npm run preflight` = 20/20
  with a domain set. Not deployed, not pushed.
- Added today: the two wash basin catalogues (25 series, 192 photos, prices
  stripped), security headers + preflight gate + SEO meta pass, security /
  legal / launch-QA / data-architecture docs, 14 local search landing pages,
  the premium floating action dial, and free site measurement booking.
- Waiting on: the domain, supplier photo permission, the two 0-byte PDFs.

## 2026-09-16 (morning) — end-of-day snapshot (latest commit `a5510e9`, main, not pushed, not deployed)

- **Site:** 89 pages, 64 products. Checks passing: astro check shows 0
  errors, `npm run qa` finds 0 problems across 89 pages at 2 viewports, and
  `npm run qa:experience` passes.
- **Built since the last snapshot:**
  - **Catalogue:**
    - Quartz sinks (3), plus a stainless steel sink.
    - 15 illustrative images replace every stock product photo.
    - Black Gold and Emerald Gold statement marbles (illustrative) on /marble/.
  - **Interaction layer:**
    - Scroll-converging fixed header with an engraved-gold wordmark.
    - Animated Products panel and full-height drawer.
    - Choreographed hero.
    - Material worlds that expand on hover.
    - Enquiry drawer (`[data-enquire]`), search overlay, contextual WhatsApp
      CTA.
    - Save-flight animation and compare tray.
    - Granite slab stage.
    - Custom stonecraft step counter.
    - Material Match live count.
    - Production-ready `AmbientVideo` and `src/lib/video-zones.ts` (all zones
      empty).
  - **QA tooling:** Playwright installed locally; `scripts/qa.mjs`,
    `scripts/experience.mjs` and `scripts/shots.mjs`.
- **Image generation:** Runway 0 credits, Higgsfield 0 credits (free plans).
  More images need a paid plan or real client photos.
- **Launch blockers:** unchanged (see below and `docs/NEXT_SESSION.md`).

## 2026-09-15 — Project Maharaja: real client assets, granite and stonecraft hero categories

- **Content from real client material:**
  - 40 client photos imported (granite stock, white slabs, stonecraft work),
    plus forwarded references kept as labelled ideas.
  - 9 granite products on real photos; 2 white-marble products on real
    white slabs.
  - Kota stock photos replaced by labelled colour swatches.
- **New and rebuilt:**
  - `/granite/`, Custom Stonecraft, gallery (with provenance labels) and the
    12-section homepage.
  - Material Match guide, quote form and search synonyms.
  - An architects & builders section on Resources.
- **Pages:** 67. Full detail is in `docs/DECISIONS.md` (top) and
  `docs/MAHARAJA_AUDIT.md`.

## 2026-09-15 — client's exact logo in header; art direction started

The header badge is now the client's own emblem image
(`public/media/brand/logo-emblem-240.png`), not an SVG placeholder. The only
changes are crop, scale, and the outer teal made transparent; the user
approved it. `docs/ART_DIRECTION.md` was created after feedback that the
Kota Stone images (generic Unsplash) are inaccurate. No images have been
replaced yet, and no generation API is connected.

## 2026-09-15 — VISUAL_AUDIT_V2.md phase 2: stat bar, category strip, hero warmth/position

Finished the rest of `VISUAL_AUDIT_V2.md`'s implementation order (phase 1
was commit `f778785`). All changes are in `website/src/pages/index.astro`:
- One consolidated dark stat/CTA bar (5 real facts + CTA, dividers)
  replaces the two separate facts/stat bars.
- Category cards are taller, with a descriptor line that reuses each
  flagship hall's existing tagline.
- The hero swatch strip was removed. It duplicated the category strip's
  photos.
- The hero overlay is lighter and the photo opacity higher, for warmth.
- The hero text is bottom-weighted, and the hero is sized to viewport minus
  header so the feature row stays above the fold.

Bug found and fixed in QA: `min-h-screen` combined with bottom-aligned text
pushed the feature row below the fold, and the right-side panel ended up
under the floating enquiry button.

Verified: `astro check` 0 errors, `astro build` 58 pages. Browser QA at
1280x800 and 375x812: no console errors, no horizontal overflow. The browser
tool's screenshot sometimes left out the hero text right after GSAP ran.
DOM hit-testing confirmed the text was really there, and a later screenshot
showed it.

## 2026-09-13 — homepage/Tiles hero no longer Athangudi; Quartz + Sanitaryware get honest sourcing layers (commit `26ae9d2`)

Client feedback (with a reference image) that the site still reads as
"Athangudi-themed" was correct: the homepage hero background was literally
an Athangudi product photo, credited as such in the hero's own caption —
the 2026-09-12 "de-emphasis" pass had only shortened homepage copy, never
touched the actual identity image. Rebuilt the homepage hero photo-free
(dark charcoal/gold editorial treatment, real facts only — founded 2012, 8
halls, Karamadai/Coimbatore — explicitly not the fabricated-sounding
statistics shown in the client's reference image; see
`docs/CLIENT_PREFERENCES.md` and `docs/DECISIONS.md` for the full
reasoning), plus a 6-image swatch strip spanning tiles/granite/stone/
quartz/sanitaryware. Tiles hall hero changed from one Athangudi photo to a
2x2 grid of 4 distinct real brands. Also extended the `stone-varieties.ts`
"ask us to source" honest reference layer (previously Natural Stone only)
to Quartz (Surfaces world page) and Sanitaryware (own hall section),
addressing feedback that most of the earlier supplied product list wasn't
reflected anywhere outside Natural Stone. Softened (not removed) the "mood
photography, not actual stock" hero disclaimer wording/styling on halls
without real photos. `astro check`/`astro build` clean; browser-QA on
desktop and mobile. A "searchbar doesn't work" report could not be
reproduced (typing, filtering and result counts all worked in testing) —
flagged back to the user for more detail rather than guessed at further.

## 2026-09-13 — Athangudi catalogue depth: all 8 real colourways, product galleries, CollectionPage SEO (commits `9d5e92c`, `956ac8e`)

Client/brief pressure was "empty spaces, entire product list and catalogues
aren't there" — the fix was mining real, already-approved source material
that was sitting unused, not inventing anything. `website/catalogue_extract/
Athangudi_Series_/` (a genuine BEJ Ceramic catalogue render cache, approved
2026-09-10) turned out to contain 8 distinct real colourway/pattern variants;
only 1 (Petal Red) had ever been turned into a product record. Cropped the
other 7 (Blossom Grey/Yellow/Terracotta, Palace Verde, Floral Earth,
Heritage Kolam, Heritage Red) from the source page renders with `ffmpeg`,
verified each against its source page, and added them as real `products`
records (`website/src/content/products/athangudi-*.json`).

While doing this, found the same catalogue's packing-details page (real
thickness/qty-per-box/coverage/weight specs) and Varmora.com research
(reference-only, not copied) both pointed at the same missing schema
fields. Extended the `products` schema (`src/content.config.ts`) with an
optional multi-image `images` gallery and 4 optional real spec fields, and
updated `src/pages/products/[id].astro` to render a thumbnail-swap gallery
(plain JS, no framework) and a spec grid when present. Petal Red's record
was backfilled with its existing real lifestyle/hero photos into the new
gallery field.

Also closed a gap flagged in the 2026-09-12 reset report: hall and
material-world pages had no structured data beyond the sitewide
LocalBusiness block. Added `CollectionPage` + `BreadcrumbList` JSON-LD to
both, mirroring the pattern already used on product pages.

**Not done this pass** (explicitly deferred, real follow-up opportunity):
`catalogue_extract/GC_COIMBATORE/` has 10 more real, currently-unused SKU
codes for the existing single "Adoration Ceramica" product; 5 more
catalogue folders (`HOME_CENTER_-_COIMBATORE`, `HOME_CENTRE_..._MOROCAN_...`,
`LEVERPOOL_15`, `_20_SONEX_...`, `12x18-wall_tiles`, `GC_TILES_COIMBATORE_LLP`)
haven't been mined for additional real SKU depth at all.

`astro check` + `astro build` verified clean after both commits; browser-QA
passed on desktop and mobile (gallery click-to-swap, spec grid, search
index auto-picking up new products via existing facet derivation, no
console errors on home/search/hall/product pages).

## 2026-09-12 — real React Bits components on homepage (commit `0083ba2`)

Client sent a reference video; the library shown was identified as React
Bits (reactbits.dev). Installed `@astrojs/react` + `react`/`react-dom` and
fetched the actual upstream source for `Magnet` and `SpotlightCard` via
GitHub's raw registry JSON (not an approximation) — see attribution headers
in `src/components/react-bits/`. Wired `Magnet` into the hero CTA and
`SpotlightCard` into the 3 material-world panels on the homepage. Verified
working via real OS-level mouse interaction (synthetic `mouseenter`/
`mouseleave` DOM events don't trigger React's synthetic handlers and gave a
false "not working" reading during automated testing — see
`docs/DECISIONS.md`). Vanilla GSAP equivalents are kept for catalogue-scale
card grids so they don't each hydrate a React island.

## 2026-09-12 — stone-variety reference layer + Athangudi de-emphasis (commit `7150b40`)

Client feedback: category pages feel empty, "entire product list isn't
there," and the site over-indexes on the Athangudi tile line as its visual
identity. A large "MASTER PRODUCT LIST" (hundreds of generic Indian stone-
industry trade names) was supplied to fix the first — treated as a taxonomy/
demand-research input, **not** as confirmed stock (see `docs/DECISIONS.md`
for the fabrication-risk reasoning). Real market research (sources below)
prioritized a curated subset into `website/src/lib/stone-varieties.ts`,
rendered on `/materials/natural-stone/` as an honest "commonly sourced —
ask us to confirm" layer, clearly separated from confirmed real stock.
Granite/Marble/Limestone show real stock first (Limestone already has 4
real products — Kota + Kadappa); Quartzite/Onyx/Travertine/Sandstone/Slate
are labeled "Sourced on request," zero real photography, no invented
products. Tiles & Ceramics world page got an equivalent sizes/finishes
reference strip.

Homepage: the full-viewport Athangudi section was reduced to a compact
one-line mention; hero subcopy broadened to the full material range.

**Also surfaced:** this site has never been deployed anywhere — no domain,
no hosting connected (same blocked item since project start). Client
complaints of "no animation, boring font" are almost certainly about
something other than this actual build (verified extensively working,
GSAP motion + Cormorant Garamond/Outfit type confirmed live) — most likely
they've never seen the real site. **This should be resolved before more
design feedback is acted on** — see "Next actions."

Research sources: [Stone Galleria — popular granite colors](https://www.stonegalleria.in/10-most-popular-granite-colors/), [Quality Marble India — top granite countertops](https://qualitymarbleindia.com/blog/top-15-granite-countertops-colors-in-india/), [Stonevault — Indian granite export colors](https://www.stonevault.in/top-10-indian-granite-colors-that-are-dominating-the-export-market/), [Moglix — marble companies/types](https://business.moglix.com/blogs/top-10-best-marble-companies-in-india-2026-types-applications-and-prices), [Mordor Intelligence — India ceramic tiles market](https://www.mordorintelligence.com/industry-reports/india-ceramic-tiles-market), [MarkWide Research — India ceramic tiles 2026-2036](https://markwideresearch.com/india-ceramic-tiles-market).

## 2026-09-12 — data architecture: canonical schema, agent-ready structure (commit `ce20076`)

Prompted by an explicit "this website is part of a larger AI business
system" direction (future marketing agents + a "Vicky" executive
orchestrator, not built now, but the website shouldn't need rebuilding to
support them later). Changes:

- `tileProducts`/`materialProducts` collections merged into one canonical
  `products` collection (`kind: "tile" | "material"`) — one record now
  powers the catalogue card, search/filters, product detail page, related-
  product ranking, and structured data. No product content changed in
  substance, only its shape; all 22 real products carried over unchanged.
- New `services` collection replaces the `additionalServices` arrays that
  were inlined on hall JSON files — capabilities are now directly
  queryable records instead of something every consumer had to flatMap
  out of `halls`. Custom Tile Printing given a proper `"tile-printing"`
  category and a `capabilities` field left empty pending client
  verification (not fabricated).
- New `lib/material-worlds.ts` — single source of truth for hall groupings,
  now shared by `SiteHeader`, the homepage, and the new landing pages
  instead of three separate hardcoded copies.
- New `/materials/[world]/` landing pages (Natural Stone, Tiles & Ceramics,
  Surfaces) — the item deferred from the previous UX pass. Hero → explore
  by colour → featured halls → full catalogue for that world →
  applications → related worlds → sourcing CTA.
- Removed the Three.js tile viewer and its dependencies per explicit
  instruction (it sat too close to the "no fake 3D objects" rule from the
  UI/UX brief).
- Added `Product` + `BreadcrumbList` JSON-LD to product pages. No `offers`
  block — this site has no real prices to publish, and incomplete Offer
  markup is worse than none.
- Verified: `astro check` 0 errors, `astro build` 42 pages (was 39, +3 for
  the material-world routes), browser-QA'd desktop + mobile, all JSON-LD
  blocks confirmed valid JSON, all 30 catalogue items (22 products + 8
  halls) still present in the search index.
- Full rationale in `docs/DECISIONS.md`; technical detail in
  `docs/WEBSITE_ARCHITECTURE.md` §3.

## 2026-09-12 — UI/UX redesign: material-first discovery (commit `bc9cf42`)

Nav rebuilt into a "Materials" mega-menu (Natural Stone / Tiles & Ceramics /
Surfaces / Also stocked), regrouping the 8 real halls by shopping intent
instead of listing them flat. Homepage rebuilt around a DISCOVER → EXPLORE →
FILTER flow: 3 large material-world panels replace the old 4-tile grid, and
a new Filter section deep-links into `/search/` via real facet values.
`search.astro` now accepts `material`/`colour`/`look`/`application` URL
params for pre-filtered deep links. Hall pages gained an "Explore by colour"
swatch strip (real derived colours) and a sourcing CTA. Product pages
redesigned around a large mat-backed `object-contain` image (switched from
an initial `object-cover` attempt after QA caught it cropping/blanking real
swatch-card photos that have genuine white borders baked in). Custom page
gained a "Material → Design → Fabrication → Finish → Installation" process
strip. Full detail and rationale in `docs/DECISIONS.md`. Build-verified,
browser-QA'd desktop + mobile. **Not done:** true intermediate "material
world" landing pages (Natural Stone/Tiles & Ceramics/Surfaces currently link
straight to their flagship hall) — a reasonable next step once there's more
real content per group to justify a dedicated page.

## 2026-09-12 — motion system + 3D viewer + consistency fixes

- Added GSAP + ScrollTrigger (`website/src/scripts/motion-gsap.ts`, wired via
  `BaseLayout.astro`) replacing the previous vanilla-JS scroll parallax:
  hero entrance, coordinated staggered reveals (`data-gsap-stagger`, used on
  the homepage material grid, hall product/service grids, and the Custom page
  cards), and a layered "living heritage" Athangudi section (real photo +
  decorative quatrefoil pattern layer + content, each drifting at a different
  rate, `data-gsap-heritage`). Gated the same way the pre-existing reveal
  system is: CSS only pre-hides `[data-gsap-hero]`/`[data-gsap-stagger]`
  children once a synchronous inline script confirms JS is running AND the
  user allows motion (`js-motion-ready` class) — content is never stuck
  invisible if a script fails to load.
- **Real bug found and fixed during QA**: `gsap.from()` was used initially,
  which auto-detects the tween's end state from each element's *current*
  computed CSS — but the CSS pre-hide already set `opacity: 0` before GSAP
  ran, so it animated 0 → 0 and content stayed permanently invisible. Fixed
  by switching to `gsap.fromTo()` with explicit end values everywhere.
- Added `MaterialViewer3D.astro`: a lazy-loaded (dynamic `import("three")`,
  tree-shaken named imports, ~132KB gzip, only fetched on the Tiles hall
  page) rotating 3D viewer mapping the real, already-verified Athangudi
  Petal Red swatch photo onto a simple tile mesh. Drag-to-rotate, idle
  auto-spin suppressed under `prefers-reduced-motion`, falls back to the
  static `<img>` if WebGL/texture loading fails.
- Custom & Fabrication page (`custom.astro`) restyled with icon-badged
  capability cards; same 4 real services as before (Custom Photo-Printing on
  Tiles, CNC Granite Engraving, Handcrafted Inlay Slabs, Sculptures & Name
  Boards) — no new capabilities invented.
- Fixed leftover `bottle`-green Tailwind classes in `about.astro`,
  `contact.astro`, `privacy.astro`, `terms.astro`, `404.astro`,
  `halls/index.astro`, and `SiteFooter.astro` — these were missed by the
  2026-09-12 terracotta/charcoal palette migration, which only touched the
  homepage and hall detail page at the time.
- Fixed two more em-dashes that survived the earlier sitewide cleanup
  (`dc65952`) because they lived in a JS string literal (`search.astro`
  error text) and a meta-description template literal
  (`products/[id].astro`), not in template markup — the original grep only
  checked rendered text nodes.
- Verified: `astro check` (0 errors) and `astro build` (39 pages) both clean;
  browser QA at desktop (588×415) and mobile (375×812) — hero/stagger/
  heritage transforms confirmed genuinely dynamic via direct DOM/transform
  measurement (not just visual screenshot, which had known compositing
  glitches in this session's tooling — see below); CTAs click-tested; no
  console errors on home, Tiles hall, Granite & Marbles hall, or Custom.
- Committed as `d23f6ef` (consistency fixes) and `35ecc4f` (motion/3D/custom).
- **Known cost, disclosed not hidden**: GSAP+ScrollTrigger now loads on
  every page (~46KB gzip, was ~0KB with the vanilla approach it replaced).
  This was an explicit user choice (approved adding GSAP + Three.js over
  keeping the vanilla approach) after being told the tradeoff plainly.

## 2026-09-12 — strategic direction update (planning stage, not yet implemented)

The user sent a "PLAN UPDATE" message repositioning the site from a small
static catalogue toward a "living digital showroom": large/expandable
data-driven product catalogue (10 → 500+ products without redesign),
multi-axis discovery (by material/colour/look/application), product
relationships, a dedicated "can't find it? we can source it" experience,
custom fabrication as a major site section, and a luxury-stone-website-tier
visual/interaction standard. The message explicitly asks for a concise
implementation plan before any implementation, and states a master product
list will be supplied separately — **do not fabricate products/categories to
make the catalogue look bigger in the meantime.** See `docs/DECISIONS.md`
for the plan itself and what is/isn't blocked on that product list.

**Phase 1 implemented same day (commit `410b78e`)** — the parts that don't
need the master list: `website/src/lib/facets.ts` derives colour/character/
application tags from already-real fields (pure function, nothing invented,
nothing hand-tagged); `/search/` rebuilt into a real faceted discovery page
(Material/Colour/Look/Application pills + text search, all combinable)
against the current real ~30-item catalogue; product "related items" ranked
by shared derived facets; a "can't find it? we can source it" WhatsApp CTA
on the zero-results state; Custom & Fabrication elevated to a real homepage
section. All build-verified and browser-QA'd (desktop, facet combinations,
zero-results state, click-through). **Still blocked:** the actual 500-product
catalogue content, and the exact colour/look taxonomy at scale — both need
the master product list, not more code.

## Website optimization pass (2026-09-11)

Following a design/technical brief the user relayed (sourced from an
external LLM, not a documented Elite Balaji conversation), Claude made
targeted changes to the existing Astro site — no rewrite. See
`docs/DECISIONS.md` for full reasoning on each; summary:

- Palette rebalanced green-dominant (terracotta/mustard demoted to secondary
  accents). Still a working assumption, not confirmed client preference.
- `business.email` added (user-confirmed real) and surfaced in the footer,
  About, Contact, JSON-LD, and new "Request Email Quote" `mailto:` CTAs
  alongside every WhatsApp/Call CTA (the brief's "no prices, always an
  enquiry trigger" rule).
- All 7 non-Tiles halls now show verified stock photography (each image was
  opened and visually checked, not trusted from search-result order —
  several initial picks were wrong, e.g. a mountain landscape mistagged
  "granite," and were caught and replaced) with a visible "Mood photography
  — not actual stock" disclosure, plus 2 structured product cards per hall
  using only generic category/finish language and a mandatory
  "representative style, confirm with our team" disclaimer — no invented
  specific origin/provenance claims, per this project's no-fabrication rule.
- Google Maps embedded on About + Contact, deliberately as an address-only
  query rather than a business-name search, after a business-name query was
  found (by actually loading it) to resolve to unrelated nearby businesses.
- Minor real fixes: anchor-scroll landing under the sticky header on the
  homepage "Enter showroom" link, nav wrapping at in-between viewport widths.
- No dropdown nav or product-gallery tabs exist in this codebase (the relayed
  brief assumed they did) — nothing to fix there; noted to the user rather
  than fabricating features to match the brief's assumptions.

## Expanded vision (stated 2026-09-11 — planning stage only)

The user has stated a larger ambition beyond the original phased plan: Vicky
should eventually run as a JARVIS-style assistant reachable across the
client's (the business owner's) own devices, automating his requirements and
preferences, with an auto-updating shared "brain" in the backend (context/
preferences that update themselves over time rather than being manually
re-entered). This is a **stated goal, not a decision** — no architecture for
it exists yet. The user asked for a comprehensive planning prompt to run
through an external LLM before any of this is built; see
`docs/EXTERNAL_PLANNING_PROMPT.md` for the prompt itself. When the user
brings back a plan from that external session, treat it as input to review
and reconcile with `docs/DECISIONS.md`, not as something to implement blind.
Do not start building cross-device/always-on infrastructure until that
review happens.

## Project objective

Vicky is a multi-agent automation system for Elite Balaji Stones & Ceramics
(Karamadai, Coimbatore, since 2012) — a granite/marble/tile/sanitaryware
wholesale + laying business. An executive agent routes commands across a
council of specialist agents; a Streamlit dashboard is the temporary control
surface; a public static website is the "virtual showroom" that Marketing/SEO/
Email agents will eventually consume. Locked build order (`.cursorrules`):
Scraper → Website → Marketing+SEO → Executive personality → Final interface.
We are inside Phase 2 (Website).

## Current architecture

- `app.py` — Streamlit dashboard (temporary workbench), routes to
  `agents/vicky_executive.py`.
- `shared_memory.py` — Google Sheets I/O + `.cursorrules` loader. Live shared
  state layer for the agent council.
- `lead_agent.py` + `agents/scraper_agent.py` — working Google Maps/Search
  scraper. Not touched this session.
- `agents/seo_agent.py` — live, writes to `SEO_Audits` sheet.
- `agents/marketing_agent.py`, `agents/email_agent.py` — intentional stubs,
  gated on the website being live and reachable at a public URL.
- `website/` — **rebuilt this session** into an Astro 5 + TypeScript +
  Tailwind v4 static site. This is the only part of the repo that changed
  today.

## Current website stack

- Astro 5 (`astro@^5.6.1`), static output mode, no SSR.
- TypeScript (`astro check` for typechecking, strict tsconfig).
- Tailwind CSS v4 via `@tailwindcss/vite` (CSS-first `@theme` tokens, no
  separate `tailwind.config.js`).
- `@astrojs/sitemap` for `sitemap-index.xml`.
- `sharp` installed (for `astro:assets` image optimization) but not yet wired
  into every image — most images are plain `<img>` served from `public/media/`.
- No client-side JS framework (no React/Vue/Svelte). Two small `is:inline`
  scripts: mobile-menu toggle, and the contact-form WhatsApp-link builder.
- Node.js 24 LTS installed on this machine via winget (was not present
  before this session).

## Completed work (verified, not assumed)

- Deleted the old static shell (`index.html`, `css/showroom.css`,
  `halls/*.html` — 3 of which were empty files) and replaced it with the
  Astro site described above.
- Two Zod-validated content collections: `halls` (8 entries) and
  `tileProducts` (7 entries), defined in `website/src/content.config.ts`.
- Design system in `website/src/styles/global.css` (`@theme` tokens):
  terracotta/mustard/bottle-green/warm-ivory palette, derived by actually
  rendering the Athangudi-Series supplier PDF and sampling its colours —
  not guessed. Cormorant Garamond (display) + Outfit (UI) typefaces.
- Pages implemented and build-verified: `/`, `/halls/`, `/halls/[slug]/`
  (×8), `/about/`, `/contact/`, `/404`. 13 static pages total in the build
  output.
- Tiles hall has a real 7-series product grid, each entry sourced from an
  actual page image in `website/catalogue_extract/` with an honest source
  caption (brand/catalogue name) — see `website/src/content/tile-products/`.
- The other 7 halls (Granite & Marbles, Kota Stone, Kadappa, Sanitaryware,
  Adhesive & Accessories, Quartz, Laying Works) use the `MaterialField`
  component (colour + CSS texture pattern) instead of stock photography,
  since no real photos exist for them yet.
- WhatsApp-first enquiry flow: floating enquiry bar (product-aware message),
  per-hall/per-product "Ask for trade rate" links, and a `/contact/` form
  that builds a `wa.me` deep link client-side (no backend, no data leaves
  the browser).
- SEO: per-page title/description, Open Graph + Twitter meta, canonical URLs,
  `HomeAndConstructionBusiness` JSON-LD (name/address/phone/founding date/
  area served) in `website/src/components/Seo.astro`, sitemap + robots.txt.
- Mobile-first responsive nav: full nav at `lg:`, hamburger + slide-down
  panel below it (all 8 halls + About + Contact). Verified at 375/768/1280.
- Accessibility basics: skip-to-content link, `:focus-visible` rings,
  semantic landmarks, `prefers-reduced-motion` support, alt text describing
  actual image content (not keyword-stuffed).
- Fixed a real bug found during QA: `MaterialField`'s hero usage had two
  conflicting Tailwind `position` utilities on the same element (`relative`
  from the component's own base class + `absolute` passed in from the
  caller), which silently broke full-bleed rendering into a 50/50 split
  with the page background showing through. Fixed by wrapping the component
  in an external positioning `<div>` instead of passing a conflicting class.
  Documented in `docs/WEBSITE_ARCHITECTURE.md` §5 so it isn't reintroduced.
- git repository initialized for the whole project (none existed before this
  session). Two commits so far (see `git log`). No remote configured yet.
- `.env.example` created with safe variable names only.

## Current routes

| Route | Source | Notes |
|---|---|---|
| `/` | `src/pages/index.astro` | Homepage — hero, brand story, showroom index, USPs, service area, CTA |
| `/halls/` | `src/pages/halls/index.astro` | Grid of all 8 halls |
| `/halls/tiles/` | `src/pages/halls/[slug].astro` | Real product grid (7 series) |
| `/halls/granite-marbles/` | `src/pages/halls/[slug].astro` | Placeholder (`MaterialField`) |
| `/halls/kota-stone/` | `src/pages/halls/[slug].astro` | Placeholder |
| `/halls/kadappa/` | `src/pages/halls/[slug].astro` | Placeholder |
| `/halls/sanitaryware/` | `src/pages/halls/[slug].astro` | Placeholder |
| `/halls/adhesive/` | `src/pages/halls/[slug].astro` | Placeholder |
| `/halls/quartz/` | `src/pages/halls/[slug].astro` | Placeholder |
| `/halls/laying-works/` | `src/pages/halls/[slug].astro` | Placeholder |
| `/about/` | `src/pages/about.astro` | Business facts, what we supply, service area |
| `/contact/` | `src/pages/contact.astro` | Phone/address + WhatsApp-building enquiry form |
| `/404` | `src/pages/404.astro` | Not-found page |

## Current components

- `BaseLayout.astro` — HTML shell, fonts, `Seo`, `SiteHeader`/`SiteFooter`/`EnquiryBar`.
- `Seo.astro` — meta/OG/Twitter/canonical/JSON-LD.
- `SiteHeader.astro` — sticky nav, desktop (`lg:`) + mobile hamburger menu.
- `SiteFooter.astro` — address/phone/WhatsApp/service-hub list.
- `EnquiryBar.astro` — floating WhatsApp CTA, accepts a custom message.
- `MaterialField.astro` — colour/texture placeholder panel for halls without
  real photography (see the position-conflict gotcha above and in the
  architecture doc before editing this one).

## Current content/data

- `website/src/content/halls/*.json` — one file per hall: name, tagline,
  intro copy, applications, `hasRealContent` flag, `materialColor`/
  `materialTexture` for the placeholder look.
- `website/src/content/tile-products/*.json` — 7 real tile series entries,
  each traceable to a specific catalogue page image.
- `website/src/lib/business.ts` — single source of truth for phone, address,
  contact person, tagline, service hubs, partner brands, USPs. All values
  trace back to `.cursorrules` / the business card.
- Schemas for both collections: `website/src/content.config.ts`.

## Current assets

- `website/public/media/tiles/<series-slug>/*.jpg` — **real** catalogue
  images, copied from `website/catalogue_extract/` (crops chosen by hand
  after visually reviewing each source PDF page).
- `website/public/media/brand/business-card.jpg` — real business card scan.
- `website/catalogues/` — source PDF drop zone (not web-served).
- `website/catalogue_extract/` — raw page-render cache from
  `scripts/extract_catalogues.py` (the source of the images copied into
  `public/media/`). Kept as the extraction cache, not itself served.
- No real photography exists yet for granite, marble, kota stone, kadappa,
  sanitaryware, adhesive/accessories, quartz, or laying works. As of
  2026-09-11 those halls show verified, individually-checked Unsplash stock
  photography (hotlinked, not downloaded) with a visible "Mood photography —
  not actual stock" disclosure, instead of the earlier `MaterialField`
  colour/texture placeholder. `MaterialField` itself is untouched and still
  used as a fallback if a hall's `heroImage` is ever cleared.
- `website/src/content/material-products/*.json` — 15 generic product-style
  entries across the 7 non-Tiles halls, each with a mandatory disclaimer
  ("Representative style — confirm exact stock, size and finish with our
  team") and no invented specific origin/provenance claims. See
  `docs/DECISIONS.md` "Stock photography for the 7 non-Tiles halls."

## Current agents

Unchanged this session. `agents/vicky_executive.py` routes intents (scrape/
optimize/seo/marketing/email/status/chat); `marketing_agent.py` and
`email_agent.py` remain deliberate stubs that report "waiting for Phase 2
website" — they do NOT yet read anything from the new website, because the
website is not live/public yet. Wiring that read-path is future work, not
started.

## Known issues

- None currently open in the website itself — `astro check` and
  `astro build` both pass clean as of this checkpoint, and the position-
  conflict bug (see above) was found and fixed this session.
- `astro.config.mjs`'s `site` value and `public/robots.txt`'s sitemap URL
  both use a placeholder hostname (`elitebalaji.example.in`) — cosmetic
  until a real domain exists, but must be updated together when it does.

## Temporary decisions

- The 7 non-tile halls intentionally show verified stock photography plus
  generic-only product cards, clearly disclosed as mood imagery — this is a
  deliberate stand-in, not a bug, and should be replaced hall-by-hall with
  real photography and real product data as it arrives (see
  `docs/WEBSITE_ARCHITECTURE.md` §3 and `docs/DECISIONS.md` "Stock
  photography for the 7 non-Tiles halls" for the exact steps and rationale).
- The contact form has no backend — it only builds a `wa.me` link
  client-side. This was a deliberate zero-budget, zero-backend choice, not
  an oversight.
- `website/catalogue_extract/` is kept as a cache/reference rather than
  deleted, in case more images need to be pulled from those same catalogues
  later.

## Blocked items

- **Real photography** for 7 of 8 halls — needs the client (Elite Balaji) to
  supply photos or approve a shoot. Nothing on the code side is blocking this.
- **Domain + hosting** — no domain purchased, no hosting connected. Cloudflare
  Pages is recommended (free tier) in `docs/WEBSITE_ARCHITECTURE.md` §8, but
  this needs a decision + possibly a domain purchase, which requires explicit
  go-ahead before spending money.
- **GitHub remote** — none exists. Needs either `gh auth login` in this
  environment or the user creating a repo and giving the remote URL.
- **Client design/content feedback** — none has been given yet. See
  `docs/CLIENT_PREFERENCES.md` (created this session, all sections pending).
- **Google Sheets integration is currently BROKEN (regression, 2026-09-12).**
  `google_creds.json` was swapped to a new service account
  (`vicky-agent@vicky-agent-508408.iam.gserviceaccount.com`) as part of the
  planned account migration. Verified by actually attempting
  `gc.open_by_key(...)` against the live sheet: it fails with a 403 because
  the Google Sheets API is not enabled on the new Cloud project
  (`vicky-agent-508408` / project number `529561488217`). Two things must
  happen before the scraper/shared_memory Sheets integration works again:
  1. Enable the Google Sheets API (and Drive API) for project
     `vicky-agent-508408` in Google Cloud Console.
  2. Share the target spreadsheet with
     `vicky-agent@vicky-agent-508408.iam.gserviceaccount.com` as an Editor
     (exactly like sharing a Google Doc with another person) — not yet
     verified, since the API-enablement error blocked testing this.
  The previous working service account's key content was not backed up
  before the overwrite — if you need to revert, generate a fresh key for
  the old service account in Cloud Console rather than looking for the old
  `google_creds.json` here.

## Next actions

**P0 — must do first**
- **Deploy this build somewhere the client can actually open it** (even a
  free `*.pages.dev`/`*.netlify.app` subdomain is enough for now — see §8 of
  `WEBSITE_ARCHITECTURE.md`). As of 2026-09-12 this site has never been
  deployed anywhere; every round of "client feedback" so far has arrived
  without the client having a live link. That makes feedback like "boring,
  no animation" impossible to act on reliably — the actual build has
  working GSAP motion and a deliberate serif/sans type pairing, verified
  repeatedly in-browser. Get a real URL in front of the client before
  reworking visual direction again on secondhand description.
- Get client sign-off/feedback on the current design direction (colours,
  layout, tone) before investing further polish — see `CLIENT_PREFERENCES.md`.
- Decide whether to proceed with a domain/hosting purchase or stay on a free
  subdomain for an initial soft-launch.

**P1 — important**
- Source real photography for at least Granite & Marbles and Sanitaryware
  (the two categories most likely to convert enquiries).
- Set up the GitHub remote so history isn't only local.

**P2 — later**
- Wire `astro:assets` image optimization for the tile catalogue images
  (currently served as plain `<img>` from `public/media/`).
- Consider a filterable/searchable catalogue view once there are enough real
  products across halls to warrant it (would be the first real "island" of
  client-side interactivity).

**P3 — optional**
- Partner brand logos (currently just a text list) if the client can supply
  usable logo files.
- A projects/portfolio hall once real project photos exist.

## Do NOT redo

- Do not re-evaluate Astro vs. static HTML vs. another framework — this was
  decided with the user this session (see `docs/DECISIONS.md`).
- Do not re-ask whether the 8 extracted tile catalogues are legitimate Elite
  Balaji content — the user confirmed this explicitly this session (see
  `docs/DECISIONS.md` and the `feedback-no-fabrication` memory entry).
- Do not rebuild the design system from scratch — the Athangudi-derived
  palette in `global.css` was deliberately sampled from the real source PDF,
  not guessed, and should be extended, not replaced, absent new client
  direction in `CLIENT_PREFERENCES.md`.
- Do not re-fix the `MaterialField` position bug — it's already fixed; if a
  similar visual glitch reappears, re-read §5 of the architecture doc first.
