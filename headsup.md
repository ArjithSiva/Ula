# Heads-Up Log (`headsup.md`)

Running log of architectural decisions, data-integrity flags, policy constraints, and open questions.

## Architectural Decisions
1. **Cloudflare Workers with Static Assets (update from `ULA_PLAN_v2.md`):**
   - `ULA_PLAN_v2.md` originally noted "Cloudflare Pages and Worker". Per current Cloudflare guidance, this repo targets **Cloudflare Workers with Static Assets** (`wrangler.jsonc` with `assets: { directory: "./dist" }`) so static pages and future Worker API routes live in one deployment.
2. **Pure Preact + Astro-native (no `preact/compat`):**
   - Avoids React compat-layer issues with Radix/Base UI portals, focus traps, and `AnimatePresence` exit desyncs. Uses semantic HTML + `@formkit/auto-animate/preact` instead.
3. **Typography pairing:**
   - Added `Noto Sans` alongside `Fraunces` and `Noto Sans Tamil` so English body copy renders cleanly without falling back to system fonts.
4. **Package manager:**
   - `pnpm` exclusively (`pnpm-lock.yaml`).

## V1.7 Release — Full Inner-Page Offline i18n & Optical Pill Centering (LIVE — `ee68da04-4731-44ce-95be-f4e6f02deef9`)
- **Status:** Deployed live to **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (Version ID: **`ee68da04-4731-44ce-95be-f4e6f02deef9`**, commit `1cd92ec`, `592` uploaded assets, `sw.js` bumped to **`ula-shell-v5`** with dedicated **`ula-hero-v1`** runtime cache). Verified via `validate:places`, `test:planner`, `check`, `build` (`572` pages), `verify:qr`, and live HTTP `200` smoke checks across `/`, `/districts/`, `/itinerary/`, `/qr/`, `/saved/`, `/places/madurai/meenakshi-amman-temple/`, and `/sw.js` (`ula-shell-v5` + `ula-hero-v1` confirmed).
- **Full Inner-Page Offline `EN | தமிழ்` i18n:** Extended `src/lib/i18n.ts` (`tCat`, `tRegionShort`, plus full dictionaries for inner routes) and wired `data-i18n` / Preact `subscribeUiLang` into `BaseLayout.astro` (skip link), `404.astro`, `districts/index.astro`, `districts/[slug].astro`, `places/[city]/[slug].astro`, `itinerary.astro`, `qr.astro`, `qr/[district]/index.astro`, `qr/[city]/[slug].astro`, `saved.astro`, `AudioGuide.tsx` (`Listen`/`Pause`/`Resume`/`Stop`/`Transcript`/status/source/verify notes), `HeroPlaceSlider.tsx` (Tamil region tags + `Photo` label), `CopyLocationButton.tsx`, `SaveOfflineButton.tsx`, `CityDirectory.tsx`, `QrSheetFilter.tsx`, `SavedPlacesPanel.tsx`, `InstallAppButton.tsx`, and `ItineraryPlanner.tsx`. Reuses `name_ta` / `history_ta` fields everywhere; keeps official `.nic.in` URLs intact.
- **Zero Visible `V1.x` Labels:** Confirmed via recursive search across `src/` and `public/` that no visible `V1.x` / `v1.x` version labels exist (only internal cache/storage keys `ula-saved-v1`, `ula-saved-places-v1`, `ula-saved-itineraries-v1`, and the `open-meteo.com/v1/forecast` API URL).
- **Optical Pill Badge Centering:** Standardized pill, badge, chip, and tag classes across `src/styles/tokens.css`, `src/pages/qr.astro`, `src/pages/qr/[district]/index.astro`, `src/pages/qr/[city]/[slug].astro`, `src/pages/districts/index.astro`, `src/pages/districts/[slug].astro`, `src/pages/places/[city]/[slug].astro`, `src/pages/itinerary.astro`, `src/pages/index.astro`, and `src/components/HeroPlaceSlider.tsx` with `display: inline-flex; align-items: center; justify-content: center; line-height: 1;`, symmetric vertical padding, and `text-box: trim-both cap alphabetic;`.
- **Mobile Header & SW Hero Cache Polish:** Slightly increased mobile (`<= 440px`) `.lang-btn` (`min-width: 1.9rem; height: 1.92rem`) and `.theme-btn` (`1.92rem × 1.92rem`) tap comfort in `src/components/Header.astro`. Separated `/images/hero/` WebP runtime caching into its own capped `HERO_CACHE = 'ula-hero-v1'` (`MAX_HERO_ENTRIES = 12`) in `public/sw.js` and bumped `SHELL_CACHE` to **`ula-shell-v5`**.
- **Browser QA Note:** Automated Browser QA started against `http://127.0.0.1:4321/` and was paused when the browser panel was stopped by the user; preview server remains running locally for inspection.

