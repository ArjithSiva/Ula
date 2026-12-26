# AGENTS.md — Ula (P8 YatraMind)

Source of truth: [`ULA_PLAN_v2.md`](./ULA_PLAN_v2.md) (keep untouched).

## Stack & Package Manager
- **Framework:** Astro 5 (static output) + **pure Preact** + TypeScript (strict)
- **Package manager:** `pnpm` exclusively (never mix npm/yarn lockfiles)
- **Animations:** Astro `<ClientRouter />` (View Transitions), lightweight CSS transitions, and `@formkit/auto-animate/preact` for dynamic lists/filters/errors. **Never** add Lenis to mobile/PWA views. Respect `prefers-reduced-motion`.
- **UI Strategy:** Pure Preact + semantic native HTML (`<dialog>`, CSS bottom sheets) + lightweight inline SVGs. **Do not** add `preact/compat`, `@astrojs/react`, `components.json`, or React-only shadcn registries unless explicitly approved.
- **Hosting:** Cloudflare Workers with Static Assets (`wrangler.jsonc`). Updated from the original Pages mention in `ULA_PLAN_v2.md`.

## Design & Accessibility Rules
- **Theme:** **Festival car** — Vermilion `#B8321F`, Turmeric `#F4B400`, Purple `#4E1F5C`, White `#FFFFFF` (with WCAG AA contrast-adjusted dark mode tokens in `src/styles/tokens.css`).
- **Fonts:** `Fraunces` (headings), `Noto Sans Tamil` (Tamil body/UI), paired with `Noto Sans` (Latin/English body/UI).
- **Layout:** Light and dark modes, responsive from **360px mobile to desktop**, stacked-tier route treatment, plus `@media print` stylesheets for itinerary/QR printing.
- **Viewport:** Pinch-zoom **must stay on** (`width=device-width, initial-scale=1`). Never use `user-scalable=no` or `maximum-scale=1`.

## Data Integrity, Privacy & Security
- **No accounts, no database.** Personal input is not stored on any server or logged.
- **No invented real-world data:** Every entry in `content/places/{city}/*.json` must come from a verified source URL with `checked_date`. Any unverifiable timing, fee, or detail must be explicitly set to `"verify locally"` and flagged in `headsup.md`.
- **Keys & AI:** API keys stay server/build-side only. "Ask about a place" (Groq with Zero Data Retention) is **Later** scope—do not add live Groq routes in V1. Any future online AI UI must disclose that input is sent to an AI service with Groq ZDR enabled.
- **Input validation:** Validate JSON schemas and user inputs strictly (Zod / typed guards).
- **Maps:** Never bulk-download or scrape `tile.openstreetmap.org`. Documented offline strategy in `headsup.md`.
- **Audio:** Bhashini build script (Phase 3) must compress WAV to MP3/Opus and never break a site build if credentials are missing.

## Living Docs
Update `README.md`, `headsup.md`, and `deployment.md` with **every** meaningful change. Build one phase at a time and show test results before moving on.
