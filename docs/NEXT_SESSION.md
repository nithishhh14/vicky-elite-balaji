# START HERE

## Resumed 2026-10-25 — health check after a month away

**Verdict: website healthy; the SEO scheduler was broken in four ways, now fixed.**

- **Website:** live, `/`, sitemap, robots, 301s, security headers all fine.
  Preflight 24/24. No website code changed today.
- **Search Console (real data, 2026-09-20 → 10-23):** 52 clicks, 1,549
  impressions, avg position ~13.5, weekly impressions climbing 41 → ~340.
  Strongest: `/athangudi-tiles-coimbatore/` (pos ~9), kota stone, kondagattu
  granite, kadappa "near me" queries — all sitting just off page one.
- **Scheduler — what was wrong, all fixed and tested (31 tests):**
  1. Network calls had **no timeout** (httplib2 default) → runs at wake hung
     forever. Now 60 s (`sources.REQUEST_TIMEOUT`).
  2. Runs fired **before Wi-Fi** was up → TransportError. Now retried 3×,
     2 min apart (`__main__._with_retry`).
  3. **Visible console window** got closed → 12 of 27 runs killed mid-way.
     Tasks now launch through hidden PowerShell (re-registered).
  4. `run_job.cmd` **swallowed the exit code** → Task Scheduler showed 0 for
     failures. Now `exit /b %RC%`.
  5. **Weekly job had never finished**: cp1252 stdout crashed on "→" when
     redirected to the log. stdout is now UTF-8.
  6. Early snapshots stored **zeros that stayed wrong**. `daily` now repairs
     the last 10 days (missing/empty days, plus the 3 still settling).
  7. Weekly job **re-filed the same proposals** every run. Now keyed by
     subject (`Opportunity.key`); pending/approved never re-filed, rejected
     ones can return after 28 days.
- **History recovered:** 34 days with data, none missing since the site first
  appeared in Google.
- **Approvals:** 7 pending SEO proposals (kadappa hall page 139 impressions
  / 0 clicks, floor/kitchen-sink/bathroom/wall/elevation tile pages,
  "athangudi tiles in coimbatore" at 8.8). 5 duplicates from a crashed run
  were closed as rejected with a note.
- **MCPs:** all connected in the desktop app, including **comfy-mcp** (the
  CLI's `claude mcp list` reports a -32022 protocol error for it, but the
  server answers fine inside sessions — cosmetic CLI probe issue). ComfyUI
  itself is not running (RTX 3050, 4 GB VRAM).
- **Untracked:** `AGENTS.md` (Codex copy of CLAUDE.md — will drift) and
  `.codex/` (MCP mirror, no secrets). Left as-is.

### Website pass from search data (merged to `main`, LIVE 2026-10-25)
Commit `2a39162`, preflight 24/24, checked at phone and desktop widths.
- Phone hero visible at once (was blank ~2.6 s); hero down to 2 buttons.
- `seoTitle`/`seoDescription` (optional) on halls + products; 8 halls,
  Kondagattu and Somany SEF-666 written for the real queries. Contact page
  retitled. Product snippets keep "Karamadai showroom" inside 160 chars.
- Athangudi page now says the tiles are BEJ's ceramic Athangudi Series,
  not handmade cement tiles.
- `VisitStrip.astro`: directions / call / WhatsApp under the header of
  every hall and landing page.
- Tamil pages: `/ta/` + 8 hall pages, hreflang-paired with English,
  தமிழ் / English switch in the header. **Ask the client (or any native
  reader) to read the Tamil copy once.** Then watch Search Console for
  Tamil-script queries; they appear under Queries like any other.
- Removed: Email agent, `agents/classify.py` (Laya), `laya` from
  requirements. `pip uninstall laya torch` would free disk space; not done.
- The Cloudflare branch preview address did not resolve, so branch previews
  are probably off.
- Not changed on purpose: floor/wall/bathroom tile landing pages rank 20–50,
  where the problem is position, not the title. Their 5 approvals stay
  pending.
- Questions for the client: do they also sell handmade Athangudi? "Home
  Center" or "Home Centre"? (Prices stay off the site — client rule, and
  preflight enforces it — so "somany 666 price" searchers get "WhatsApp for
  today's rate".)
  The Google Maps share link of the listing, so Directions opens the listing
  instead of an address search.

### Move the light, speed and visibility (2026-12-29, LIVE `a2325f2`)
- **Demo:** three finishes side by side on a computer, one at a time with
  buttons on a phone. Lamp follows the mouse, a finger, the slider or the
  phone's tilt. Recovers when an iPhone drops the graphics in the background;
  hides its controls where there are no 3D graphics.
- **Speed:** phone homepage script 139 KB (a computer loads 339 KB); three.js
  gone.
- **Index check, all 213 pages:** 122 indexed, 47 found but not read, 44
  unknown. Repeat in late January: `agents/seo/sources.py` `inspect(url)`.
- **Changed for search:** true sitemap dates, 266 photo listings, large image
  previews, site name markup, `noindex` on search and My Materials, titles and
  "About this stone" on 14 stone pages, new titles for `/granite/` and laying
  works. The Kadappa guide title is untouched on purpose, so its click rate can
  be compared in late January.
- **Baseline to compare (30 Nov-28 Dec):** steel grey 120 views / 0 clicks,
  silver black 79/0, blue sapphire 48/0, `/granite/` 114/5, laying works 192/4.

