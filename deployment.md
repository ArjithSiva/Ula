# Deployment Guide (`deployment.md`)

Target host: **Cloudflare Workers with Static Assets** (`wrangler.jsonc`).

> Note: `ULA_PLAN_v2.md` originally referenced "Cloudflare Pages and Worker". Cloudflare now recommends **Workers with Static Assets** as the unified default for new Astro sites (serving static `dist/` assets alongside optional Worker API routes).

## Current Status
- **V1.7 (LIVE — Full Inner-Page Offline i18n, Pill Centering & Hero Cache):** Deployed to **Cloudflare Workers with Static Assets** at **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (Version ID: **`ee68da04-4731-44ce-95be-f4e6f02deef9`**, commit `1cd92ec`, `592` assets uploaded). Full inner-page offline `EN | தமிழ்` i18n across all routes and Preact components, standardized optical pill badge centering (`display: inline-flex; align-items: center; justify-content: center; line-height: 1; text-box: trim-both cap alphabetic;`), slightly larger mobile header `.lang-btn`/`.theme-btn` tap targets, dedicated `HERO_CACHE = 'ula-hero-v1'` (cap `12`) for runtime-only hero WebPs, and `SHELL_CACHE` bumped to **`ula-shell-v5`**. All live HTTP `200` smoke checks passed.
- **V1.6 (LIVE — Visual Refresh, Motion & Offline i18n):** Deployed to **Cloudflare Workers with Static Assets** at **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (Version ID: **`801883cb-92ae-46fa-ae78-dc632aa73204`**, commit `5569f2d`). Restored crisp **Festival Car Violet & Heritage Segments** palette in `src/styles/tokens.css`, fixed `HomeDistrictJump` dropdown z-index above `HeroPlaceSlider`, added pure-Preact `HeroPlaceSlider.tsx` with 8 visually inspected CC-licensed local WebP photos (`public/images/hero/*.webp` + `content/hero-slides.json`), added GPU-only `<ClientRouter />` View Transitions + `astro:page-load` section reveals, added built-in offline **`EN | தமிழ்` i18n** (`src/lib/i18n.ts`, `localStorage['ula-lang']`, compact `360px`-safe single-row `த`/`EN` toggle with `திட்டம்`, `astro:after-swap` pre-paint swap, plain-text footer Translate tip), fixed `/itinerary/` dark-mode `.slot-evening` & `.sselect-opt-badge` contrast, centered uppercase pill badges across `/qr/`, `/districts/`, and `/places/*`, removed `V1.6 ·` / `V1.3 ·` eyebrow prefixes, bumped `public/sw.js` to **`ula-shell-v4`** (hero WebP runtime-only), and passed all live HTTP `200` smoke checks.
- **V1.5 (LIVE — 38 / 38 COMPLETE):** Deployed to **Cloudflare Workers with Static Assets** at **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (Version ID: **`ffcc4c77-b453-45a6-afa1-85e190e82271`**, commit `7db1536`). **245 verified official stops across all 38 districts** (**138 with verified coords**, **14 Planner-Ready districts**), **572 static pages**, **574 uploaded assets**, `sw.js` bumped to **`ula-shell-v3`**, live HTTP `200` smoke checks passed across existing and new Wave 6 routes.
- **Wave 6 (Committed `74055a5`):** Added **34 verified official stops across the final 6 districts** (`krishnagiri`, `dharmapuri`, `erode`, `tiruppur`, `tiruvallur`, `kallakurichi`) bringing total to **245 stops across all 38 districts** (**138 with verified coords**, **14 Planner-Ready districts**). Built **572 pages** locally with `PUBLIC_SITE_URL` set; `verify:qr` verified 38 district sheets, 245 embedded SVGs, and 245 single-stop cards.
- **Wave 5 (Committed `56e35bd`, local):** Added **23 verified official stops across 6 districts** (`tirunelveli`, `tenkasi`, `thoothukudi`, `virudhunagar`, `sivaganga`, `karur`) bringing total to **211 stops across 32 districts** (**114 with verified coords**, **11 Planner-Ready districts**). Upgraded `content/districts/sivaganga.json` to verified `https://sivaganga.nic.in/tourism/tourism-places/`. Built **498 pages** locally with `PUBLIC_SITE_URL` set; `verify:qr` verified 32 district sheets, 211 embedded SVGs, and 211 single-stop cards. **Not pushed or deployed.**
- **Wave 4 (Committed `6a029da`, local):** Added **26 verified official stops across 6 districts** (`pudukkottai`, `ariyalur`, `mayiladuthurai`, `nagapattinam`, `tiruvarur`, `perambalur`) bringing total to **188 stops across 26 districts** (**106 with verified coords**, **11 Planner-Ready districts**). Built **446 pages** locally with `PUBLIC_SITE_URL` set; `verify:qr` verified 26 district sheets, 188 embedded SVGs, and 188 single-stop cards. Fixed `thirugokarnam-temple.json` canonical URL to `https://pudukkottai.nic.in/tourist-place/thirugokarnam/`. **Not pushed or deployed.**
- **Wave 3 (Committed `9c020b5`, local):** Added **51 verified official stops across 6 districts** (`vellore`, `ranipet`, `tirupathur`, `tiruvannamalai`, `viluppuram`, `cuddalore`) bringing total to **162 stops across 20 districts** (**95 with verified coords**, **10 Planner-Ready districts**).
- **Wave 2 (Committed `094563e`, local):** Added **50 verified official stops across 6 districts** (`nilgiris`, `coimbatore`, `dindigul`, `theni`, `salem`, `namakkal`) bringing total to **111 stops across 14 districts** (**82 with verified coords**, **9 Planner-Ready districts**).
- **Wave 1 (Committed `f84c8ea`, local):** Added **31 verified official stops across 6 districts** (`chennai`, `chengalpattu`, `kancheepuram`, `tiruchirappalli`, `kanniyakumari`, `ramanathapuram`) bringing total to **61 stops across 8 districts** (**46 with verified coords**, **5 Planner-Ready districts**).
- **Phase 0 Scaling Refactor (Committed `e1326ba`, local):** Generalized `city` slugs, made `coordinates` optional (`{ lat, lng } | null`), slimmed `/itinerary/` serialized props, converted `/qr/` into a district directory + `/qr/{district}/` printable A4 sheets (keeping `/qr/{city}/{slug}/` intact), and updated `validate-places.mjs` + `verify-qr.mjs` for dynamic counts.
- **V1.4 (LIVE):** Deployed to **Cloudflare Workers with Static Assets** at **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (Version ID: **`03ec2de7-9aeb-4a76-a166-a1101c733b17`**, commit `554c3b2`). Includes:
  - Phase 2: Android-installable PNG icons (`192`, `512`, `maskable`), updated `manifest.webmanifest`, `InstallAppButton.tsx`, `sw.js` `ula-shell-v2` + capped `ula-runtime-v1` (40 entries), `/_astro/*` cache-first (excluding `maplibre-gl`), and offline saved itineraries (`ula-saved-itineraries-v1`).
  - Phase 3: All 30 place JSONs migrated from Wikipedia to verified `.gov.in` / `.nic.in` sources (`2026-12-30`), enforced by `scripts/validate-places.mjs`.
  - Phase 4: Upgraded `AudioGuide.tsx` (visible synced EN/TA transcript, Android TTS quirks handling, no-Tamil-voice instructions), embedded per-stop QR SVGs on `/places/{city}/{slug}/`, new single-stop printable `/qr/{city}/{slug}/` cards, and extended `scripts/verify-qr.mjs`.
