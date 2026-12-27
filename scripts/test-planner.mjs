import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  buildItinerary,
  CITY_CONFIG,
  decodePlanFromQuery,
  encodePlanToQuery,
  getPlaceZone,
  haversineKm,
} from '../src/lib/planner.ts';

function loadCity(city) {
  const dir = join(process.cwd(), 'content', 'places', city);
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf-8')));
}

const madurai = loadCity('madurai');
const thanjavur = loadCity('thanjavur');

// 1. Invalid query params safely fall back to validated defaults
const bad = decodePlanFromQuery('?city=chennai&days=99&budget=luxury&interests=unknown,temple&daytrips=0');
assert.equal(bad.input.city, 'madurai', 'invalid city should fall back to madurai');
assert.equal(bad.input.days, 1, 'invalid days should fall back to 1');
assert.equal(bad.input.budget, 'moderate', 'invalid budget should fall back to moderate');
assert.deepEqual(bad.input.interests, ['temple'], 'should keep valid interests and drop invalid ones');
assert.equal(bad.input.includeDayTrips, false);
console.log('PASS: invalid query param validation & fallback');

// 2. Round-trip encode/decode URL share state
const query = encodePlanToQuery(
  {
    city: 'thanjavur',
    days: 2,
    interests: ['temple', 'palace'],
    budget: 'budget',
    includeDayTrips: true,
  },
  [['brihadeeswarar-temple', 'thanjavur-maratha-palace'], ['airavatesvara-temple-darasuram']],
);
const decoded = decodePlanFromQuery(query);
assert.equal(decoded.input.city, 'thanjavur');
assert.equal(decoded.input.days, 2);
assert.equal(decoded.input.budget, 'budget');
assert.equal(decoded.input.includeDayTrips, true);
assert.deepEqual(decoded.input.interests, ['temple', 'palace']);
assert.equal(decoded.customOrder?.length, 2);
console.log('PASS: share URL encode/decode round-trip');

// 3. Empty interests -> uses all city places (no crash, sensible itinerary)
const m1 = buildItinerary(madurai, { city: 'madurai', days: 1, interests: [], budget: 'moderate', includeDayTrips: false });
assert.ok(m1.days.length === 1 && m1.days[0].stops.length >= 3, '1-day Madurai should have stops');
assert.equal(m1.days[0].stops[0].place.slug, CITY_CONFIG.madurai.anchorSlug, 'Madurai Day 1 starts at Meenakshi anchor');
assert.ok(
  m1.days[0].stops.every((s) => s.zone === 'core'),
  '1-day Madurai city plan must not bounce to outskirts',
);
console.log('PASS: Madurai 1-day stays strictly in core city');

// 4. Non-matching interest filter gracefully falls back with note
const noMatch = buildItinerary(madurai, { city: 'madurai', days: 1, interests: ['fort'], budget: 'moderate', includeDayTrips: false });
assert.ok(noMatch.totalStops > 0, 'should fall back when no places match selected filter');
assert.ok(noMatch.notes.some((n) => n.includes('No places matched')), 'should explain fallback in notes');
console.log('PASS: zero-match interest filter fallback + note');

// 5. Budget handling never invents prices
assert.ok(!m1.budgetSummary.includes('₹') && !m1.budgetSummary.includes('INR'), 'must never invent rupee prices');
assert.ok(m1.budgetSummary.includes('verify locally'), 'must flag verify locally fees honestly');
console.log('PASS: budget summary never invents prices');

// 6. 2-day trips with outskirts cluster separation
const m2 = buildItinerary(madurai, { city: 'madurai', days: 2, interests: [], budget: 'moderate', includeDayTrips: true });
assert.equal(m2.days.length, 2, 'Madurai 2-day should have 2 days');
assert.ok(m2.days[0].stops.every((s) => s.zone === 'core'), 'Madurai Day 1 core');
assert.ok(m2.days[1].stops.every((s) => s.zone === 'outskirts'), 'Madurai Day 2 outskirts day trip');
console.log('PASS: Madurai 2-day separates core and outskirts day trip');

const t1 = buildItinerary(thanjavur, { city: 'thanjavur', days: 1, interests: [], budget: 'budget', includeDayTrips: false });
assert.equal(t1.days[0].stops[0].place.slug, CITY_CONFIG.thanjavur.anchorSlug, 'Thanjavur Day 1 starts at Brihadeeswarar');
assert.ok(t1.days[0].stops.every((s) => s.zone === 'core'), '1-day Thanjavur stays strictly in core');
console.log('PASS: Thanjavur 1-day stays strictly in core city');