### New Year scene, showroom opening, search research (2026-12-29, LIVE `7d4db81`)
- **The opening date is NOT confirmed.** 15 January was announced on the site
  for under an hour, then the user said it was only an assumption and may take
  longer. No page names a date now. Do not state one until the owner confirms.
- **When it is confirmed:** put it in `opening` in `website/src/lib/season.ts`
  (e.g. `"2027-02-10"`) and deploy. The countdown, dates in English and Tamil
  and the "now open" wording on the day all follow from that line. If it then
  slips, change it before the day.
- **One file runs it all: `website/src/lib/season.ts`.** The phases start and
  end by themselves in India time, in the visitor's browser, with no deploy:
  New Year to 5 Jan (greeting, lights, fireworks) -> Pongal 14-17 Jan
  (greeting, lights) -> ordinary site. With a confirmed date there is also a
  countdown before it and a "now open" strip for 16 days after.
  - Effects off early: `festive: false`.
  - Next year: update the dates and the greeting text in `SeasonBar.astro`,
    `index.astro` and `ta/index.astro`.
- `components/seasonal/`: `SeasonHead` (marks `<html>` before first paint),
  `SeasonBar`, `ShowroomOpening` (homepage), `WhenOpen` (one sentence before,
  another after). `styles/season.css`, `scripts/fireworks.ts` (3.5 KB, only
  downloaded on firework days, never with reduced motion or data saver).
- Without a date: home says "on the way" with a "Tell me when it opens" WhatsApp
  button; contact, gallery and product guides say it is being renovated.
- The sky image is the shop's Black Galaxy macro photo, tiled with soft joins
  and its grain darkened (`/media/season/`).
- **Research:** `docs/MARKET_WINNING_PRODUCTS.md` section 0. Focus now: basins,
  kitchen sinks, Kadappa, then Athangudi and printed tiles.
- After the opening: ask for real showroom photos (they replace the concept
  renders), opening hours, and the Google listing updated.

### Readability and small-phone pass (2026-12-26, LIVE `2482bc8`)
- **Faint text** failed the readability standard (WCAG AA) on every page tried
  (23 pages, phone and desktop). Text gold, button gold and WhatsApp green are
  a shade darker, muted greys stronger. Values: `docs/DECISIONS.md`.
- **Header on small phones:** the name slid under the emblem at 320 px and the
  tagline touched it at 360 px. Fixed; `qa.mjs` now measures it and also visits
  every page at 320 px.
- Open menu keeps keyboard focus; side-scrolling rows are keyboard-reachable;
  long email and Tamil words wrap; "From our stock" labels sit on a dark chip.
- **Lighter pages:** the logo is a lossless WebP (same pixels, 93 -> 64 KB, on
  every page) and granite photographs use the compact copies.
- **Kadappa page** answers "What is Kadappa kal called in English?" (its
  commonest search: 1,414 impressions, 12 clicks, 5-25 Dec). The hall page
  title no longer duplicates it. Compare the click rate in late January.
- **SEO jobs failed on 25 and 26 Dec:** laptop awake but offline for longer
  than the 4 minutes of retries. Now 16 minutes (task limit is 20). Missed
  days were re-fetched by hand.
- **Build-tool advisories: 0.** `overrides` in `website/package.json` pin
  patched css-select / css-what / domutils; remove them once svgo depends on
  those versions itself.
- `qa.mjs` and `audit.mjs` check several pages at once (every page still
  checked): preflight takes about 5 minutes, was 10+.
- Slow-phone test: granite page main photo 4.8 s -> 1.3 s; other pages about the
  same. The gallery is still the heaviest (2.4 MB on a phone).
- Known, minor: at 150% text size some image labels on small cards are trimmed.
- Still not indexed on 26 Dec: the three printed-tile pages and Black Galaxy
  ("Discovered" or "unknown to Google"). Requesting indexing is with the user.

### Quality check (2026-12-19 → 21, LIVE `248853f`)
- **GitHub's check had failed on every push since late September** and nobody
  noticed: `npm audit` ran first and stopped the run on build-tool advisories,
  so the website tests never started. Now two separate jobs. **After every
  push, look at the result: `gh run list --limit 3`.**
- Build tools updated (Astro 7.5.2, Vite, sharp, zod…): 12 advisories → 4
  moderate, all one unfixed issue in Astro's SVG optimizer. Astro 7.5 needs
  Node 22.23.4+, so `.node-version` is now 22.24.0; leaving it at 22.12 would
  have broken the Cloudflare build.
- **Site search** (both boxes share `src/lib/search-synonyms.ts`): spelling
  help (`fixSpelling`), one ranking (`rankMatches`), the 17 landing pages in
  the index as "Buying guide", and closets/taps/showers findable through the
  sanitaryware hall. "kadapa", "cuddapah", "marbel", "parking tiles", "tap"
  all found nothing before. `scripts/check-search.mjs` guards it in preflight:
  add a line when a real customer word finds nothing.
- **Light viewer** stretched a 4:3 picture to 16:9; it now takes the picture's
  own shape and frames it like `object-fit: cover`.
- Cloudflare rewrote every email link into a `/cdn-cgi/` 404; switched off with
  `<!--email_off-->` in `BaseLayout.astro`. Keep both markers.
- Developer notes were readable in the page source. Use `{/* */}`, never
  `<!-- -->`, in `.astro` files; preflight checks it.
- Privacy/terms "Last updated" showed the build date. Now a fixed date: **change
  it by hand when the text changes.**
- Preflight picks a free port, no longer leaves its server running, and shows
  the real error when a step crashes. 27 checks.