- **V1.3 (previous):** Version ID `98020556-97f6-464a-93ee-be2a19128d0e`. All-38-district trip wrapper (`/districts/` + 38 `/districts/{slug}/` pages), redesigned `/` homepage, `SearchableSelect.tsx`, stably sorted Morning/Midday/Evening planner grouping, Starting-Point Override (`?start=`), festival/arrival/checklist JSONs, and optional zero-key Open-Meteo weather check. All 30 `/places/{city}/{slug}/` QR routes preserved.
- **V1.2 (previous):** Version ID `dbf4af61-b8bd-4567-a61b-3f81227f0490`.
- **V1.1 (previous):** Version ID `e115af07-a1df-41e1-b156-d69d55c87728`.
- **Phase 4 (previous V1):** Version ID `2ba9b719-2dbd-49f8-9aa1-97062293dc44`.
- Total static bundle: **60 files, `1.91 MB`** (largest file: `dist/_astro/maplibre-gl.DAowx4NT.js` at `1,013.1 KB`, well below the 25 MiB per-file limit).
- Built with `PUBLIC_SITE_URL="https://ula-tamil-nadu-guide.sec24ci016.workers.dev"` and verified via `pnpm run verify:qr` (all 30 QR codes encode the live HTTPS origin; warning banner absent).