## V1.6 Visual Refresh — Warm Temple Stone & Hero Place Slider (LIVE — `801883cb-92ae-46fa-ae78-dc632aa73204`)
- **Status:** Deployed live to **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (Version ID: **`801883cb-92ae-46fa-ae78-dc632aa73204`**, commit `5569f2d`, `595` uploaded assets, `sw.js` bumped to **`ula-shell-v4`**). Verified via `validate:places`, `test:planner`, `check`, `build` (`572` pages), `verify:qr`, Browser QA (`360px` EN/TA header, dark mode, pill centering), and live HTTP `200` smoke checks.
- **V1.6 Pre-Deploy Audit Fixes Applied:** Shortened Tamil `nav.itinerary` to `திட்டம்` + tightened `<= 440px` nav spacing (zero wrapping/clipping at `360px`); shortened search placeholders; hooked `applyI18n()` to `astro:after-swap` before paint; wired `t('audio.no_ta_voice', lang)` in `AudioGuide.tsx`; fixed dark-mode contrast on `.slot-evening` and `.sselect-opt-badge` (`--badge-verify-ink`); centered uppercase pills (`display: inline-flex; align-items: center; justify-content: center; line-height: 1;`) on `/qr/`, `/districts/`, `/districts/[slug]/`, and `/places/[city]/[slug]/`; removed `V1.6 ·` / `V1.3 ·` eyebrow prefixes from `/`, `/districts/`, and `/itinerary/`.
- **Updated Decision (Homepage Photos):** Supersedes the Phase 2 `"text-only guides"` note **for the homepage only**; stop pages (`/places/*`) remain fast and text-first for offline printing.
- **Color Palette (Revised V1.6 — Crisp Festival Car Violet & Heritage Segments, `src/styles/tokens.css`):** Replaced Warm Temple Stone brown/taupe tones per user feedback with crisp porcelain-white light mode (`#FFFFFF` / `#FAF7FC` / `#F2EAF6` / `#E0D3E8`) and crisp deep violet dark mode (`#130A1A` / `#1D1127` / `#281736` / `#3E2850`). Vermilion `#B8321F` (`#E84C35` dark) leads primary CTAs, Turmeric `#F4B400` highlights active chips/badges (and bright `#FFD24D` Tamil hero subtitle in dark mode), Temple Violet `#4E1F5C` (`#CFA4E6` dark) anchors brand chrome, and distinct heritage segment tints break up the page across `North` (peacock teal), `Central` (turmeric/marigold), `West` (indigo), `South` (temple crimson), and the Official Booking strip.
- **Stacking Context Bug Fix (`src/components/Header.astro` + `src/pages/index.astro`):** Fixed `HomeDistrictJump` (`SearchableSelect`) dropdown clipping behind `HeroPlaceSlider` (caused by `.hero-copy.tier-reveal` transform stacking context) by setting `.site-header { z-index: 120 }`, `.hero-copy { position: relative; z-index: 40 }`, `.hero-picker { position: relative; z-index: 45 }`, and `.hero-slider-wrap { position: relative; z-index: 1 }`.
- **Offline Bilingual `EN | தமிழ்` i18n (`src/lib/i18n.ts`, `Header.astro`, `Footer.astro`, `BaseLayout.astro`, `index.astro`, `HomeDistrictJump.tsx`, `HeroPlaceSlider.tsx`, `AudioGuide.tsx`):** Chosen **Option A** (zero Google Translate widget, zero tracking/external scripts). Persisted under `localStorage['ula-lang']`, initialized synchronously in `<head>` to prevent FOUC, re-applied on `astro:after-swap` / `astro:page-load`, compact single-row `360px` header toggle (`த` / `EN`), comfortable `Noto Sans Tamil` line-height in Tamil mode, and plain-text footer hint (`"For other languages, use your browser's built-in Translate."`). Reuses existing verified `name_ta` / `history_ta` / `place_ta` fields without machine-translating unverified hours/fees.
- **Route & Scroll Animations (`src/layouts/BaseLayout.astro` + `src/styles/tokens.css`):** Added GPU-only Astro `<ClientRouter />` View Transitions (`transition:name="page-content"`, 160ms out / 240ms in fade + slight slide, sticky header stays anchored with fresh active nav states via `transition:name="site-header"`) plus `astro:page-load`-hooked staggered `IntersectionObserver` section/card reveals (`opacity` + `translateY`, zero Lenis / `framer-motion` / `preact/compat`, print-safe, no-JS-safe, strictly respects `prefers-reduced-motion`).
- **Hero Place Slider (`src/pages/index.astro` + `src/components/HeroPlaceSlider.tsx`):**
  - Removed right-hand `.hero-tiers` Madurai & Thanjavur cards and removed `.eyebrow-dot`.
  - Updated hero copy to **V1.6** (`38` districts, `245` official stops, `14` Planner-Ready districts).
  - Added pure-Preact `HeroPlaceSlider.tsx` with CSS scroll-snap, Prev/Next, Pause/Play auto-scroll (pauses on hover/focus/touch; respects `prefers-reduced-motion`), numeric counter (`1 / 8`), district jump bar that smoothly scrolls to the chosen slide without hiding others, and graceful fallback card if any image fails.
- **Curated Local WebP Assets (`public/images/hero/*.webp` + `content/hero-slides.json`):** 8 verified CC-licensed Wikimedia Commons photos (`1200×675` WebP, visually inspected with blur/crop/watermark replacements for Madurai, Thanjavur, and Pamban Bridge). Zod-validated in `src/lib/schema.ts` and `scripts/validate-places.mjs`.
- **Service Worker (`public/sw.js`):** Hero WebP images are **excluded** from `SHELL_URLS` precache; visited `/images/hero/*` assets are cached strictly at runtime inside the capped `ula-runtime-v1` cache.

## V1.5 Release — All 38 Districts Live on Cloudflare Workers (`ffcc4c77-b453-45a6-afa1-85e190e82271`)
- **Live URL:** `https://ula-tamil-nadu-guide.sec24ci016.workers.dev`
- **Version ID:** **`ffcc4c77-b453-45a6-afa1-85e190e82271`** (deployed from `main` at `7db1536`, `574` assets uploaded).
- **SW Cache Bump:** `public/sw.js` bumped `ula-shell-v2` → **`ula-shell-v3`** (old caches automatically pruned in `activate`).
- **Live HTTP Smoke Check (`2026-12-30`):** All routes returned `200` with security & cache headers intact (`/`, `/itinerary/`, `/qr/`, `/qr/tiruvallur/`, `/districts/nilgiris/`, `/districts/erode/`, `/places/krishnagiri/krishnagiri-dam-park/`, `/qr/erode/bannari-amman-temple/`, `/places/erode/bannari-amman-temple/`, `/sw.js` containing `ula-shell-v3`, and `/manifest.webmanifest`).

## All-38-District Expansion — Wave 6 (Committed `74055a5`) — **38 / 38 COMPLETE**
- **Status:** Complete locally, verified (`validate:places`, `test:planner`, `check`, `build` with `PUBLIC_SITE_URL`, `verify:qr`), and committed locally on `main`.
- **Final 38-district total:** **245 verified official stops across all 38 districts** (`138` with verified official coordinates; `107` with `coordinates: null`; `38/38` verified `.nic.in` tourism portals).
- **New Wave 6 districts (34 stops total, all HTTP 200 `.nic.in` sources, `checked_date: 2026-12-30`):**
  - **`krishnagiri` (9 stops, 9 verified coords → Planner Eligible!):** `aiyur-eco-tourism-park`, `avathanapatti-lake-and-childrens-park`, `chandra-choodaswarar-temple`, `hanumantheertham`, `kattuveera-anjaneya-temple`, `kellavarapalli-dam-park`, `krishnagiri-dam-park`, `krishnagiri-museum`, `shree-parshwa-padmavathe-jain-temple`.
  - **`dharmapuri` (3 stops, 2 verified coords → Stop Guides):** `hogenakkal-falls`, `theerthamalai` (verified coords); `dharmapuri-fort-temple` (`null`, from verified `/holy-places/`).
  - **`erode` (6 stops, 0 coords → Stop Guides):** Extracted from `erode.nic.in/tourism/tourist-places/`: `bannari-amman-temple`, `bhavani-sangameshwarar-temple`, `vellode-bird-sanctuary`, `bhavanisagar-kodiveri-dams`, `government-museum-erode`, `thindalmalai-chennimalai-murugan-temples`.
  - **`tiruppur` (5 stops, 5 verified coords → Planner Eligible!):** `amaravathi-crocodile-farm`, `amaravathi-dam`, `indira-gandhi-wildlife-sanctuary`, `panchalinga-falls`, `thirumoorthi-dam`.
  - **`tiruvallur` (8 stops, 8 verified coords → Planner Eligible!):** `bhavani-amman-temple-periyapalayam`, `devi-karumariamman-temple-thiruverkadu`, `subramaniya-swami-temple-tiruttani`, `veeraraghava-perumal-temple-tiruvallur`, `poondi-reservoir`, `pulicat`, `viswaroopa-panchamukha-anjaneyaswami-temple`, `vadivudaiamman-thyagarajaswami-temple-thiruvottriyur`.
  - **`kallakurichi` (3 stops, 0 coords → Stop Guides):** `aadhi-thiruvarangam` (official hours `6:00 AM–8:00 PM` noted; confirm midday break locally), `kalvarayan-hills`, `veeratteswarar-temple-thirukkoilur`.