- Search Console: ~240 impressions a day (was ~100 mid-November). Mural pages
  and Black Galaxy are "Discovered, not indexed"; requesting indexing is still
  with the user.
- Known and left alone: Cloudflare injects its analytics script and our CSP
  blocks it (one console error per page). Turn Web Analytics off in the
  Cloudflare dashboard to silence it.

### Bug sweep (2026-12-05)

- Blue Sapphire product note told customers "Variety corrected by the client"
  (also its Google description). Now customer-facing wording.
- "Bath Spaces" (client wording) on the gallery filter, a gallery caption and
  the search filter pill; room-name text like "bathroom tiles" stays (search
  phrasing).
- Checked clean: no duplicate titles/descriptions, hreflang pairs reciprocal,
  all JSON-LD parses, wa.me/tel links valid, pyflakes clean on all Python,
  31 SEO tests pass, phone flows (menu, search overlay, save + compare tray,
  quote form -> WhatsApp text, language switch, material finder) work.
- Search Console (05-12): newer product pages are "unknown to Google"
  (printed-tile-balaji, glossy-clera-grey) or "discovered, not indexed"
  (granite-black-galaxy). Sitemap is correct and lists them; Google last read
  it 29-11. Needs the owner to resubmit the sitemap / request indexing in the
  Search Console UI (the service account is read-only by design).

### Bug sweep (2026-12-03)

- Homepage light viewer still said "our own slabs, photographed here" over the
  generated tile image (a text replacement had silently missed). Fixed.
- `/search/`: results now come 24 at a time ("Show more"), filter groups are
  one swipe row each on phones (page 24,000px -> ~5,900px), results ranked by
  name match, "wash basin" finds all basins, "embossed"/"3d"/"photo"/"mural"
  find the printed murals.
- `functions/_middleware.js` redirected `elitebalaji.pages.dev`, which never
  existed; the real project host is `vicky-elite-balaji.pages.dev`. Fixed.
  Check after deploy: that host should 301 to elitebalaji.com.
- Scheduler: after a wake, Task Scheduler starts missed jobs at the same
  second; both redirected into `schedule.log`, the second could not open it,
  never ran, and still reported 0 (seo-daily on 12-03 was lost).
  `scripts/run_job.cmd` now buffers each job's output in its own temp file and
  appends with a retry. Tested with daily+health started together; exit codes
  still propagate (bad argument -> 2).
- Phone + desktop sweeps with animation ON (QA runs with it off): no console
  errors, no overflow, nothing stuck invisible, filters included.

### Phone redesign (2026-12-02)

Action bar, two-up catalogue with filter chips and "Show all", picture menu,
swipe strips, tilt-to-light slab, murals section on the home page, picture
carry-over between pages. Code: `styles/mobile.css`, `scripts/phone.ts`.
Emulator-tested only: **check tilt on a real Android and a real iPhone.**
Not done: `/search/` on phones is still one long list (~24,000px).

### Murals, speed and SEO pass (2026-12-02)
- Owner confirmed the three printed murals and the granite water feature are
  original work: labelled "Our work". Reflections remain; ask for reshoots.
- Card/hero images use WebP copies in public/media/_t/. **After adding any
  image run `node scripts/make-thumbs.mjs`** (else the original is served).
- Product pages use ItemPage: Search Console failed Product markup without
  price/review. Pages share their own picture (BaseLayout `image`).
- Halls link their own guides (Kadappa hall and guide both rank for
  "kadappa kal"; the guide is the stronger page).
- Titles rewritten from queries: basins, sinks, kota, printed tiles, murals.
- Pillow is blocked by Windows Application Control; use sharp or OpenCV.

### Dashboard removed; enquiry made one-tap (LIVE 2026-10-25, night)
- Streamlit dashboard and its chat router/stubs deleted (owner never used
  it). SEO schedule + scraper unaffected. SEO proposals still land in
  `vicky_data/state/approvals/` with no viewer.
- Enquiry: drawer removed — every "Ask"/WhatsApp button opens WhatsApp
  directly with the product named. Quote form: no required fields, extras
  folded under "More details". Contact page leads with WhatsApp / Call /
  Directions. Map pinned on the Google listing at street zoom; Directions
  buttons route straight to the pin (`business.geo`, `mapListing`).

### Cleanup pass (LIVE 2026-10-25, late)
- **www → apex is now done in code:** `website/functions/_middleware.js`
  301s `www.elitebalaji.com` and `vicky-elite-balaji.pages.dev` to elitebalaji.com
  (branch previews untouched). No Cloudflare dashboard rule needed.
- Gallery images carry real width/height (read at build by
  `src/lib/image-dims.ts`), so the masonry no longer jumps while loading.
- `scripts/audit.mjs` (ids, alt, accessible names, anchors, headings,
  tel/WhatsApp links, template leaks, JSON-LD) is now preflight check 25.
- Filler copy rewritten plainly (hero support line, renovation notices,
  "curated selection", "Bespoke"); client mockup wording kept.
- Python side (owner doesn't use the Streamlit dashboard; no further work
  planned on it): `.env` is now loaded in `shared_memory.py` (the dashboard
  crashed on start without it), Gemini moved to `google-genai`, the
  permission hint names the real service account. **The lead Google Sheet
  is not shared with the current service account** (`vicky-agent@…`), so
  anything using the Sheet fails until it is shared or dropped.

