# Ula (P8 YatraMind): plan v2

## Goal
Plan a short Tamil Nadu trip and hear a guide at each place. No accounts, no database.

## Features
**Version 1:** city, days, interests, budget; day-wise itinerary; map; place pages with history, timings and source; Tamil/English audio; saved places work offline; printable QR sheet where each code opens a place page; share and print.
**Later:** weather-aware order, ask about a place, more cities.

## Stack and hosting
Astro with Preact, TypeScript, MapLibre with OpenStreetMap data, Cloudflare Pages and Worker, Groq. A build script creates audio with Bhashini.

## Data
`content/places/*.json`: names, location, category, visit time, hours, history, source, checked date, audio. Start with 15 places each in Madurai and Thanjavur.

## Rules
Code builds the route. No invented places or timings. Check the map provider's terms before offline tiles.

## Design: Festival car
Vermilion #B8321F, turmeric #F4B400, purple #4E1F5C, white. Fraunces headings, Noto Sans Tamil text. The route shows as stacked tiers.

## Phases
0 design preview; 1 content and place pages; 2 itinerary and map; 3 audio, QR, offline; 4 deploy.

## Shared rules
- Personal input is not stored or logged. Online AI apps say it is sent to an AI service, with Groq Zero Data Retention on.
- Keys stay server-side. Validate inputs. Pinch-zoom stays on. Light and dark, 360 px and desktop.

## Antigravity prompt
> Read this file; it is the source of truth. Do Phase 0 only: findings, file structure, task list, questions, and a preview of the named design plus two alternatives. Then stop. Build one phase at a time after I say continue, showing what you tested. Check current official docs for every library and host. Do not invent real-world data. Ask before changing design, stack or rules. Update README.md, headsup.md and deployment.md with every change.
