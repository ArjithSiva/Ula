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
- **Bhashini TTS Audio (Phase 3):** The build script must convert Bhashini's base64 WAV output to **MP3 or Opus** to keep static bundles and offline phone storage small. Missing Bhashini credentials must skip generation cleanly and **never** break `pnpm build`.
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