### Ceramic section (LIVE 2026-10-25)
Six illustrative ceramic categories + `/ceramic-tiles-coimbatore/`. When the
showroom can be photographed, swap each `/media/illustrative/ceramic-*.jpg`
for a real photo under a new filename and drop the "Illustrative image" note.

### Still blocked on the user
- ~~www → apex 301~~ done in code (`website/functions/_middleware.js`).
- Share the lead Google Sheet with the current service account, or retire
  the Sheet if the scraper isn't used.
- Real photos of the ceramic stock to replace the illustrative images.

## Paused 2026-09-24 — user switched to another project

**The site is LIVE.** Anything further down this file saying deployment is
deferred, or not to deploy, is stale and superseded.

- **https://elitebalaji.com** on Cloudflare Pages, built from GitHub `main`.
  Push to `main` = live in ~2–4 min. Rollback: Cloudflare → Pages →
  Deployments.
- Canonical host is the **apex** `elitebalaji.com`. `www` also serves the
  site but the **www → apex 301 Redirect Rule has not been created** —
  Search Console already shows `http://www.elitebalaji.com/` indexed
  separately. First dashboard task.
- `main` at `ccfa04c`, everything pushed, tree clean. Last commit that
  changed the website: `3057a32`.
- Gate: `cd website && npm run preflight` → 24/24. Vicky tests:
  `python -m unittest discover -s tests` → 24 pass.

### What was built 2026-09-18 → 09-24 (details in PROJECT_STATE / DECISIONS)
- **Website:** logo in the corner with the name on the menu's line; Bath
  Spaces naming; Black Pearl corrected to Blue Sapphire (301 kept); real
  photos on the five catalogue cards; sharp Emerald Gold image; **3D stone
  viewer** (drag moves the light) and cursor **sheen**; every landing page
  scoped to its halls; applications grouped by material type.
- **Vicky:** `vicky_store.py` + `vicky_data/`; Operations panel in `app.py`;
  **SEO agent** (`agents/seo/`, CLI `python -m agents.seo`), 60 days
  backfilled; **concurrent Maps scraper** (35s → 19s); `agents/classify.py`
  (Laya as a fallback only).
- **MCPs connected:** playwright, searchconsole-mcp, comfy-mcp, hf-mcp-server,
  ltx-video, ltx-video-official. GitHub is used through the `gh` CLI (already
  logged in as nithishhh14) — the remote GitHub MCP rejects Claude Code's
  OAuth.

### Check first when resuming
1. **Did the scheduled SEO jobs run?** `python scripts/install_schedule.py
   --verify`, then read `vicky_data/state/logs/schedule.log`. Task
   Scheduler could not launch anything from inside the Claude session, so
   scheduled execution was never proven — only the wrapper run by hand.
2. **Two pending SEO approvals** in the dashboard: `/wall-tiles-coimbatore/`
   and `/elevation-tiles-coimbatore/` (impressions, zero clicks).
3. **Deploy of `3057a32`** — confirmed live (3D viewer, sheen, scoping).

### Blocked on the user / client
- **Cloudflare:** ~~create the www → apex 301 rule~~ (done in code 2026-10-25); decide on Web Analytics
  (Cloudflare injects a beacon the CSP blocks — a console error on every page
  until allowed or switched off).
- **GitHub:** branch protection requiring `website-preflight`.
- **Repo is PUBLIC.** User's decision: make it private *after* migrating the
  system to the client's PC. No secrets are tracked (verified repeatedly).
- **Client (Vignesh):** a real photo of printed tile work — the Radha-Krishna
  mural should not be generated (`shot_05` failed badly); stock for
  elevation and large-format tiles (one product each).
- **Budget:** the user cannot afford paid plans right now (HF PRO $9/mo was
  declined). Work within free tiers.

### Creative direction (agreed, not built)
- **Museum direction:** Indian deities presented as monumental art — the
  suspended bronze Krishna reference — with Greek-marble architecture,
  charcoal granite, gallery spotlighting. "Awe", not "luxury interiors".
- **Hero:** one continuous shot, plays once and **holds** on the final frame
  (no loop, no montage). Workflow: reference → still → **7-point audit** →
  approve → animate → encode (1.2 MB budget, poster = frame 1, mobile gets
  the poster only).
- Sequence order (from the user's 12-panel reference): arrival, living,
  kitchen, pooja, art tile, bath, product montage, logo. The hero uses one
  shot; the others become scroll sections as stills + GSAP.
- Approved frames saved in `docs/creative/hero/` (see its README).
- **Every devotional frame** is checked against `docs/CULTURAL_ACCURACY.md`.
  Never write the forbidden word ("candle") in a prompt — negation produces it.

### Image/video generation — what actually works, free
- **FLUX.1-schnell** Space works anonymously over plain HTTP (soft quality).
- **Qwen-Image, SD 3.5 Large, FLUX-dev, LTX video** need the HF token *and*
  `gradio_client` (`Client(space, token=...)`) — raw HTTP returns a silent
  `data: null`. Free ZeroGPU quota ≈ 5 GPU-minutes/day ≈ 2–4 Qwen images.
- **HF_TOKEN** is set at Windows *user* level (token name `vicky-comfy`,
  read-only). A Claude Code session started from Explorer does not see it;
  read it in PowerShell with
  `[Environment]::GetEnvironmentVariable('HF_TOKEN','User')`. Never print it.
- **Local ComfyUI is not installed.** The laptop is an RTX 3050 with 4 GB
  VRAM and 11.7 GB RAM: images only (SD 1.5 / SDXL lowvram / Flux Q4),
  no usable local video.
- Next frames when quota allows: the suspended-Krishna museum frame on Qwen;
  re-shoot the three slabs (Black Galaxy, Blue Pearl, Steel Grey)
  museum-style — they feed the 3D viewer, the cards and the grade. Re-run
  `fin_s` on LTX at **1280×704**, 4 s.

### Known issues not yet fixed
- **Mobile hero shows a blank screen ~2.6 s** — the GSAP entrance holds the
  headline hidden. Biggest conversion issue measured. Fix: visible at rest,
  animate from visible.
- Hero has three CTAs; make one primary.
- Brand data: 24/89 products carry `brand`; "Home Center" vs "Home Centre".
- Two supplier PDFs in the user's Downloads are **not yet imported** (the only
  files in Downloads cleared for use — the rest are personal):
  `Export-Catalogue-May-2026_without-price-Hi-Re.pdf` (Somany Bathware, 228
  pages, prices already removed) and `Ice_Blue_21x29.70_cm 29 june.pdf`
  (Jaquar Ice Blue, 7 pages).