- **Itinerary Planner Eligible (≥ 3 verified coords — 14 districts):** `madurai` (15), `thanjavur` (15), `nilgiris` (13), `cuddalore` (12), `coimbatore` (11), `krishnagiri` (9), `tiruvallur` (8), `kanniyakumari` (6), `namakkal` (6), `pudukkottai` (6), `ramanathapuram` (6), `tiruppur` (5), `chennai` (3), `dindigul` (3).
- **Verification:** `validate:places` passed (38 districts, 245 places, 138 with verified coords); `test:planner` passed; `astro check` 0 errors / 0 warnings; `pnpm build` built **572 pages** in 5.62s; `verify:qr` passed (38 district sheets, 245 embedded stop SVGs, 245 single-stop cards).

## All-38-District Expansion — Wave 5 (Committed `56e35bd`)
- **Status:** Complete locally, verified (`validate:places`, `test:planner`, `check`, `build` with `PUBLIC_SITE_URL`, `verify:qr`), and committed locally on `main`. **Not pushed or deployed.**
- **Total after Wave 5:** **211 verified official stops across 32 districts** (`114` with verified official coordinates; `97` with `coordinates: null`). All **38/38** district tourism portals verified (`sivaganga.json` upgraded to `https://sivaganga.nic.in/tourism/tourism-places/`, HTTP `200`).
- **New Wave 5 districts (23 stops total, all HTTP 200 `.nic.in` sources, `checked_date: 2026-12-30`):**
  - **`tirunelveli` (2 stops, 2 verified coords → Stop Guides):** `agasthiyar-falls-papanasam`, `manimuthar-dam-falls`.
  - **`tenkasi` (4 stops, 0 coords → Stop Guides):** `thirumalaikumaraswamy-temple-panpozhi`, `sankaranarayana-swamy-temple-sankarankovil`, `kutraalanatha-swamy-temple-kutraalam`, `coutrallam-falls`.
  - **`thoothukudi` (5 stops, 2 verified coords → Stop Guides):** `panchalankurichi-fort` (official hours & Rs.2/Rs.1 fee confirmed), `ettayapuram-bharathiyar-memorial` (verified coords); `ayyanarsunai`, `kazhugumalai-jain-temple`, `kulasekaranpattinam-mutharamman-temple` (`null`; last two from verified `/tourism/places-of-interest/`).
  - **`virudhunagar` (3 stops, 0 coords → Stop Guides):** `ayyanar-falls-rajapalayam` (note: NIC pages list 10 km vs 14 km from Rajapalayam), `srivilliputhur-andal-temple`, `irukkankudi-mariamman-temple` (last two from verified `/tourism/holy-places/`).
  - **`sivaganga` (5 stops, 2 verified coords → Stop Guides):** `vettangudi-bird-sanctuary`, `pillayarpatti-temple` (official hours `6:00 AM–1:00 PM & 4:00 PM–8:30 PM` confirmed on `/tourism/holy-places/`); `kanadukathan`, `chettinadu-palace`, `keezhadi-excavation` (`null`; *cross-district overlap: existing `/places/madurai/keezhadi-archaeological-site/` preserved so V1.4 QR routes never break*).
  - **`karur` (4 stops, 2 verified coords → Stop Guides):** `sadasiva-brahmendral-adhistanam-nerur`, `ponnaniyar-dam` (verified coords); `kalyana-pasupatheswarar-temple`, `kalyana-venkataramana-swamy-temple-thanthonimalai` (`null`; last two from verified `/tourism/places-of-interest/`).
- **Itinerary Planner Eligible (≥ 3 verified coords — 11 districts, unchanged):** `madurai` (15), `thanjavur` (15), `nilgiris` (13), `cuddalore` (12), `coimbatore` (11), `kanniyakumari` (6), `namakkal` (6), `pudukkottai` (6), `ramanathapuram` (6), `chennai` (3), `dindigul` (3).
- **Verification:** `validate:places` passed (38 districts, 211 places, 114 with verified coords); `test:planner` passed; `astro check` 0 errors / 0 warnings; `pnpm build` built **498 pages** in 4.03s; `verify:qr` passed (32 district sheets, 211 embedded stop SVGs, 211 single-stop cards).

## All-38-District Expansion — Wave 4 (Committed `6a029da`)
- **Status:** Complete locally, verified (`validate:places`, `test:planner`, `check`, `build` with `PUBLIC_SITE_URL`, `verify:qr`), and committed locally on `main`. **Not pushed or deployed.**
- **Total after Wave 4:** **188 verified official stops across 26 districts** (`106` with verified official coordinates; `82` with `coordinates: null`).
- **New Wave 4 districts (26 stops total, all HTTP 200 `.nic.in` sources, `checked_date: 2026-12-30`):**
  - **`pudukkottai` (13 stops across 2 pages, 6 verified coords → Planner Eligible!):** `sittanavasal`, `avudaiyarkoil`, `kudimiyanmalai`, `thirumayam-fort`, `government-museum-pudukkottai`, `thirugokarnam-temple` (verified coords; Museum & Thirugokarnam genuinely share official NIC pin `10.388981, 78.799678`, cross-noted in both `verify_notes`; fixed Thirugokarnam canonical URL from 404 `/thirugokarnam-temple/` to HTTP 200 `/thirugokarnam/`); `kattubhava-pallivasal`, `avur-church`, `viralimalai-murugan-temple`, `kodumbalur`, `kunnandar-koil`, `malaiyadipatti`, `narthamalai` (`null`).
  - **`ariyalur` (2 stops, 2 verified coords → Stop Guides):** `karaivetti-bird-sanctuary`, `gangaikonda-cholapuram` *(cross-district overlap: existing `/places/thanjavur/gangaikonda-cholapuram/` preserved so V1.4 QR sheets never break)*.
  - **`mayiladuthurai` (3 stops, 0 coords → Stop Guides):** `kambar-mani-mandapam`, `poompuhar`, `tharangambadi`.
  - **`nagapattinam` (1 stop, 0 coords → Stop Guides):** `velankanni-basilica`.
  - **`tiruvarur` (3 stops, 1 DMS coord → Stop Guides):** `udayamarthandapuram-bird-sanctuary` (`10.4497, 79.4661` from official DMS text `10°26′59″N 79°27′58″E`); `vaduvoor-bird-sanctuary`, `muthupettai-mangrove-forest` (`null`).
  - **`perambalur` (4 stops, 2 verified coords → Stop Guides):** `sattanur-fossil-wood-park`, `ranjankudi-fort` (verified coords); `siruvachur-mathura-kaliamman-temple`, `chettikulam-ekambareswarar-temple` (`null`).
- **Itinerary Planner Eligible (≥ 3 verified coords — 11 districts):** `madurai` (15), `thanjavur` (15), `nilgiris` (13), `cuddalore` (12), `coimbatore` (11), `kanniyakumari` (6), `namakkal` (6), `pudukkottai` (6), `ramanathapuram` (6), `chennai` (3), `dindigul` (3).
- **Verification:** `validate:places` passed (38 districts, 188 places, 106 with verified coords); `test:planner` passed; `astro check` 0 errors / 0 warnings; `pnpm build` built **446 pages**; `verify:qr` passed (26 district sheets, 188 embedded stop SVGs, 188 single-stop cards).

