# Ula — Tamil Nadu Trip Wrapper & Heritage Planner

Browse all **38 official Tamil Nadu districts** in one fast, offline-friendly wrapper—now with **111 official heritage stop guides across 14 districts** (plus **9 Planner-Ready districts** with ≥ 3 verified coordinates). **No accounts, no database, zero API keys.**

> Historical reference: [`ULA_PLAN_v2.md`](./ULA_PLAN_v2.md) (kept untouched)  
> Current status: **V1.3 — Live on Cloudflare Workers with Static Assets**  
> Live URL: **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (`98020556-97f6-464a-93ee-be2a19128d0e`)

## Stack
- **Framework:** Astro 5 (static output) + pure Preact + TypeScript
- **Districts Layer (V1.3 + Waves 1–2):** 38 Zod-validated `content/districts/*.json` entries (`37` verified `/tourist-places/` subpaths + `1` root `sivaganga.nic.in`), regional homepage, and `/districts/{slug}/` pages. **111 verified official stops across 14 districts** (`madurai`, `thanjavur`, `chennai`, `chengalpattu`, `kancheepuram`, `tiruchirappalli`, `kanniyakumari`, `ramanathapuram`, `nilgiris`, `coimbatore`, `dindigul`, `theni`, `salem`, `namakkal`).
- **Mapping:** MapLibre GL JS (`^6.23.1`, lazy-loaded only on `/itinerary`, explicit v6 ES module worker URL) + **OpenFreeMap** (`liberty` light / `dark` dark styles; no API key required)
- **Planner (V1.3):** Morning / Midday Indoor / Evening temple-break grouping, Starting-Point Override (Railway/Bus/Airport/Center, no GPS), feasibility & coverability badges, festival notes, Know Before You Go checklist, and optional on-demand zero-key **Open-Meteo** weather hint
- **Voice Narration:** Zero-key browser-native `window.speechSynthesis` Listen Guide (`AudioGuide.tsx`) with Play/Pause/Resume/Stop, speed control (`ThemedSelect`), synced EN/TA visible transcript, Android pause/resume fallback, official source link, and clear Tamil-voice setup instructions when missing
- **QR Codes:** Build-time inline SVG QR codes via `qrcode` (`^1.5.4`) — `/qr/` is a district directory linking to per-district printable A4 sheets at `/qr/{district}/`, embedded directly on every `/places/{city}/{slug}/` stop page, and as single-stop printable cards at `/qr/{city}/{slug}/`
- **Offline / PWA:** `public/manifest.webmanifest` (192×192, 512×512 & maskable PNG icons rendered from the existing `உ` logo), `InstallAppButton.tsx` (in `/saved/` and compact footer prompt keeping the 360px header clean), and `public/sw.js` (`ula-shell-v2` shell + `ula-runtime-v1` capped auto-cache for opened stops/districts/itinerary + `ula-saved-v1` for pinned stops & saved itineraries; never caches `maplibre-gl` or external map tiles)
- **Saved Itineraries:** **Save plan offline** action on `/itinerary/` stores day plans (`ula-saved-itineraries-v1`) and caches their stop pages inside `ula-saved-v1` for offline viewing on `/saved/`
- **UI Controls:** Pure-Preact `ThemedSelect.tsx` & `SearchableSelect.tsx` (`combobox` + `role="listbox"`) styled with Festival car tokens
- **Fonts:** `Fraunces` (headings), `Noto Sans Tamil` + `Noto Sans` (bilingual body)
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