- Agents still use deprecated `google.generativeai`; migrate to `google-genai`.

---

## Earlier handoff (kept for history)

## Current objective
The website is mid-way through a large, still-active "anti-slop" redesign
and content-depth brief (material-first nav, DISCOVER→EXPLORE→FILTER
homepage, canonical product schema, real React Bits islands, growing real
catalogue depth from already-approved supplier PDFs). Deployment is
explicitly **DEFERRED — POST-DESIGN / PRE-LAUNCH**; do not deploy, buy a
domain, or set up hosting without new, explicit user permission (the user
answered "No, not yet" to a direct deployment question on 2026-09-12, and a
later brief reiterated deployment is out of scope for now).

## Pick up here (2026-09-18 — latest)
- **Data structure made update-ready** before launch: landing pages moved from
  `src/lib/guides.ts` to a schema-validated `guides` collection (14 JSON
  files); all schemas are `.strict()`; `order` is optional with a
  name tie-break (`src/lib/order.ts`); `npm run check:content` validates
  cross-record integrity; `public/_redirects` + a no-rename rule protect URLs.
  Recipes: `docs/CONTENT_EDITING.md`. Preflight is now **24/24**.
- **Still TypeScript:** `src/lib/media-library.ts` (51 client photos). Planned
  as the first change to go through the branch → preview → approval flow.
- **Deploy:** everything is prepared; the push to GitHub and the Cloudflare
  Pages setup still need the user's go-ahead (steps in `OPERATIONS_PLAN.md` §7).

## Earlier (2026-09-17)
- **Domain bought:** `elitebalaji.com` (Cloudflare). Site config points at
  it. **Not yet pushed or deployed** — the launch steps (who does what) are in
  `docs/OPERATIONS_PLAN.md` §7; pushing needs the user's go-ahead.
- **Security:** Astro 7.3.3, `npm audit` 0 vulnerabilities, fonts self-hosted,
  tighter CSP, security.txt, CI workflow `.github/workflows/website-preflight.yml`.
  `npm run preflight` → **23/23 Ready to deploy**.
- **New docs:** `OPERATIONS_PLAN.md` (data ownership, update flow, agents,
  admin roles, client-PC migration, launch steps, costs) and
  `MARKET_WINNING_PRODUCTS.md` (ranked demand vs catalogue gaps).
- **Next build:** the Website agent (GitHub branch + PR + approval), per the
  operating model in `docs/DECISIONS.md` (2026-09-17).
- **Ask the client:** the 6 questions in `MARKET_WINNING_PRODUCTS.md` §4
  (wood-look planks, 800×1600 slabs, wall-hung WCs, cool roof/parking/elevation
  tiles, fittings, real photos), plus the earlier open list below.

## Earlier (2026-09-16, evening)
- **State:** working tree clean, latest commit `2390a2e` on `main`. Never
  pushed, never deployed. 129 pages, 89 products.
- **Deploy gate:** `cd website && npm run preflight` → **20/20 "Ready to
  deploy"** when `SITE_URL` is set. With no domain it fails on the
  placeholder, by design.