## Response Headers (`public/_headers`)
Cloudflare Workers with Static Assets automatically serves `dist/_headers`:
- **Security headers (`/*`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Cache rules:** `/_astro/*` (`public, max-age=31536000, immutable`), `/sw.js` (`no-cache, must-revalidate`), `/manifest.webmanifest` (`public, max-age=3600`), HTML routes (`/`, `/*.html`, `/itinerary/`, `/qr/`, `/saved/`, `/places/*`) set to `public, max-age=0, must-revalidate`.

## Post-Deploy Smoke-Test Steps
```bash
# Verify status codes & headers on /, /itinerary/, /qr/, /saved/, a place page, /404-check, /sw.js, and /_astro/*
curl -sS -o /dev/null -D - https://ula-tamil-nadu-guide.sec24ci016.workers.dev/
curl -sS -o /dev/null -D - https://ula-tamil-nadu-guide.sec24ci016.workers.dev/sw.js
curl -sS -o /dev/null -D - https://ula-tamil-nadu-guide.sec24ci016.workers.dev/404-check
```
In a real browser, also confirm:
1. `360px` mobile header (no horizontal overflow, `Itinerary · QR · Saved` + theme toggle, Tamil fonts).
2. `/itinerary/` OpenFreeMap `liberty` (light) / `dark` (dark) tiles, `cooperativeGestures`, Share URL, Print Preview.
3. `/places/...` **Save for offline** → DevTools Offline → both hard reload and `<ClientRouter />` soft navigation load from `ula-saved-v1`; `maplibre-gl` is **not** cached.
4. `/qr/` shows no warning banner, **Saved only** filter works, and Print Preview renders a 2-column A4 grid.

## QR Printing Requirement (`PUBLIC_SITE_URL`)
Set `PUBLIC_SITE_URL` to your deployed HTTPS origin before running `pnpm build` for printable QR sheets:
```bash
PUBLIC_SITE_URL="https://ula.example.com" pnpm build
pnpm run verify:qr
```
When unset, `/qr` falls back to `http://localhost:4321` and renders a prominent warning banner.

## Cloudflare Static Asset Limits (Verified for Phase 4 Planning)
- **Max individual file size:** **25 MiB** (Free & Paid plans).
- **Max asset count:** 20,000 files (Free) / 100,000 files (Paid).
- Larger regional `.pmtiles` extracts (if added later for offline maps) should be hosted in **Cloudflare R2** rather than static assets.

## Configuration (`wrangler.jsonc`)
```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "ula-tamil-nadu-guide",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

## Planned Environment Variables & Secrets (Phases 3–4 / Later)
Keep all secrets server-side or build-side only. Never commit `.env` or `.dev.vars`.

| Variable | Where Used | Required in V1? | Notes |
| :--- | :--- | :--- | :--- |
| `GROQ_API_KEY` | Future Worker API ("Later") | No | Only for future "ask about a place" feature. Enable **Groq ZDR** in Groq Console → Data Controls. |

## Build & Deploy Commands (Phase 4)
```bash
pnpm install --frozen-lockfile
pnpm run validate:places
pnpm check
pnpm build
npx wrangler deploy   # Run only when approved in Phase 4
```

## Security & Privacy Checklist
- No database or account storage bindings required.
- Do not log request bodies or personal trip inputs in any future Worker route.
- Serve static assets with appropriate CSP and caching headers (configured in Phase 4).
- Confirm offline Service Worker (Phase 3) only caches saved pages/text/audio and **never** scrapes `tile.openstreetmap.org`.
