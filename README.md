# Ula — Tamil Nadu Heritage Trip Planner & Audio Guide

Plan a short Tamil Nadu trip and hear a guide at each place. **No accounts, no database.**

> Source of truth: [`ULA_PLAN_v2.md`](./ULA_PLAN_v2.md)  
> Current status: **Phase 1 — Foundation, Content & Place Pages**

## Stack
- **Framework:** Astro 5 (static output) + pure Preact + TypeScript
- **Styling:** Festival car CSS custom properties (`src/styles/tokens.css`), light & dark modes, 360px-to-desktop, `@media print`
- **Fonts:** `Fraunces` (headings), `Noto Sans Tamil` + `Noto Sans` (bilingual body)
- **Motion:** Astro `<ClientRouter />`, CSS transitions, `@formkit/auto-animate/preact`
- **Validation:** Zod (`scripts/validate-places.mjs` + `src/lib/schema.ts`)
- **Hosting (Phase 4):** Cloudflare Workers with Static Assets (`wrangler.jsonc`)

## Commands (`pnpm` only)
```bash
pnpm install             # Install dependencies
pnpm dev                 # Start local Astro dev server
pnpm run validate:places # Validate all content/places/{city}/*.json files
pnpm check               # Run astro check (TypeScript & Astro diagnostics)
pnpm build               # Validate places JSON + build static site to dist/
pnpm preview             # Preview built site locally
```

## Structure
- `content/places/madurai/*.json` — 15 Madurai heritage places
- `content/places/thanjavur/*.json` — 15 Thanjavur heritage places
- `src/styles/tokens.css` — Festival car light/dark design tokens + print rules
- `src/layouts/BaseLayout.astro` — Shared head, Google Fonts, `<ClientRouter />`, pinch-zoom viewport, theme toggle
- `src/lib/schema.ts` — Typed place schema
- `src/lib/places.ts` — Static loader for all city place JSONs
- `src/pages/index.astro` — Landing page & browsable city directory
- `src/pages/places/[city]/[slug].astro` — Static place detail pages with history, timings, source & checked date
- `scripts/validate-places.mjs` — Build-time JSON validator
- `scripts/build-audio-placeholder.mjs` — Phase 3 placeholder (never breaks build when Bhashini creds are absent)