- **Host decided:** Cloudflare Pages (user's choice). Domain still pending —
  the user was discussing it with the client. Once you have it:
  1. Set `SITE_URL` in the Pages build environment (or edit the fallback in
     `astro.config.mjs`); robots.txt and the sitemap follow automatically.
  2. Push to GitHub, connect the repo in Pages (build `npm ci && npm run
     build`, output `website/dist`, root `website`).
  3. Then Search Console + sitemap + Google Business Profile — see
     `docs/LAUNCH_QA.md` §4.
- **Built today (2026-09-16):**
  - Golden + Marble wash basin catalogues: 25 series products, 192 supplier
    photos, every price cropped out. Gallery gained a "Basins" filter.
  - Security headers (`public/_headers`) verified under a real server;
    `npm run preflight` as the 20-check deploy gate; SEO title/description
    pass; `docs/SECURITY.md`, `docs/LEGAL_LICENCES.md`, `docs/LAUNCH_QA.md`,
    `docs/DATA_ARCHITECTURE.md`.
  - 14 local landing pages (`src/lib/guides.ts` + `src/pages/[guide].astro`)
    answering the searches The Tile Bros ranks for — with real products, FAQ
    schema and honest "we source it" notes.
  - QuickActions floating dial (replaces the old green WhatsApp pill) and the
    free site measurement booking flow.
- **Open questions for the client:** unchanged list below, plus: re-send the
  two 0-byte PDFs (`ART BASIN NEW.pdf`, `Helix_Moroccan_NEW 2026.pdf`);
  confirm supplier permission for catalogue photos; GSTIN/legal entity for
  the footer; whether to state a measurement-visit timeline.

## Earlier (2026-09-16, morning)
- **State:**
  - Working tree clean. Latest commit `a5510e9` on main.
  - Never pushed or deployed.
  - Dev server on 4321, prod preview on 4322 (rebuild with `npx astro build`
    before QA).
- **Last changes:**
  - Engraved-gold header wordmark with a larger exact emblem.
  - The hero eyebrow is now "Natural beauty / Timeless spaces" (no repeated
    brand name).
  - Gold-veined marble section.
  - Header spacer gap fixed.
- **Playwright MCP:** configured (local scope) but not loaded in the old
  session. A fresh session should expose the tools; the local scripts work
  regardless.
- **Open questions for the user/client:**
  1. Which statement marbles are actually stocked (Black Gold, Emerald Gold,
     Calacatta Gold…), and slab photos for them.
  2. Quartz sink brands, sizes and colours, and what "other sinks" means.
  3. Real photos to replace the illustrative images (quartz, Kadappa, sinks,
     basins, laying, marbles, tile-printing jobs, Kota lots).
  4. Whether to keep the hero headline "STONES & CERAMICS" (it matches the
     reference) or change it.
  5. The client's wordmark as an image file, if they want an exact match of
     the reference's gold lettering.
  6. Paid image-generation plan: yes or no.
- **Launch blockers:**
  - Real domain (placeholder `elitebalaji.example.in`).
  - Hosting choice and explicit deploy permission.
  - Push to GitHub.

## Earlier (2026-09-15, later still): motion & interaction refinement
- Header convergence on scroll (fixed header + spacer, no layout shift),
  animated Products panel, full-height drawer with staggered links.
- Homepage: choreographed hero (line → image → texture → headline lines →
  support → CTAs → trust panel, then slow drift + pointer depth); material
  worlds expand/recede on hover (xl+); application tiles reveal "what you
  could use"; granite strip has subtle scroll momentum.
- Enquiry drawer (`[data-enquire]`) on product pages, granite/marble/hall/
  world cards, custom page; search overlay; contextual floating CTA.
- Save flies the photo to the header bookmark; compare tray on /shortlist/.
- Granite slab stage (family → finish → use, crossfading real photos).
- Custom stonecraft story: step counter, masked image entries, text rises.
- Material Match: live match count, staggered category cards, catalogue
  preloads before the first click.
- `AmbientVideo` + `src/lib/video-zones.ts` ready; all zones empty.
- Verified: astro check 0 errors, build 88 pages, `npm run qa` 87 pages × 2
  viewports 0 problems, `npm run qa:experience` all interactions pass,
  homepage CLS 0.45 → ~0.005, reduced-motion shows everything.

## Earlier (2026-09-15, late night): quartz sinks, illustrative images, Playwright
- **Quartz sinks** (the client asked about missing quartz sinks and other
  sinks): 3 new Sanitaryware products (Single Bowl, Double Bowl, With
  Drainboard). The old "Kitchen Sink" is now "Stainless Steel Kitchen Sink".
  The hall tagline is now "Quartz sinks, steel sinks & basins". Also
  surfaced in the footer, quote form and Material Match.
  - **Confirm with client:** which quartz sink brands, models, sizes and
    colours they stock, and what "other sinks" covers (granite composite?
    ceramic?). No specs were invented.
- **Illustrative images:** 15 Runway images in
  `public/media/illustrative/` replace every stock product photo:
  - Quartz (4), Kadappa (2), Fantasy Brown, Laying (2), Basins (2), Sinks (4)
  - Hero images for the Quartz, Kadappa, Laying and Sanitaryware halls
  - `src/lib/image-badge.ts` labels them "Illustrative image" on every
    card, product page, hall hero, similar-products card and hall list.
  - Replace them with real photos when the client sends them. Runway credits
    are now **0 usable** (20 left, one image costs 20).
- **Playwright:**
  - `playwright` is installed locally (with Chromium).
  - Run it with `npm run qa` against `astro preview --port 4322`. It checks
    all pages at 1366px and 375px for:
    - console errors
    - failed or 4xx requests
    - broken images
    - overflow
    - unlabelled generated images
  - Screenshots go to `website/qa-screens/` (gitignored).
  - The Playwright MCP server is configured in the Claude CLI, but it isn't
    loaded in this desktop session; a new session should pick it up.
  - Last run: 87 pages × 2 viewports, 0 problems.

## Earlier (2026-09-15, night): customer walkthrough fixes + new client material
- **New real products:**
  - **Granite:** 4 leathered and lappato slabs sent by the client today, in
    `whatsapp vicky pdfs`: Silver Black Lappato and Marvel Red Lappato
    (client-named), Tan Brown Leathered and Blue Pearl Leathered (visual ID,
    confirm).
  - **Tiles:** 7 Mozzato Endless marble-look tiles (Azzuro Crema/Nero, Prism
    Natural, Marvel Bianco/Grey, Calipso Sage/Light; 600×1200, matt
    carving) from the client's catalogue pages. One page with a scribbled-out
    name was skipped.
  - **Adhesives:** Somany Ezy Fix SEF-333 (T1), SEF-666 (T2), SEF-666 PLUS
    (T3) and Ezy Grout, with specs from the data sheets. They replace the 2
    generic stock-photo adhesive products.
- **New `/marble/` page:**
  - Content: slabs, marble-look tiles, room scenes, a marble vs tile vs
    granite guide, and sourceable varieties.
  - Linked from the Products menu, the drawer and the homepage Marble card.
- **Gallery:** Marble 2 → 23, Applications + Showroom merged into "Spaces &
  concepts" (20), counts on the filters, and a "Want to see more?" tile.
- **Hall pages:**
  - Legacy terracotta styling replaced sitewide; "samples in-store" removed.
  - "Reference photo" and "Colour swatch" badges on non-client images.
  - The Granite & Marbles hall links to `/granite/` and `/marble/`.
- **Also added the same night:**
  - **Wooden Granite:** 5 photos (supplier lots 09/13/15/16 plus a stack),
    with lot sizes from 244×53 to 305×76 cm.
  - **Teakwood Granite** and **Sandstone Granite:** client trade names. The
    categories say wood-grain sandstone / sandstone so buyers aren't misled.
  - A new provenance label, "Supplier lot photo".
  - The client's file `t wood granite.jpeg` saved as 0 bytes and needs
    re-sending.
- **Verified:** build 82 pages, 0 errors, 0 broken links or images; 8 changed
  pages OK at 375px.
- **Still stock photos:** quartz (4), Kadappa (2), sanitaryware (2), laying
  works (2), Fantasy Brown marble. They need real client photos.

## Earlier (2026-09-15, late) — discovery & enquiry layer
See the top entry of `docs/DECISIONS.md`.
- **New:**
  - `/shortlist/` (My Materials: save / compare / share / enquire all)
  - `/catalogue.json`
  - `SaveButton.astro`
  - `src/lib/similarity.ts`, `src/scripts/shortlist.ts`
  - `public/media/concepts/` (5 generated application scenes, labelled)
- **Upgraded:**
  - product pages (intents + Find similar)
  - Material Finder (live products)
  - Granite page (filters)
  - Tiles world page (tile types)
  - Applications (room scenes + send-requirement CTA)
  - Custom Stonecraft (pinned horizontal process)
  - search vocabulary
- **Verified:**
  - build 68 pages, 0 type errors, 0 broken links or images
  - scripted browser tests of save / shortlist / compare / share,
    Find similar, finder, granite filters, tile types and search
  - 12 pages at 375px (touch): no overflow
  - pinned scroll works on desktop
- **Still needs the client:** confirm granite IDs; Kota lot photos; quartz,
  sanitaryware and Kadappa photos; real reviews; the domain.
- **Optional paid upgrade:** Runway paid plan for hero, granite and
  stonecraft video.

## Earlier (2026-09-15, evening) — Project Maharaja pass
Read the top entry of `docs/DECISIONS.md` and `docs/MAHARAJA_AUDIT.md` first.
- **Real client photos are in:**
  - Media: `public/media/client/`; provenance lives in `src/lib/media-library.ts`.
  - **Rule:** anything with provenance "idea" must always show its label.
- **New or rebuilt pages:**
  - `/granite/`
  - `/custom/` (Custom Stonecraft)
  - `/gallery/`
  - homepage (12 sections)
  - `/contact/` (quote form)
  - `/resources/` (architects & builders)
- **Components:** `MaterialMatch.astro` (rule-based guide), `QuoteForm.astro`.
- **Search:** `src/lib/search-synonyms.ts`. Extend `TERM_SYNONYMS` for Tamil
  and Tanglish words.
- **Kota:** now indicative colour swatches in `public/media/swatches/`.
  Replace them with real lot photos when the client sends them.
- **Verified:**
  - `astro check` 0 errors, build 67 pages, 0 broken links or images.
  - 20 page types at 375px and 412px (touch emulation): no overflow, no
    clipped headings, one h1 each.
  - Search synonyms, Material Match, quote form validation and success state
    tested; 85 same-origin resources return 200.
- **Needs the client:**
  1. Confirm the granite visual IDs.
  2. Real Kota lot photos.
  3. Real quartz, sanitaryware and Kadappa photos.
  4. Whether the Mozzato "Endless" catalogue (Downloads #7–11) is a
     stocked line.
  5. The real domain (all canonical URLs still use `elitebalaji.example.in`).
- **Tooling:** Playwright MCP was not available, so QA used the in-app
  browser with scripted iframe checks.

## Earlier (2026-09-15, afternoon) — site rebuilt from the client's AI mockup
- **Client direction:** the AI reference mockup IS the design (the showroom
  is under renovation). See the `docs/DECISIONS.md` top entry.
- **Homepage:** hero, category strip and trust bar rebuilt to the mockup,
  with its imagery in `public/media/reference/`.
- **Header:** mockup nav (Home, About, Products▾, Applications, Gallery,
  Resources, Contact), sub-strip, a menu drawer at every width, and a
  transparent overlay on the homepage.
- **New pages:** `/applications/`, `/gallery/`, `/resources/` (built only from
  existing data), plus a `PageHero` component.
- **Favicon:** `favicon-48.png` and `apple-touch-icon.png`, from the client
  emblem.
- **Bugs fixed:** the 6px phone header overflow (header call button
  removed) and the phone hero headline clipping.
- **Docs:** `docs/ART_DIRECTION.md` rewritten as the full art direction +
  UX orchestration brief.
- **Verified:**
  - `astro check` 0 errors, build 61 pages.
  - Static crawl: 0 broken links or images.
  - All 19 page types have no overflow at 375px, and there are no console
    errors.
  - Menu, dropdown, header scroll state, gallery filter and search deep
    links all work.
- **Launch blockers still open:**
  1. Real domain for `astro.config.mjs` `site` and `public/robots.txt`.
     Every canonical URL currently says `elitebalaji.example.in`.
  2. Hosting decision and permission to deploy.
- **Not done:**
  - High-resolution regeneration of the renders. Adobe upload was blocked
    by the permission classifier, and no text-to-image API exists yet.
  - A 3-slide hero carousel.
  - Kota image replacement.
  - Confirming a real product count for the "1000+" stat.

## Earlier on 2026-09-15
- Finished `VISUAL_AUDIT_V2.md` phase 2: steps 4–9 (#6, #11, #12, #13, #14,
  #15), all in `website/src/pages/index.astro`. The status section at the
  bottom of that file has the details.
- Build, typecheck and browser QA (desktop + mobile) are clean.
- Items still held from that audit: #3 nav structure, CTA wording, carousel
  dots.
- **Header badge replaced with the client's exact logo:**
  `public/media/brand/logo-emblem-240.png`, with the full-size cutout at
  `logo-emblem.png`. The user approved it. Never redraw or alter it; see
  `docs/CLIENT_PREFERENCES.md`.
- **Kota Stone images are flagged as inaccurate** (generic Unsplash). Art
  direction has started in `docs/ART_DIRECTION.md`, with the Kota sheet done
  and other materials "to complete".
- **Next:**
  1. The user reviews the Kota sheet.
  2. The user picks an image/video generation API. Recommended: Google
     Imagen + Veo, reusing the Gemini key. It may need billing.
  3. Then build a review-first generation script.

  Any generated image must be labelled illustrative.
- **Still open from the user:** do "empty catalogues" mean the text-only
  "sourced on request" lists in `src/lib/stone-varieties.ts`? Also, which
  option: client photos, supplier catalogues, stock, or swatches?
- All of the above was committed at the user's request ("save it").

## Earlier session (2026-09-13)
- Expanded the Athangudi Series from 1 to all 8 real colourway variants
  found in the already-approved `catalogue_extract/Athangudi_Series_/`
  render cache (cropped with `ffmpeg`, verified against source pages).
- Extended the `products` schema with an optional multi-image `images`
  gallery and real spec fields (thickness/qty-per-box/coverage/weight);
  rendered both on the product detail page (thumbnail-swap gallery, spec
  grid), verified via browser QA on desktop + mobile.
- Closed a flagged SEO gap: added `CollectionPage` + `BreadcrumbList`
  JSON-LD to hall and material-world pages (product pages already had it).
- `astro check` + `astro build` verified clean; committed as `9d5e92c` and
  `956ac8e`. See `docs/PROJECT_STATE.md` for full detail, `docs/DECISIONS.md`
  for the schema/architecture reasoning.

## What still needs work (real, deferred-for-time, not forgotten)
- `catalogue_extract/GC_COIMBATORE/` has 10 more real, currently-unused SKU
  codes for the existing single "Adoration Ceramica" product — not yet
  mined into separate product records.
- 5 more catalogue folders never examined at all: `HOME_CENTER_-_COIMBATORE`,
  `HOME_CENTRE_..._MOROCAN_...`, `LEVERPOOL_15`, `_20_SONEX_...`,
  `12x18-wall_tiles`, `GC_TILES_COIMBATORE_LLP` — likely more real SKU depth
  sitting unused, same pattern as Athangudi.
- Real photography still missing for most non-Tiles halls (Granite &
  Marbles, Kota Stone, Kadappa, Sanitaryware, Adhesive & Accessories,
  Quartz) — they still use the `MaterialField` colour/texture placeholder.
- The broader 12-stage "lead designer" brief (design system refinement,
  motion/imagery/responsive polish, a full regression pass) is large and
  was only partially worked through this session — catalogue depth + the
  SEO gap were the concrete, verifiable, non-fabricated wins picked out of
  it. Re-read that brief in the transcript/summary if continuing it
  directly, and keep applying the same rule: real data and real fixes over
  decoration, never invent products/specs/stats.

## First thing Claude should inspect
Run `git log --oneline -15` and `git status` to confirm nothing changed
outside the last session, then read `docs/PROJECT_STATE.md` (top entry) and
`docs/DECISIONS.md` (bottom entries) for what's freshest.

## Known bugs
None open as of 2026-09-13.

## Known placeholders
- Most non-Tiles halls still use `MaterialField` instead of real photography.
- `astro.config.mjs`'s `site` and `public/robots.txt`'s sitemap URL use a
  placeholder hostname (`elitebalaji.example.in`) — domain is not decided,
  though `elitebalaji.com` was confirmed available as of 2026-09-12.

## Deployment status
Not deployed anywhere. No hosting connected, no domain purchased, no CI/CD.
**Do not deploy without new explicit permission** — see "Current objective."
The site builds cleanly to `website/dist/` locally (`astro build`).

## Git status
Local repository, branch `main`. Working tree was clean at end of the
2026-09-13 session (verify again with `git status` before assuming this
still holds) — no GitHub remote as of this writing.

---

# RESUME INSTRUCTION

When a new Claude Code session begins on this project, Claude MUST read:

1. `CLAUDE.md`
2. `docs/PROJECT_STATE.md`
3. `docs/CLIENT_PREFERENCES.md`
4. `docs/DECISIONS.md`
5. `docs/NEXT_SESSION.md` (this file)
6. `docs/WEBSITE_ARCHITECTURE.md`

before making significant changes to the website or its documentation.