## All-38-District Expansion — Wave 3 (Committed `9c020b5`)
- **Status:** Complete locally and verified (`validate:places`, `test:planner`, `check`, `build` with `PUBLIC_SITE_URL`, `verify:qr`). **Not committed, pushed, or deployed.**
- **Total after Wave 3:** **162 verified official stops across 20 districts** (`95` with verified official coordinates; `67` with `coordinates: null`).
- **New Wave 3 districts (51 stops total, all HTTP 200 `.nic.in` sources, `checked_date: 2026-12-30`):**
  - **`vellore` (11 stops across 2 pages, 0 coords → Stop Guides):** `vellore-fort`, `jalakandeshwarar-temple`, `sripuram-golden-temple`, `gangai-amman-temple-gudiyatham`, `vallimalai-murugan-temple`, `vilvatheeswarar-temple-thiruvalam`, `kirupanandha-variyar-memorial`, `vellore-district-science-centre`, `margabandeeshwarar-temple`, `morthana-dam`, `amirthi-zoological-park`.
  - **`ranipet` (13 stops across 2 pages, 0 coords → Stop Guides):** `konar-temple`, `kanja-sahib-cemetery-sholingur`, `valeeshwarar-temple`, `seven-mothers-perunkanchi`, `delhi-gate-arcot`, `arcot-fort` (verified Tamil slug URL), `vilapakkam`, `archaeological-site-museum-arcot`, `raja-rani-monument-ranipet`, `narasimhar-temple-sholinghur`, `mahendravadi`, `kanchanagiri-hills`, `ratnagiri-bala-murugan-temple`.
  - **`tirupathur` (9 stops, 0 coords → Stop Guides):** `anguthi-sunai`, `bindhu-madhavaraya-swamy-temple`, `athitheeswarar-temple`, `kavalur-observatory`, `periya-anjaneyar-temple-ambur`, `anganatheeswarar-temple-madavalam`, `nilavoor-view-point`, `jalagamparai-waterfalls`, `yelagiri-hills`.
  - **`tiruvannamalai` (3 stops, 0 coords → Stop Guides):** `arunachaleswarar-temple`, `sathanur-dam`, `jawadhu-hills`.
  - **`viluppuram` (3 stops, 1 coord → Stop Guides):** `auroville` (`12.0052821, 79.8128649`); `mangala-buddha-vihar`, `melmalaiyanur-angala-parameswari-temple` (`null`).
  - **`cuddalore` (12 stops across 2 pages, 12 verified coords → Planner Eligible!):** `silver-beach`, `pichavaram-mangrove-forest`, `chidambaram-natarajar-temple`, `veeranam-lake`, `devanathaswamy-temple-thiruvanthipuram`, `viruthagireeswarar-temple`, `vadalur-sathyagnana-sabai`, `samiyarpettai-beach`, `sri-raghavendra-swami-bhuvanagiri`, `fort-st-david`, `bhu-varaha-swamy-temple-srimushnam`, `thillai-kali-temple-chidambaram` (all sanity-checked 2–55 km from Cuddalore centroid).
- **Itinerary Planner Eligible (≥ 3 verified coords — 10 districts):** `madurai` (15), `thanjavur` (15), `nilgiris` (13), `cuddalore` (12), `coimbatore` (11), `kanniyakumari` (6), `namakkal` (6), `ramanathapuram` (6), `chennai` (3), `dindigul` (3).
- **Verification:** `validate:places` passed (38 districts, 162 places, 95 with verified coords); `test:planner` passed; `astro check` 0 errors / 0 warnings; `pnpm build` built **388 pages** in 5.59s; `verify:qr` passed (20 district sheets, 162 embedded stop SVGs, 162 single-stop cards).

## All-38-District Expansion — Wave 2 (Committed `094563e`)
- **Status:** Complete locally and verified (`validate:places`, `test:planner`, `check`, `build` with `PUBLIC_SITE_URL`, `verify:qr`). **Not committed, pushed, or deployed.**
- **Total after Wave 2:** **111 verified official stops across 14 districts** (`82` with verified official coordinates; `29` with `coordinates: null`).
- **New Wave 2 districts (50 stops total, all HTTP 200 `.nic.in` sources, `checked_date: 2026-12-30`):**
  - **`nilgiris` (13 stops across 2 pages, 13 coords → Planner Eligible!):** `tribal-museum`, `mudumalai-tiger-reserve`, `sims-park-coonoor`, `pykara-ooty`, `avalanche-ooty`, `glenmorgan-ooty`, `lambs-rock-coonoor`, `dolphins-nose-coonoor`, `raj-bhavan-ooty`, `doddabetta-ooty`, `ooty-lake`, `rose-garden-ooty`, `botanical-garden-ooty`.
  - **`coimbatore` (11 stops across 2 pages, 11 coords → Planner Eligible!):** `nilgiri-biosphere-nature-park`, `maruthamalai-murugan-temple`, `bethesda-prayer-centre`, `geedee-car-museum`, `kavi-aruvi-monkey-falls`, `semmozhi-poonga`, `tamil-nadu-police-museum`, `baralikadu-eco-tourism`, `valparai-hill-station`, `aliyar-dam`, `kovai-kutralam`.
  - **`dindigul` (4 stops, 3 coords → Planner Eligible!):** `soundararaja-perumal-temple-thadikombu`, `palani-murugan-temple`, `kodaikanal` (verified coords); `sirumalai` (`null`).
  - **`theni` (11 stops across 2 pages, 1 coord → Stop Guides):** `kumbakarai-falls` (`10.18, 77.5306` verified from official DMS text `10°10′48″N 77°31′50″E`); other 10 stops `null`.
  - **`salem` (5 stops, 2 coords → Stop Guides):** `yercaud`, `mettur-dam` (verified coords); `muttal-lake-anaivari-falls`, `sangagiri-fort` (`null`); `kurumbapatti-zoo` (`null` — official NIC page map link points far south at `10.6614, 77.8692`, flagged in `verify_notes`).
  - **`namakkal` (6 stops, 6 coords → Planner Eligible!):** `namagiri-amman-temple`, `namakkal-anjaneyar-temple`, `arthanareeswarar-temple-tiruchengode`, `kolli-hills`, `jedarpalayam-dam`, `namakkal-fort`.
- **Itinerary Planner Eligible (≥ 3 verified coords — 9 districts):** `madurai` (15), `nilgiris` (13), `thanjavur` (15), `coimbatore` (11), `kanniyakumari` (6), `namakkal` (6), `ramanathapuram` (6), `chennai` (3), `dindigul` (3).
- **Verification:** `validate:places` passed (38 districts, 111 places, 82 with verified coords); `test:planner` passed; `astro check` 0 errors / 0 warnings; `pnpm build` built **280 pages** in 3.22s; `verify:qr` passed (14 district sheets, 111 embedded stop SVGs, 111 single-stop cards).

