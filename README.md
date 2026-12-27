# Ula — Tamil Nadu Heritage Trip Planner & Voice Guide

Plan a short Tamil Nadu trip and listen to a guide at each place. **No accounts, no database, zero API keys.**

> Historical reference: [`ULA_PLAN_v2.md`](./ULA_PLAN_v2.md) (kept untouched)  
> Current status: **V1.2 — Live on Cloudflare Workers with Static Assets**  
> Live URL: **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (`dbf4af61-b8bd-4567-a61b-3f81227f0490`)

## Stack
- **Framework:** Astro 5 (static output) + pure Preact + TypeScript
- **Mapping:** MapLibre GL JS (`^6.23.1`, lazy-loaded only on `/itinerary`, explicit v6 ES module worker URL) + **OpenFreeMap** (`liberty` light / `dark` dark styles; no API key required)
- **Voice Narration:** Zero-key browser-native `window.speechSynthesis` reader (`AudioGuide.tsx`) with English/Tamil voice fallback, play/pause/resume/stop, and speed control
- **QR Codes:** Build-time inline SVG QR codes via `qrcode` (`^1.5.4`) on `/qr` (zero client QR JS bloat)
- **Offline / PWA:** `public/manifest.webmanifest` + vanilla `public/sw.js` (handles full navigations and `<ClientRouter />` soft HTML fetches) + client-only `localStorage` & Cache API (`src/lib/offline.ts`)
- **UI Controls:** Custom accessible pure-Preact `ThemedSelect.tsx` (`role="listbox"`, keyboard nav) styled with Festival car light & dark tokens
- **Fonts:** `Fraunces` (headings), `Noto Sans Tamil` + `Noto Sans` (bilingual body)
- **Hosting:** Cloudflare Workers with Static Assets (`wrangler.jsonc`)

## Commands (`pnpm` only)
```bash
pnpm install             # Install dependencies
pnpm dev                 # Start local Astro dev server
pnpm run validate:places # Validate all content/places/{city}/*.json and content/food/{city}.json files
pnpm run test:planner    # Run deterministic planner & feasibility unit tests
pnpm check               # Run astro check (TypeScript & Astro diagnostics)
pnpm build               # Validate JSON data + build static site to dist/
pnpm run verify:qr       # Verify all 30 QR SVG targets in dist/qr/index.html
pnpm preview             # Preview built site locally
```

## Environment Variables
- `PUBLIC_SITE_URL` — Set to your live HTTPS origin before building `/qr` sheets for real-world printing (e.g., `https://ula-tamil-nadu-guide.sec24ci016.workers.dev`). When unset, `/qr` falls back to `http://localhost:4321` and displays a warning banner.
- **No other API keys or secrets are required in V1.2.**
