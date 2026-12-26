# Ula — Tamil Nadu Heritage Trip Planner & Audio Guide

Plan a short Tamil Nadu trip and hear a guide at each place. **No accounts, no database.**

> Source of truth: [`ULA_PLAN_v2.md`](./ULA_PLAN_v2.md)  
> Current status: **V1.1 — Live on Cloudflare Workers with Static Assets**  
> Live URL: **https://ula-tamil-nadu-guide.sec24ci016.workers.dev** (`e115af07-a1df-41e1-b156-d69d55c87728`)

## Stack
- **Framework:** Astro 5 (static output) + pure Preact + TypeScript
- **Mapping (Phase 2):** MapLibre GL JS (`^6.23.1`, lazy-loaded only on `/itinerary`) + **OpenFreeMap** (`liberty` light / `dark` dark styles; no API key required)
- **QR Codes (Phase 3):** Build-time inline SVG QR codes via `qrcode` (`^1.5.4`) on `/qr` (zero client QR JS bloat)
- **Audio (Phase 3):** Idempotent Bhashini Dhruva TTS build script (`scripts/build-audio.mjs`) compressing WAV → Opus/MP3 via `ffmpeg`, tracked in `src/data/audio-manifest.json`
- **Offline / PWA (Phase 3):** `public/manifest.webmanifest` + vanilla `public/sw.js` + client-only `localStorage` & Cache API (`src/lib/offline.ts`)
- **Fonts:** `Fraunces` (headings), `Noto Sans Tamil` + `Noto Sans` (bilingual body)
- **Hosting (Phase 4):** Cloudflare Workers with Static Assets (`wrangler.jsonc`)

## Commands (`pnpm` only)
```bash
pnpm install             # Install dependencies
pnpm dev                 # Start local Astro dev server
pnpm run validate:places # Validate all content/places/{city}/*.json files
pnpm run test:planner    # Run deterministic planner unit tests + sample itineraries
pnpm run audio:build     # Synthesize ta/en audio via Bhashini + ffmpeg (skips cleanly if missing)
pnpm check               # Run astro check (TypeScript & Astro diagnostics)
pnpm build               # Validate places JSON + build static site to dist/
pnpm run verify:qr       # Verify all 30 QR SVG targets in dist/qr/index.html
pnpm preview             # Preview built site locally
```

## Environment Variables
- `PUBLIC_SITE_URL` — Set to your live HTTPS origin before building `/qr` sheets for real-world printing (e.g., `https://ula.example.com`). When unset, `/qr` falls back to `http://localhost:4321` and displays a warning banner.
- `BHASHINI_API_KEY` *(optional, build-side only)* — Enables Bhashini TTS synthesis in `pnpm run audio:build` (requires `ffmpeg` on `PATH` for WAV → Opus/MP3 compression).