## All-38-District Expansion — Wave 1 (Committed `f84c8ea`)
- **Status:** Complete locally and verified (`validate:places`, `test:planner`, `check`, `build` with `PUBLIC_SITE_URL`, `verify:qr`). **Not committed, pushed, or deployed.**
- **Total after Wave 1:** **61 verified official stops across 8 districts** (`46` with verified official coordinates; `15` with `coordinates: null`).
- **New Wave 1 districts (31 stops total, all HTTP 200 `.nic.in` sources, `checked_date: 2026-12-30`):**
  - **`chennai` (4 stops, 3 coords → Planner Eligible!):** `valluvarkottam`, `gandhi-mandapam`, `marina-beach` (verified coords from `chennai.nic.in` Direction links); `government-museum` (`null`).
  - **`chengalpattu` (5 stops, 1 coord → Stop Guides):** `mamallapuram` (verified coords); `vedanthangal-bird-sanctuary`, `thiruporur-murugan-temple` (official hours confirmed), `thirukalukundram-vedagiriswarar-temple`, `arignar-anna-zoological-park` (official hours confirmed) (`null`).
  - **`kancheepuram` (2 stops, 0 coords → Stop Guides):** Extracted from alternate layout `kancheepuram.nic.in/tourism/places-of-interest/`: `kailasanathar-temple` (official hours confirmed) and `kamakshi-amman-temple` (`null`).
  - **`tiruchirappalli` (7 stops, 0 coords → Stop Guides):** `rockfort-temple`, `srirangam-temple`, `jambukeswarar-temple`, `samayapuram-mariamman-temple`, `mukkombu-upper-anaicut`, `st-lourdes-church`, `natharsha-dargah` (all `null`).
  - **`kanniyakumari` (7 stops, 6 coords → Planner Eligible!):** `vivekananda-rock-memorial`, `mahatma-gandhi-mandapam`, `padmanabhapuram-palace`, `chitharal-jain-rock-cut-temple`, `mathoor-hanging-bridge`, `thiruparappu-water-falls` (verified coords from `kanniyakumari.nic.in` Direction links); `kamarajar-manimandapam` (`null`).
  - **`ramanathapuram` (6 stops, 6 coords → Planner Eligible!):** `ramanathaswamy-temple`, `thiru-uthirakosamangai`, `pamban-bridge`, `devipattinam-nava-bashanam`, `dhanushkodi`, `dr-apj-abdul-kalam-memorial` (all 6 verified coords from `ramanathapuram.nic.in` Direction links).
- **Itinerary Planner Eligible (≥ 3 verified coords):** `madurai` (15), `thanjavur` (15), `kanniyakumari` (6), `ramanathapuram` (6), `chennai` (3).
- **Verification:** `validate:places` passed (38 districts, 61 places, 46 with verified coords, 7 food items); `test:planner` passed; `astro check` 0 errors / 0 warnings; `pnpm build` built **174 pages** in 4.70s; `verify:qr` passed (8 district sheets, 61 embedded stop SVGs, 61 single-stop cards).
- **Repo hygiene:** Zero temporary scraping scripts inside `D:\Project\ULA` (all fetch/generation helpers kept in conversation scratch directory).

## All-38-District Expansion — Phase 0: Schema & Scaling Refactor (Committed `e1326ba`)
- **Status:** Complete locally and verified (`validate:places`, `test:planner`, `check`, `build` with `PUBLIC_SITE_URL`, `verify:qr`). **Not committed, pushed, or deployed.**
- **Approved Architecture Decisions (for all 38 districts):**
  1. **Coordinates (Option A):** `coordinates` is now optional/nullable (`{ lat, lng } | null`) via `CoordinatesSchema.nullable().default(null)`. Stop pages without coordinates omit the pin and display `"Map pin: verify locally"` + a text-based Google Maps search link; `MapView.tsx` and `CityDirectory.tsx` handle `null` safely.
  2. **`/qr/` Scaling (Option A):** Refactored `/qr/` (`src/pages/qr.astro`) into a district directory linking to new per-district printable A4 sheets at `/qr/{district}/` (`src/pages/qr/[district]/index.astro`). Existing single-stop printable cards at `/qr/{city}/{slug}/` remain intact. Updated `QrSheetFilter.tsx` to filter `All` vs `Saved only` dynamically per district.
  3. **Itinerary Planner Threshold (Option A):** Generalised `city` from hardcoded `['madurai', 'thanjavur']` to any valid Tamil Nadu district slug across `schema.ts`, `places.ts`, `planner.ts`, `offline.ts`, `SaveOfflineButton.tsx`, `ItineraryPlanner.tsx`, `districts/[slug].astro`, `validate-places.mjs`, and `verify-qr.mjs`. Planner enables a district only when it has **≥ 3 stops with verified coordinates** (`MIN_PLANNER_COORDS = 3`).
- **Slim `/itinerary/` Payload:** Added `PlannerPlaceSchema` / `toPlannerPlace()` so `itinerary.astro` passes only planner metadata (`slug`, `city`, `name_en`, `name_ta`, `category`, `coordinates`, `visit_duration_minutes`, `hours`, `entry_fee`, `official_url`, `best_time`, `typical_crowd`) — no full `history_en` / `history_ta` text serialized inline.
- **Verification:** `validate:places` passed (38 districts, 30 places across 2 districts, 30 with verified coords, 7 food items); `test:planner` passed; `astro check` 0 errors / 0 warnings; `pnpm build` built **106 pages** in 4.81s; `verify:qr` passed (2 district sheets, 30 embedded stop-page QR SVGs, 30 single-stop cards against live `PUBLIC_SITE_URL`).
- **Repo hygiene check:** Confirmed zero temporary probe scripts (no `discover-38.mjs`) in `D:\Project\ULA`.

### Phase 0 File List (Added / Modified)
- `src/lib/schema.ts` (modified)
- `src/lib/places.ts` (modified)
- `src/lib/planner.ts` (modified)
- `src/lib/offline.ts` (modified)
- `src/components/SaveOfflineButton.tsx` (modified)
- `src/components/CityDirectory.tsx` (modified)
- `src/components/MapView.tsx` (modified)
- `src/components/ItineraryPlanner.tsx` (modified)
- `src/components/QrSheetFilter.tsx` (modified)
- `src/pages/itinerary.astro` (modified)
- `src/pages/districts/[slug].astro` (modified)
- `src/pages/places/[city]/[slug].astro` (modified)
- `src/pages/qr.astro` (modified — district directory)
- `src/pages/qr/[district]/index.astro` (new — per-district printable A4 sheet)
- `src/pages/qr/[city]/[slug].astro` (modified — dynamic district link)
- `scripts/validate-places.mjs` (modified)
- `scripts/verify-qr.mjs` (modified)

