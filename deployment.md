# Deployment Guide (`deployment.md`)

Target host: **Cloudflare Workers with Static Assets** (`wrangler.jsonc`).

> Note: `ULA_PLAN_v2.md` originally referenced "Cloudflare Pages and Worker". Cloudflare now recommends **Workers with Static Assets** as the unified default for new Astro sites (serving static `dist/` assets alongside optional Worker API routes).

## Current Status
- **Phase 2:** Local static build only (`output: 'static'`). Includes `/itinerary` with lazy-loaded MapLibre GL JS + OpenFreeMap online tiles. Offline map caching decision (regional PMTiles vs. OpenFreeMap user-triggered limits) is deferred to **Phase 3**, and deployment is scheduled for **Phase 4**.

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
| `BHASHINI_API_KEY` | Phase 3 build script only | No | Missing key skips audio synthesis; site build still succeeds. Output compressed WAV → MP3/Opus. |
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
