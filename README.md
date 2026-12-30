# Ula — Tamil Nadu Trip Wrapper & Heritage Planner

Browse all **38 official Tamil Nadu districts** in one fast, offline-friendly wrapper—now with **245 official heritage stop guides across all 38 districts** (plus **14 Planner-Ready districts** with ≥ 3 verified coordinates). **No accounts, no database, zero API keys.**

> Historical reference: [`ULA_PLAN_v2.md`](./ULA_PLAN_v2.md) (kept untouched)  
> Current status: **V1.6 Live** (`801883cb-92ae-46fa-ae78-dc632aa73204`) · **V1.7 built & verified locally (awaiting approval before commit/deploy)**  
> Live URL: **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (`801883cb-92ae-46fa-ae78-dc632aa73204`)

## Stack
- **Framework:** Astro 5 (static output) + pure Preact + TypeScript
- **Districts Layer (V1.3 + Waves 1–6):** 38 Zod-validated `content/districts/*.json` entries (`38/38` verified tourism subpaths including `sivaganga.nic.in/tourism/tourism-places/`), regional homepage, and `/districts/{slug}/` pages. **245 verified official stops across all 38 districts**.
- **Mapping:** MapLibre GL JS (`^6.23.1`, lazy-loaded only on `/itinerary`, explicit v6 ES module worker URL) + **OpenFreeMap** (`liberty` light / `dark` dark styles; no API key required)
- **Planner (V1.3):** Morning / Midday Indoor / Evening temple-break grouping, Starting-Point Override (Railway/Bus/Airport/Center, no GPS), feasibility & coverability badges, festival notes, Know Before You Go checklist, and optional on-demand zero-key **Open-Meteo** weather hint
- **Voice Narration:** Zero-key browser-native `window.speechSynthesis` Listen Guide (`AudioGuide.tsx`) with Play/Pause/Resume/Stop, speed control (`ThemedSelect`), synced EN/TA visible transcript, Android pause/resume fallback, official source link, and clear Tamil-voice setup instructions when missing
- **QR Codes:** Build-time inline SVG QR codes via `qrcode` (`^1.5.4`) — `/qr/` is a district directory linking to per-district printable A4 sheets at `/qr/{district}/`, embedded directly on every `/places/{city}/{slug}/` stop page, and as single-stop printable cards at `/qr/{city}/{slug}/`
- **Offline / PWA:** `public/manifest.webmanifest` (192×192, 512×512 & maskable PNG icons rendered from the existing `உ` logo), `InstallAppButton.tsx` (in `/saved/` and compact footer prompt keeping the 360px header clean), and `public/sw.js` (`ula-shell-v4` shell + `ula-runtime-v1` capped auto-cache for opened stops/districts/itinerary + `ula-saved-v1` for pinned stops & saved itineraries; never caches `maplibre-gl` or external map tiles)
- **Saved Itineraries:** **Save plan offline** action on `/itinerary/` stores day plans (`ula-saved-itineraries-v1`) and caches their stop pages inside `ula-saved-v1` for offline viewing on `/saved/`
- **UI Controls:** Pure-Preact `ThemedSelect.tsx` & `SearchableSelect.tsx` (`combobox` + `role="listbox"`) styled with Festival car tokens
- **Theme (V1.6):** Crisp **Festival Car Violet & Heritage Segments** palette (`tokens.css`: porcelain-white / deep-violet `#130A1A`, Vermilion `#B8321F` / `#E84C35`, Turmeric `#F4B400`, Temple Violet `#4E1F5C` / `#CFA4E6`, plus distinct `North` teal / `Central` marigold / `West` indigo / `South` crimson region cards) with `Fraunces` (headings) and `Noto Sans Tamil` + `Noto Sans` (bilingual body)
- **Offline Bilingual i18n (V1.6):** Built-in `EN | தமிழ்` toggle in the header (`src/lib/i18n.ts`, persisted in `localStorage` as `ula-lang`, no-flash synchronous `<head>` init, synced across `<ClientRouter />` swaps, `HeroPlaceSlider`, `HomeDistrictJump`, and `AudioGuide` — zero external scripts or Google Translate)
- **Transitions & Motion (V1.6):** GPU-only Astro `<ClientRouter />` View Transitions (`transition:name="page-content"`) and `astro:page-load`-hooked staggered section/card reveals (`prefers-reduced-motion` safe)
- **Homepage Hero Slider (V1.6):** Pure-Preact `HeroPlaceSlider.tsx` featuring **8 curated local WebP photos** (`public/images/hero/*.webp`, verified Wikimedia Commons CC licenses + attribution in `content/hero-slides.json`), CSS scroll-snap, Prev/Next, Pause/Play auto-scroll (`prefers-reduced-motion` aware), numeric counter (`1 / 8`), and a district jump bar. Runtime-cached only (never precached in `sw.js`).
- **Hosting:** Cloudflare Workers with Static Assets (`wrangler.jsonc`)

## Commands (`pnpm` only)
```bash
pnpm install             # Install dependencies
pnpm dev                 # Start local Astro dev server
pnpm run validate:places # Validate all 38 districts, all places across content/places/* (enforces .gov.in/.nic.in sources & optional coords), food, festivals & arrival JSONs
pnpm run test:planner    # Run deterministic planner, feasibility, start-hub & slot unit tests
pnpm check               # Run astro check (TypeScript & Astro diagnostics)
pnpm build               # Validate JSON data + build static site to dist/
pnpm run verify:qr       # Verify /qr/ district directory, per-district /qr/{district}/ sheets, embedded stop QR SVGs & single-stop /qr/{city}/{slug}/ cards
pnpm preview             # Preview built site locally
```

## Environment Variables
- `PUBLIC_SITE_URL` — Set to your live HTTPS origin before building `/qr` sheets for real-world printing (e.g., `https://ula-tamil-nadu-guide.sec24ci016.workers.dev`). When unset, `/qr` falls back to `http://localhost:4321` and displays a warning banner.
- **Zero API keys or secrets required.**