## Phase 4 Listen UI & Per-Stop Printable QR (LIVE — V1.4)
- **Status:** Committed (`554c3b2`), pushed to `origin/main`, and deployed live to `https://ula-tamil-nadu-guide.sec24ci016.workers.dev` (Version ID: **`03ec2de7-9aeb-4a76-a166-a1101c733b17`**).
- **Upgraded `AudioGuide.tsx`:** Play/Pause/Resume/Stop, `ThemedSelect` speed selector, EN/TA toggle, clearly visible bilingual transcript synced to active language, official `source` domain link + `verify_notes` right inside the transcript panel, `voiceschanged` + `1200ms` fallback voice loading, clean cancel-and-restart fallback if Android Chrome `pause()`/`resume()` stalls, and actionable Android TTS setup instructions when no Tamil voice is installed.
- **Per-Stop QR & Printable Card:** Added build-time inline SVG QR code directly on every `/places/{city}/{slug}/` stop page (with `PUBLIC_SITE_URL` warning when unset), plus new single-stop printable A4 card route `/qr/{city}/{slug}/` (`src/pages/qr/[city]/[slug].astro`). Preserved existing all-30 `/qr/` sheet.
- **Extended `scripts/verify-qr.mjs`:** Validates all 30 `/qr/index.html` cards, all 30 embedded stop-page QR SVGs, and all 30 `/qr/{city}/{slug}/index.html` single-stop printable cards against `PUBLIC_SITE_URL`.

### Phase 4 File List (Added / Modified)
- `src/components/AudioGuide.tsx` (modified)
- `src/pages/places/[city]/[slug].astro` (modified)
- `src/pages/qr/[city]/[slug].astro` (new)
- `scripts/verify-qr.mjs` (modified)

## Phase 3 Official Government Source Audit (Local — Awaiting Approval)
- **Status:** All 30 Madurai & Thanjavur place JSONs migrated off `en.wikipedia.org` to HTTP-`200`-verified official `.gov.in` / `.nic.in` URLs (`checked_date: 2026-12-30`). Zero guessed URLs. **Not committed, pushed, or deployed.**
- **Strict validation (`scripts/validate-places.mjs`):** Now rejects any place whose `source` hostname does not end with `.gov.in` or `.nic.in`.
- **Coverage breakdown:**
  - **16 of 30 stops** link to dedicated official subpages (`6` on `madurai.nic.in/tourist-place/*`, `9` on `thanjavur.nic.in/tourist-place/*` including `thanjavur-art-gallery` under `thanjavur-palace`, and `1` on `ariyalur.nic.in/tourist-place/gangaikonda-cholapuram/`). `meenakshi-amman-temple` also links `https://maduraimeenakshi.hrce.tn.gov.in/` (`200 OK`).
  - **14 of 30 stops** have no dedicated district `/tourist-place/` page discovered yet and are linked honestly to verified `200 OK` official parent portals (`tnarch.tn.gov.in`, `hrce.tn.gov.in`, `madurai.nic.in/tourist-places/`, `thanjavur.nic.in/tourist-places/`), flagged in `verify_notes` for human review.
- **Broken old paths caught & fixed:** `thanjavur.nic.in/sivaganga-park/` and `thanjavur.nic.in/art-gallery/` returned HTTP `404`; `www.tnarch.gov.in` redirects to `https://tnarch.tn.gov.in/`.
- **`public/sw.js` check confirmed:** Same-origin `/_astro/*` CSS/JS bundles are already cached cache-first while `maplibre-gl` remains strictly excluded.

## Phase 2 PWA & Offline Saved Itineraries (Local — Awaiting Approval)
- **Status:** Built and verified locally (`pnpm check`, `pnpm build`, `pnpm run verify:qr`, `pnpm run test:planner`). **Not committed, pushed, or deployed.**
- **Approved Direction:** Option A (Listen UI + QR on each stop page in Phase 4); English + Tamil text-only guides; keep existing `உ` logo and leave `index.astro`'s `.eyebrow-dot` untouched.
- **PWA Icons & Manifest (`public/manifest.webmanifest`, `public/icons/*.png`):** Added `id`, `scope`, updated description, and generated `icon-192.png` (`7.9 KB`), `icon-512.png` (`22.5 KB`), and `icon-512-maskable.png` (`13.0 KB`) matching `public/favicon.svg` (`#4E1F5C` / `#F4B400` / `உ`). Added `apple-touch-icon` to `src/layouts/BaseLayout.astro`.
- **Install UI (`src/components/InstallAppButton.tsx`):** Handles `beforeinstallprompt` / `appinstalled` with iOS & Android manual install fallback on `/saved/` and a compact footer button (`Footer.astro`) that appears only when installable — keeping the `360px` header uncluttered.
- **Service Worker (`public/sw.js`):** Bumped shell cache to `ula-shell-v2` (now precaches `/itinerary/` and PNG icons alongside `/`, `/saved/`, `/qr/`). Added capped `ula-runtime-v1` (max `40` entries) to auto-cache opened `/places/*`, `/districts/*`, and `/itinerary/` HTML pages. Offline lookup order: `ula-saved-v1` → `ula-runtime-v1` → `ula-shell-v2` → offline fallback. Fixed `caches.match('/', { cacheName })` to use `matchFromCache`. Never caches `maplibre-gl` or cross-origin requests.
- **Saved Itineraries (`src/lib/offline.ts`, `src/components/ItineraryPlanner.tsx`, `src/components/SavedPlacesPanel.tsx`, `src/pages/saved.astro`):** Added `SavedItineraryEntry` storage (`ula-saved-itineraries-v1`), **Save plan offline** button on `/itinerary/` (caches `/itinerary/` + every stop URL in the plan), and a **Saved Itineraries** section on `/saved/` with animated list updates (`useAutoAnimate`).
- **Source Audit Flag (for Phase 3):** `28 of 30` place JSONs still have `source` pointing to `en.wikipedia.org` (only `sivaganga-park.json` and `thanjavur-art-gallery.json` point to `thanjavur.nic.in`). Phase 3 will migrate/verify against official `.gov.in`/`.nic.in` sources only (never guessing URLs) and mark unverified facts `"verify locally"`.

### Phase 2 File List (Added / Modified)
- `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-512-maskable.png` (new)
- `public/manifest.webmanifest` (modified)
- `public/sw.js` (modified)
- `src/layouts/BaseLayout.astro` (modified)
- `src/components/InstallAppButton.tsx` (new)
- `src/components/Footer.astro` (modified)
- `src/lib/offline.ts` (modified)
- `src/components/ItineraryPlanner.tsx` (modified)
- `src/components/SavedPlacesPanel.tsx` (modified)
- `src/pages/saved.astro` (modified)