const t2 = buildItinerary(thanjavur, { city: 'thanjavur', days: 2, interests: [], budget: 'moderate', includeDayTrips: true });
assert.equal(t2.days.length, 2, 'Thanjavur 2-day should have 2 days');
assert.ok(t2.days[0].stops.every((s) => s.zone === 'core'), 'Thanjavur Day 1 core');
assert.ok(t2.days[1].stops.every((s) => s.zone === 'outskirts'), 'Thanjavur Day 2 outskirts day trip');
// Ensure Day 2 Thanjavur does NOT mix south-coast Manora Fort with north/east Kumbakonam cluster
const t2Day2Slugs = t2.days[1].stops.map((s) => s.place.slug);
assert.ok(!t2Day2Slugs.includes('manora-fort'), 'Thanjavur Day 2 must not mix south-coast Manora Fort with Kumbakonam cluster');
console.log('PASS: Thanjavur 2-day clusters Kumbakonam/Darasuram without mixing south-coast Manora Fort');

// 6b. Feasibility metrics, coverability badge & Google Maps multi-stop URL
assert.ok(m1.days[0].estTravelMinutes > 0, 'Madurai 1-day must estimate travel minutes between stops');
assert.ok(m1.days[0].approxRoadKm >= m1.days[0].approxSpanKm, 'Estimated road km must be >= straight-line km');
assert.equal(m1.days[0].totalTripMinutes, m1.days[0].totalVisitMinutes + m1.days[0].estTravelMinutes, 'totalTripMinutes sums visit + travel');
assert.ok(['comfortable', 'tight', 'overpacked'].includes(m1.days[0].coverability), 'Valid coverability badge');
assert.ok(m1.days[0].googleMapsDirectionsUrl.startsWith('https://www.google.com/maps/dir/?'), 'Multi-stop Google Maps directions URL');
assert.ok(m1.days[0].crowdAdvisory && m1.days[0].crowdAdvisory.includes('high-crowd'), 'Crowd advisory present when high-crowd anchor is included');
assert.ok(t2.days[1].coverability === 'tight' || t2.days[1].coverability === 'overpacked', 'Thanjavur Day 2 outskirts day trip flagged tight/overpacked');
console.log('PASS: Feasibility estimates, coverability badges, crowd advisory & Google Maps URL');

// 6c. V1.3 Starting-Point Override & Morning/Midday/Evening time-slot grouping
const mRail = buildItinerary(madurai, { city: 'madurai', days: 1, interests: [], budget: 'moderate', includeDayTrips: false, startHub: 'railway' });
const mRailQs = encodePlanToQuery(mRail.input);
assert.ok(mRailQs.includes('start=railway'), 'startHub encodes into shareable URL query');
const mRailDec = decodePlanFromQuery(mRailQs);
assert.equal(mRailDec.input.startHub, 'railway', 'startHub decodes cleanly');
assert.ok(mRail.notes.some((n) => n.includes('Madurai Railway Junction')), 'Starting-point note included');
const validSlots = new Set(['morning', 'midday-indoor', 'evening']);
assert.ok(m1.days[0].stops.every((s) => validSlots.has(s.timeSlot)), 'Every stop has valid Morning/Midday/Evening slot');
const tBus = buildItinerary(thanjavur, { city: 'thanjavur', days: 1, interests: [], budget: 'moderate', includeDayTrips: false, startHub: 'bus' });
assert.ok(tBus.notes.some((n) => n.includes('Thanjavur New Bus Stand')), 'Thanjavur bus stand starting-point note included');
console.log('PASS: Starting-Point Override & Morning/Midday/Evening time-slot grouping');

// 7. Sanity-check distances from anchor for all 30 places
console.log('\n=== COORDINATE SANITY CHECK (distance from city anchor) ===');
for (const [label, places] of [['madurai', madurai], ['thanjavur', thanjavur]]) {
  const cfg = CITY_CONFIG[label];
  for (const p of places) {
    const km = haversineKm({ lat: cfg.anchorLat, lng: cfg.anchorLng }, p.coordinates);
    console.log(`  ${label}/${p.slug}: ${km.toFixed(1)} km [${getPlaceZone(p)}] (${p.coordinates.lat}, ${p.coordinates.lng})`);
  }
}

// 8. Print sample itineraries for review
function printSample(title, plan) {
  console.log(`\n=== SAMPLE: ${title} ===`);
  console.log(`Budget: ${plan.budgetSummary}`);
  for (const d of plan.days) {
    console.log(`  ${d.title} (${d.totalVisitMinutes} min visit, ~${d.approxSpanKm.toFixed(1)} km span)`);
    d.stops.forEach((s, i) => {
      const flags = [s.needsVerifyHours ? 'hours?' : '', s.needsVerifyFee ? 'fee?' : ''].filter(Boolean).join(',');
      console.log(`    ${i + 1}. [${s.timeSlot}] ${s.place.name_en} [${s.zone}] (${s.place.visit_duration_minutes} min) — ${s.approxTravelNote}${flags ? ` [${flags}]` : ''}`);
    });
  }
  for (const n of plan.notes) console.log(`  Note: ${n}`);
}

printSample('Madurai 1-Day (Core)', m1);
printSample('Madurai 2-Day (Core + Day Trip)', m2);
printSample('Thanjavur 1-Day (Core, Budget)', t1);
printSample('Thanjavur 2-Day (Core + Day Trip)', t2);

console.log('\nALL PLANNER UNIT TESTS PASSED.');