## V1.3 All-38-District Trip Wrapper & Smarter Planner (Live)
- **Active Version ID:** `98020556-97f6-464a-93ee-be2a19128d0e` on `https://ula-tamil-nadu-guide.sec24ci016.workers.dev`.
- **All 38 official TN districts (`content/districts/*.json`):** Generated from verified official district list (`igod.gov.in` / `lokbhavan.tn.gov.in`) and live-checked on `2026-12-27`: **37/38** resolved HTTP `200` directly to `/tourist-places/` or `/tourism/tourist-places/`; **`sivaganga`** returned root `https://sivaganga.nic.in/` (`nic_tourism_verified: false`). Zero fabricated places for the 36 `Portal Wrapper` districts.
- **Homepage redesign (`/`):** Replaced the 30-place wall of cards with a clean Festival car wrapper featuring the `SearchableSelect` district picker, 2 featured `Full Planner Ready` cards (Madurai & Thanjavur), all 38 districts grouped by region (North/Central/West/South), and official booking/stay/helpline cards (`112`, `1363`, `1800 425 31111`).
- **Official portal URL checks (`2026-12-27`):** `tnstc.in` → `200` `https://www.tnstc.in/OTRSOnline/`, `hrce.tn.gov.in` → `200`, `asi.nic.in` → `200`. **TTDC:** `https://www.ttdcbooking.com/` is TTDC's current official booking domain (alongside `ttdconline.com`; both timed out on Node HEAD probes, confirmed via official search results). Never linked commercial `tamilnadutourism.com`.
- **Stable time-slot ordering (`src/lib/planner.ts`):** Each day's stops are stably sorted `morning` → `midday-indoor` → `evening` before computing hop distances and the multi-stop Google Maps link.
- **Smarter Planner (`src/lib/planner.ts` & `/itinerary/`):** Added **Morning / Midday Indoor / Evening** slot grouping, **Starting-Point Override** (`center`, `railway`, `bus`, `airport` encoded in `?start=` URL query, zero GPS), **Know Before You Go** checklist, **Arrival & Local Transit** guide, static **Festival & Peak-Day** notes (`content/festivals/*.json`), and an optional on-demand zero-key **Open-Meteo** `Check weather` button (online only, never cached).
- **Offline safety:** `public/sw.js` stays lightweight—shell + saved pages only; never precaches all 38 district pages or `maplibre-gl`. All 30 `/places/{city}/{slug}/` routes remain intact so printed QR sheets never break.

## V1.2 Fix & Scope Update (Live)
- **Active Version ID:** `dbf4af61-b8bd-4567-a61b-3f81227f0490` on `https://ula-tamil-nadu-guide.sec24ci016.workers.dev`.
- **Removed `BHASHINI_API_KEY` & build-time audio:** Deleted `scripts/build-audio.mjs`, `src/data/audio-manifest.json`, and the `audio:build` script. Replaced `AudioGuide.tsx` with a **zero-key browser-native `window.speechSynthesis` reader** (play/pause/resume/stop, speed control, English/Tamil voice detection, honest notice when a device lacks a Tamil voice).
- **MapLibre GL JS v6 worker fix (`src/components/MapView.tsx`):**
  - Root cause: `maplibre-gl` v6.23.1 ships as ES modules with a separate `maplibre-gl-worker.mjs` that Vite/Astro cannot auto-resolve, causing worker/tile load failures (and rendering a black dark-mode canvas with `"Map tiles could not load right now"`). Both OpenFreeMap `liberty` and `dark` style endpoints returned HTTP `200 JSON`.
  - Fix: Explicitly imported `maplibre-gl/dist/maplibre-gl-worker.mjs?url` and called `setWorkerUrl(workerUrl)` before `new Map(...)`, prevented redundant `setStyle` on mount, filtered non-fatal map errors, and decoupled numbered marker rendering from `style.load` so pins always render on a neutral surface even offline.
- **Official links & copy/paste locations:** Added `CopyLocationButton.tsx` (clipboard API + textarea fallback), per-place **Official** / **Maps** / **Copy location** actions on directory cards, place pages, and itinerary stops, plus a per-day **Copy itinerary locations** button on `/itinerary`.
- **Visual fixes:** Removed remaining colored `border-left` stripes (`.summary-banner`, `.story-card`, `.audio-guide`, `.saved-status-bar`) and replaced all native `<select>` controls with pure-Preact **`ThemedSelect.tsx`** (`role="listbox"`, `ArrowUp`/`ArrowDown`/`Enter`/`Escape`, click-outside close).

## V1.1 UI Polish & Tourism Enrichment (Live)
- **Active Version ID:** `e115af07-a1df-41e1-b156-d69d55c87728` on `https://ula-tamil-nadu-guide.sec24ci016.workers.dev`.
- **Visual fixes:** Removed colored `border-top` ("color lip") accents from `.tier-card`, `.planner-controls`, `.map-shell`, and `.saved-card` in favor of clean `1px solid var(--border)` borders; removed the right arrow (`→`) from `CityDirectory.tsx` cards; added themed global `select` styling with custom light/dark SVG chevrons in `src/styles/tokens.css`.
- **Official-source enrichment (`2026-12-27`):** Added optional Zod-validated `official_url`, `best_time`, `typical_crowd` (explicitly labeled **"Typical (not live)"**), and `booking_links` across all 30 place JSON files. Cross-checked `madurai.nic.in/tourist-places/`, `thanjavur.nic.in/tourist-places/`, `ttdconline.com`, `hrce.tn.gov.in`, and `asi.nic.in` (Saraswathi Mahal Library timings confirmed on `thanjavur.nic.in`). Kept `"verify locally"` on all still-unconfirmed hours/fees.
- **Deterministic feasibility (`src/lib/planner.ts`):** Added estimated road distance (`×1.35`), travel-time buffer estimates, **coverability badges** (`Comfortably coverable` / `Full day (tight)` / `Overpacked — consider removing a stop or adding a day`), typical crowd advisories, and one-tap multi-stop **Open route in Google Maps** links.
- **Curated local food & Official Portals hub:** Added Zod-validated `content/food/{madurai,thanjavur}.json` (7 items, separated from monument routes with `"verify hours locally"` notes) and a collapsible Official Portals & Booking Links hub on `/itinerary` plus place pages.
- **ASI ticket honesty check:** Did **not** attach `asi.payumoney.com` directly to free-entry temples (Brihadeeswarar, Airavatesvara, Gangaikonda Cholapuram) or state-protected Thirumalai Nayakkar Mahal; only linked `asi.nic.in` info and noted in the hub that online tickets apply only to ticketed ASI monuments.

## Phase 4 Deployment & Decisions (Live)
- **Live URL:** `https://ula-tamil-nadu-guide.sec24ci016.workers.dev` (Version ID: `2ba9b719-2dbd-49f8-9aa1-97062293dc44`).
- **Service Worker soft-navigation fix (`public/sw.js`):** Updated to handle **both** full document navigations (`req.mode === 'navigate'`) and Astro `<ClientRouter />` same-origin HTML `fetch()` requests, normalizing trailing slashes when matching `ula-saved-v1` and `ula-shell-v1`. Still excludes `maplibre-gl` and cross-origin requests.
- **Security & cache headers (`public/_headers`):** Verified live via `curl -I` — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()` on all routes; `/_astro/*` immutable (`max-age=31536000`); `/sw.js` `no-cache, must-revalidate`; HTML routes `public, max-age=0, must-revalidate`. Strict CSP deferred until verified in-browser against OpenFreeMap, MapLibre `blob:` workers, Google Fonts, and Astro inline scripts.
- **Offline Maps (V1 decision):** Ships with **online-only OpenFreeMap** + offline saved places/text. R2-hosted regional PMTiles deferred to Later.
- **Audio (V1.2 decision):** Uses zero-key browser-native `window.speechSynthesis` narration (removed Bhashini/`BHASHINI_API_KEY`).

## Phase 3 Coordinate Audit Corrections (Verified Against Wikipedia)
- `thanjavur/alangudi-aapatsahayeereswarar-temple.json`: corrected `10.7993, 79.1979` (`7.4 km`) → **`10.8300, 79.4103`** (`10°49'48"N 79°24'37"E`, ~31 km east of Brihadeeswarar Temple, Thiruvarur district).
- `madurai/alagar-kovil.json`: corrected `10.1917, 78.2250` (`32.4 km`) → **`10.0741, 78.2144`** (`10°04'27"N 78°12'52"E`, ~20 km northeast of Meenakshi Temple).
- `madurai/pazhamudircholai-murugan-temple.json`: corrected `10.2000, 78.2333` (`33.6 km`) → **`10.0942, 78.2233`** (`10°05'39"N 78°13'24"E`, ~22 km northeast of Meenakshi Temple).

## Phase 3 Architecture — Audio, QR & Offline
- **V1.2 Note (Historical):** Original Phase 3 Bhashini TTS script (`scripts/build-audio.mjs`) and `src/data/audio-manifest.json` were removed in V1.2 in favor of zero-key browser-native `window.speechSynthesis`.
- **Printable QR Sheet (`/qr`):**
  - Uses build-time `qrcode` SVG rendering (zero runtime QR JS bundle).
  - Reads `PUBLIC_SITE_URL`; if unset, shows a visible warning banner on `/qr` so `localhost` QR sheets are never accidentally printed for real-world use.
- **Service Worker & Offline (`public/sw.js` + `src/lib/offline.ts`):**
  - Caches app shell (`ula-shell-v1`) and user-saved place pages + manifest audio (`ula-saved-v1`).
  - **Excludes** the ~1 MB lazy-loaded `maplibre-gl` chunk from precache, and **never** intercepts or caches `tile.openstreetmap.org` or OpenFreeMap tiles.
  - Registered once in `BaseLayout.astro` (guarded against `<ClientRouter />` swap duplicates).
- **Phase 4 Offline Map Decision (Cloudflare Limits):**
  - Verified **Cloudflare Workers Static Assets** per-file limit: **25 MiB per file** (Free & Paid; 20,000 files Free / 100,000 Paid). Files > 25 MiB require Cloudflare R2.
  - A focused regional **PMTiles** extract covering Madurai + Thanjavur (up to z14) is typically small enough to evaluate against the 25 MiB limit (or host on R2); we will decide between PMTiles vs. OpenFreeMap's user-triggered offline limits (max 3,000 tiles / 50 MB / 4 parallel threads) before Phase 4.

## Phase 2 Architecture & Map Provider Notes
- **OpenFreeMap + MapLibre GL JS (online map only):**
  - Styles used: `https://tiles.openfreemap.org/styles/liberty` (light mode) and `https://tiles.openfreemap.org/styles/dark` (dark mode). No API key required.
  - Required attribution shown directly under the map and in compact control: `© OpenFreeMap · © OpenMapTiles · Data from OpenStreetMap`.
  - **Lazy-loaded:** `MapView.tsx` is dynamically imported inside `ItineraryPlanner.tsx` only on `/itinerary`, so `/` and all 30 place pages never download MapLibre.
  - **Mobile scroll safety:** `cooperativeGestures: true` plus a dedicated mobile **Show/Hide Day Map** toggle prevents vertical scroll trapping at 360px while keeping page pinch-zoom enabled.
  - **Route lines:** Dashed lines represent **straight-line stop order only**, not turn-by-turn road navigation or live traffic.
- **Deterministic Planner (`src/lib/planner.ts`):**
  - Pure code (no LLM). Uses Haversine distance and greedy nearest-neighbor ordering anchored at Meenakshi Amman Temple (Madurai) and Brihadeeswarar Temple (Thanjavur).
  - Separates **core city stops** from **outskirts/day-trip sites** (`alagar-kovil`, `pazhamudircholai-murugan-temple`, `keezhadi-archaeological-site`, `samanar-hills`, `yanaimalai-narasimha-temple` in Madurai; `airavatesvara-temple-darasuram`, `gangaikonda-cholapuram`, `swamimalai-murugan-temple`, `alangudi-aapatsahayeereswarar-temple`, `thiruvaiyaru-panchanadeeswarar-temple`, `manora-fort`, `mahamaham-tank-kumbakonam` in Thanjavur).
  - Outskirts sites are grouped into direction sub-clusters (e.g., `kumbakonam-ne` vs. `south-coast`) so day trips never ping-pong across districts.
  - All trip state lives strictly in **shareable URL query parameters** (zero server storage, zero logging, zero DB).
  - Budget summary never invents rupee prices; it counts confirmed free stops vs. `"verify locally"` fees.

## Deferred / Planned Notes (Not Built in V1 Phase 2)
- **Groq AI ("ask about a place"):** Under *Later* scope in `ULA_PLAN_v2.md`. No live Groq routes or API keys are added in V1. When built later, the Worker endpoint must keep the key server-side, avoid logging personal input, enable **Groq Zero Data Retention (ZDR)** in the Groq Console (*Data Controls*), and show a clear user notice that prompts are sent to an AI service.
- **Offline Map Tiles (Phase 2/3):** **Never** prefetch, bulk-download, or scrape `tile.openstreetmap.org`. Keep offline caching strictly for saved places, text, and audio first. Before Phase 2, choose between:
  - **PMTiles (recommended):** Pre-packaged regional Madurai & Thanjavur vector tile extracts served as static assets via `pmtiles://`.
  - **OpenFreeMap:** Only explicit user-triggered downloads under their public limits (max 3,000 tiles, 50 MB, max 4 parallel requests).

## Data Verification Flags (`"verify locally"`)
All 30 places (`15` Madurai, `15` Thanjavur) include verified source URLs and `checked_date` (`2026-12-26`). Fields that vary seasonally, by temple festival, or could not be confirmed from a single authoritative source are explicitly marked `"verify locally"` and listed below for human review:

### Madurai (15 places)
- **Hours + Entry fee verify locally:** `koodal-azhagar-temple`, `thiruparankundram-murugan-temple`, `samanar-hills`, `kazimar-big-mosque`, `goripalayam-dargah`, `st-marys-cathedral`, `puthu-mandapam`, `yanaimalai-narasimha-temple`, `keezhadi-archaeological-site`, `thirumalai-nayakkar-mahal`, `alagar-kovil`, `pazhamudircholai-murugan-temple`
- **Entry fee only verify locally:** `meenakshi-amman-temple` (special darshan), `gandhi-memorial-museum`
- **Hours note:** `vandiyur-mariamman-teppakulam` (tank perimeter open 24h; shrine hours verify locally; entry free)

### Thanjavur (15 places)
- **Hours + Entry fee verify locally:** `airavatesvara-temple-darasuram`, `alangudi-aapatsahayeereswarar-temple`, `gangaikonda-cholapuram`, `mahamaham-tank-kumbakonam`, `manora-fort`, `punnainallur-mariamman-temple`, `schwartz-church`, `sivaganga-park`, `swamimalai-murugan-temple`, `thanjai-mamani-koil`, `thanjavur-art-gallery`, `thanjavur-maratha-palace`, `thiruvaiyaru-panchanadeeswarar-temple`
- **Entry fee only verify locally:** `saraswathi-mahal-library`
- **Confirmed baseline:** `brihadeeswarar-temple` (6:00 AM–12:30 PM & 4:00 PM–8:30 PM; free entry; confirm festival changes locally)
