import { z } from 'zod';
import {
  PlaceCategorySchema,
  type CityId,
  type PlaceCategory,
  type PlannerPlace,
} from './schema.ts';

export const BudgetSchema = z.enum(['budget', 'moderate', 'flexible']);
export type BudgetTier = z.infer<typeof BudgetSchema>;

export const TripInputSchema = z.object({
  city: z.string().regex(/^[a-z0-9-]+$/).default('madurai'),
  days: z.coerce.number().int().min(1).max(3).default(1),
  interests: z.array(PlaceCategorySchema).default([]),
  budget: BudgetSchema.default('moderate'),
  includeDayTrips: z.boolean().default(false),
  startHub: z.string().regex(/^[a-z0-9-]+$/).default('center'),
});

export type TripInput = z.infer<typeof TripInputSchema>;

export interface StartHubPoint {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

/** Verified starting-point coordinates (mirroring content/arrival/{city}.json) for pure Node/browser determinism. */
export const START_HUBS: Record<CityId, StartHubPoint[]> = {
  madurai: [
    { id: 'center', label: 'City Center (Meenakshi Temple)', lat: 9.9195, lng: 78.119 },
    { id: 'railway', label: 'Madurai Railway Junction (MDU)', lat: 9.92, lng: 78.1103 },
    { id: 'bus', label: 'Mattuthavani Bus Stand (MGR)', lat: 9.9439, lng: 78.1561 },
    { id: 'airport', label: 'Madurai Airport (IXM)', lat: 9.8336, lng: 78.0894 },
  ],
  thanjavur: [
    { id: 'center', label: 'City Center (Brihadeeswarar Temple)', lat: 10.7828, lng: 79.1318 },
    { id: 'railway', label: 'Thanjavur Railway Junction (TJ)', lat: 10.7781, lng: 79.1381 },
    { id: 'bus', label: 'Thanjavur New Bus Stand', lat: 10.7501, lng: 79.1124 },
  ],
};

export type TimeSlot = 'morning' | 'midday-indoor' | 'evening';

export const TIME_SLOT_LABELS: Record<TimeSlot, string> = {
  morning: 'Morning (before midday break)',
  'midday-indoor': 'Midday Indoor (cool/shaded)',
  evening: 'Evening (post-break reopen)',
};

export type PlaceZone = 'core' | 'outskirts';

export interface CityConfig {
  anchorSlug: string;
  anchorLat: number;
  anchorLng: number;
  /** Places explicitly grouped as outskirts / day-trip sites so 1-day city plans never bounce across districts. */
  outskirtsSlugs: readonly string[];
  /** Direction sub-clusters used to keep day trips geographically coherent. */
  clusterGroups: Record<string, string>;
}

export const CITY_CONFIG: Record<CityId, CityConfig> = {
  madurai: {
    anchorSlug: 'meenakshi-amman-temple',
    anchorLat: 9.9195,
    anchorLng: 78.119,
    outskirtsSlugs: [
      'alagar-kovil',
      'pazhamudircholai-murugan-temple',
      'keezhadi-archaeological-site',
      'samanar-hills',
      'yanaimalai-narasimha-temple',
    ],
    clusterGroups: {
      'alagar-kovil': 'alagar-hills',
      'pazhamudircholai-murugan-temple': 'alagar-hills',
      'yanaimalai-narasimha-temple': 'east-hills',
      'keezhadi-archaeological-site': 'keezhadi-se',
      'samanar-hills': 'west-hills',
    },
  },
  thanjavur: {
    anchorSlug: 'brihadeeswarar-temple',
    anchorLat: 10.7828,
    anchorLng: 79.1318,
    outskirtsSlugs: [
      'airavatesvara-temple-darasuram',
      'gangaikonda-cholapuram',
      'swamimalai-murugan-temple',
      'alangudi-aapatsahayeereswarar-temple',
      'thiruvaiyaru-panchanadeeswarar-temple',
      'manora-fort',
      'mahamaham-tank-kumbakonam',
    ],
    clusterGroups: {
      'airavatesvara-temple-darasuram': 'kumbakonam-ne',
      'swamimalai-murugan-temple': 'kumbakonam-ne',
      'mahamaham-tank-kumbakonam': 'kumbakonam-ne',
      'gangaikonda-cholapuram': 'kumbakonam-ne',
      'alangudi-aapatsahayeereswarar-temple': 'east-delta',
      'thiruvaiyaru-panchanadeeswarar-temple': 'north-river',
      'manora-fort': 'south-coast',
    },
  },
};

export interface PlannedStop {
  place: PlannerPlace;
  zone: PlaceZone;
  timeSlot: TimeSlot;
  timeSlotLabel: string;
  distanceFromPrevKm: number | null;
  approxTravelNote: string;
  needsVerifyHours: boolean;
  needsVerifyFee: boolean;
}

export type CoverabilityLevel = 'comfortable' | 'tight' | 'overpacked';

export interface PlannedDay {
  dayNumber: number;
  title: string;
  zoneSummary: 'core' | 'day-trip' | 'mixed';
  stops: PlannedStop[];
  totalVisitMinutes: number;
  approxSpanKm: number;
  approxRoadKm: number;
  estTravelMinutes: number;
  totalTripMinutes: number;
  coverability: CoverabilityLevel;
  coverabilityLabel: string;
  crowdAdvisory: string | null;
  googleMapsDirectionsUrl: string;
  verifyHoursCount: number;
  verifyFeeCount: number;
  freeCount: number;
}

export interface ItineraryPlan {
  input: TripInput;
  days: PlannedDay[];
  totalStops: number;
  excludedOutskirtsCount: number;
  budgetSummary: string;
  notes: string[];
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function getCityConfig(city: CityId, cityPlaces?: PlannerPlace[]): CityConfig {
  const configured = CITY_CONFIG[city];
  if (configured) return configured;
  const firstCoord = cityPlaces?.find((p) => p.coordinates !== null);
  return {
    anchorSlug: firstCoord?.slug ?? '',
    anchorLat: firstCoord?.coordinates?.lat ?? 10.78,
    anchorLng: firstCoord?.coordinates?.lng ?? 78.68,
    outskirtsSlugs: [],
    clusterGroups: {},
  };
}

export function getPlaceZone(place: PlannerPlace): PlaceZone {
  const cfg = CITY_CONFIG[place.city];
  if (!cfg) return 'core';
  return cfg.outskirtsSlugs.includes(place.slug) ? 'outskirts' : 'core';
}

function estimateTravelNote(km: number | null): string {
  if (km === null) return 'Start of day';
  if (km < 0.8) return `~${km.toFixed(1)} km straight-line (short walk)`;
  if (km < 3.5) return `~${km.toFixed(1)} km straight-line (short auto/ride)`;
  if (km < 12) return `~${km.toFixed(1)} km straight-line (local cab/bus)`;
  return `~${km.toFixed(1)} km straight-line (day-trip drive — allow extra time)`;
}

function orderNearestNeighbor(
  places: PlannerPlace[],
  startPoint: { lat: number; lng: number },
): PlannerPlace[] {
  if (places.length <= 1) return [...places];
  const remaining = [...places];
  const ordered: PlannerPlace[] = [];
  let cursor = startPoint;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const coords = remaining[i].coordinates;
      const d = coords ? haversineKm(cursor, coords) : Infinity;
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
    if (picked.coordinates) {
      cursor = picked.coordinates;
    }
  }
  return ordered;
}

function isFeeFree(fee: string): boolean {
  const lower = fee.toLowerCase();
  return lower === 'free' || (lower.startsWith('free') && !lower.includes('verify locally'));
}

function needsVerify(text: string): boolean {
  return text.toLowerCase().includes('verify locally');
}

function estimateHopTravelMinutes(km: number): number {
  const roadKm = km * 1.35;
  if (km < 0.8) return Math.max(8, Math.round(roadKm * 12) + 5); // walk + buffer
  if (km < 4) return Math.max(12, Math.round((roadKm / 18) * 60) + 8); // city auto + buffer
  if (km < 15) return Math.round((roadKm / 26) * 60) + 10; // local cab/bus + buffer
  return Math.round((roadKm / 38) * 60) + 15; // highway/day-trip drive + buffer
}

export function buildGoogleMapsDayUrl(stops: PlannedStop[]): string {
  if (stops.length === 0) return 'https://www.google.com/maps';
  const withCoords = stops.filter(
    (s): s is PlannedStop & { place: PlannerPlace & { coordinates: { lat: number; lng: number } } } =>
      s.place.coordinates !== null,
  );
  if (withCoords.length === 0) {
    const query = `${stops[0].place.name_en}, Tamil Nadu`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  const fmt = (coords: { lat: number; lng: number }) => `${coords.lat},${coords.lng}`;
  if (withCoords.length === 1) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fmt(withCoords[0].place.coordinates))}`;
  }
  const origin = fmt(withCoords[0].place.coordinates);
  const destination = fmt(withCoords[withCoords.length - 1].place.coordinates);
  const middle = withCoords.slice(1, -1).map((s) => fmt(s.place.coordinates));
  const params = new URLSearchParams({
    api: '1',
    origin,
    destination,
    travelmode: 'driving',
  });
  if (middle.length > 0) {
    params.set('waypoints', middle.join('|'));
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

function assignTimeSlot(place: PlannerPlace, index: number, total: number): TimeSlot {
  if (
    place.category === 'museum' ||
    place.category === 'palace' ||
    place.category === 'library' ||
    place.category === 'heritage-hall'
  ) {
    return 'midday-indoor';
  }
  if (index === 0) return 'morning';
  if (index >= total - 1 && total >= 3) return 'evening';
  return index % 2 === 1 ? 'morning' : 'evening';
}

function resolveStartPoint(city: CityId, startHubId?: string, cityPlaces?: PlannerPlace[]): StartHubPoint {
  const hubs = START_HUBS[city];
  if (hubs && hubs.length > 0) {
    return hubs.find((h) => h.id === startHubId) ?? hubs[0];
  }
  const cfg = getCityConfig(city, cityPlaces);
  return {
    id: 'center',
    label: 'City Center',
    lat: cfg.anchorLat,
    lng: cfg.anchorLng,
  };
}

const SLOT_ORDER: Record<TimeSlot, number> = {
  morning: 0,
  'midday-indoor': 1,
  evening: 2,
};

function buildDayFromStops(dayNumber: number, rawPlaces: PlannerPlace[]): PlannedDay {
  const slotted = rawPlaces.map((place, idx) => ({
    place,
    timeSlot: assignTimeSlot(place, idx, rawPlaces.length),
    origIdx: idx,
  }));
  // Stably sort so each day flows logically morning -> midday-indoor -> evening
  slotted.sort((a, b) => SLOT_ORDER[a.timeSlot] - SLOT_ORDER[b.timeSlot] || a.origIdx - b.origIdx);

  let prevCoords: { lat: number; lng: number } | null = null;
  let totalVisitMinutes = 0;
  let approxSpanKm = 0;
  let estTravelMinutes = 0;
  let verifyHoursCount = 0;
  let verifyFeeCount = 0;
  let freeCount = 0;
  let highCrowdCount = 0;
  let hasCore = false;
  let hasOutskirts = false;

  const stops: PlannedStop[] = slotted.map(({ place, timeSlot }) => {
    const zone = getPlaceZone(place);
    if (zone === 'core') hasCore = true;
    else hasOutskirts = true;

    const dist =
      prevCoords && place.coordinates ? haversineKm(prevCoords, place.coordinates) : null;
    if (dist !== null) {
      approxSpanKm += dist;
      estTravelMinutes += estimateHopTravelMinutes(dist);
    }
    totalVisitMinutes += place.visit_duration_minutes;

    const vHours = needsVerify(place.hours);
    const vFee = needsVerify(place.entry_fee);
    if (vHours) verifyHoursCount++;
    if (vFee) verifyFeeCount++;
    if (isFeeFree(place.entry_fee)) freeCount++;
    if (place.typical_crowd?.level === 'High') highCrowdCount++;

    if (place.coordinates) {
      prevCoords = place.coordinates;
    }
    return {
      place,
      zone,
      timeSlot,
      timeSlotLabel: TIME_SLOT_LABELS[timeSlot],
      distanceFromPrevKm: dist,
      approxTravelNote:
        place.coordinates === null ? 'Map pin: verify locally' : estimateTravelNote(dist),
      needsVerifyHours: vHours,
      needsVerifyFee: vFee,
    };
  });

  const approxRoadKm = approxSpanKm * 1.35;
  const totalTripMinutes = totalVisitMinutes + estTravelMinutes;

  let coverability: CoverabilityLevel;
  let coverabilityLabel: string;
  if (totalTripMinutes <= 360) {
    coverability = 'comfortable';
    coverabilityLabel = 'Comfortably coverable';
  } else if (totalTripMinutes <= 495) {
    coverability = 'tight';
    coverabilityLabel = 'Full day (tight)';
  } else {
    coverability = 'overpacked';
    coverabilityLabel = 'Overpacked — consider removing a stop or adding a day';
  }

  let crowdAdvisory: string | null = null;
  if (highCrowdCount >= 2) {
    crowdAdvisory = `${highCrowdCount} typically high-crowd stops share this day — start early (before 8:30 AM) and allow queue buffer.`;
  } else if (highCrowdCount === 1) {
    crowdAdvisory = 'Includes 1 typically high-crowd landmark — visit early morning or late afternoon if possible.';
  }

  const zoneSummary: PlannedDay['zoneSummary'] =
    hasCore && hasOutskirts ? 'mixed' : hasOutskirts ? 'day-trip' : 'core';

  const title =
    zoneSummary === 'day-trip'
      ? `Day ${dayNumber} · Outskirts Day Trip`
      : zoneSummary === 'mixed'
        ? `Day ${dayNumber} · City & Nearby Heritage`
        : `Day ${dayNumber} · Core City Route`;

  return {
    dayNumber,
    title,
    zoneSummary,
    stops,
    totalVisitMinutes,
    approxSpanKm,
    approxRoadKm,
    estTravelMinutes,
    totalTripMinutes,
    coverability,
    coverabilityLabel,
    crowdAdvisory,
    googleMapsDirectionsUrl: buildGoogleMapsDayUrl(stops),
    verifyHoursCount,
    verifyFeeCount,
    freeCount,
  };
}

/**
 * Deterministic route builder. No LLM, no invented prices/timings, no cross-district ping-pong.
 */
export function buildItinerary(cityPlaces: PlannerPlace[], rawInput: Partial<TripInput>): ItineraryPlan {
  const parsed = TripInputSchema.safeParse(rawInput);
  const input: TripInput = parsed.success ? parsed.data : TripInputSchema.parse({});
  const notes: string[] = [];

  // Filter strictly by city and verified coordinates (Option A: planner routes only verified pins)
  const inCityAll = cityPlaces.filter((p) => p.city === input.city);
  const inCity = inCityAll.filter((p) => p.coordinates !== null);
  const skippedNoCoords = inCityAll.length - inCity.length;
  if (skippedNoCoords > 0) {
    notes.push(
      `${skippedNoCoords} stop(s) without verified map coordinates were skipped from route ordering (still available in the District Guide).`,
    );
  }
  const cfg = getCityConfig(input.city, inCity);

  // Apply interest filter; if none selected or zero matches, gracefully fall back to all city places
  let filtered =
    input.interests.length > 0
      ? inCity.filter((p) => input.interests.includes(p.category))
      : inCity;

  if (input.interests.length > 0 && filtered.length === 0) {
    notes.push(
      'No places matched the selected interest filters in this city—showing all heritage stops instead.',
    );
    filtered = inCity;
  }

  // Budget preference: for "budget", gently prioritize confirmed free stops ahead of unverified-fee stops
  const budgetRank = (p: PlannerPlace): number => {
    if (input.budget !== 'budget') return 0;
    if (isFeeFree(p.entry_fee)) return 0;
    if (p.entry_fee.toLowerCase().includes('free')) return 1;
    return 2;
  };

  const corePlaces = filtered.filter((p) => getPlaceZone(p) === 'core');
  const outskirtsPlaces = filtered.filter((p) => getPlaceZone(p) === 'outskirts');

  // Sort core stops: when starting at "center", anchor first; otherwise nearest-neighbor from chosen transit hub!
  const startHub = resolveStartPoint(input.city, input.startHub, inCity);
  const anchorPoint = { lat: startHub.lat, lng: startHub.lng };
  const orderedCore = orderNearestNeighbor(
    [...corePlaces].sort((a, b) => {
      if (startHub.id === 'center') {
        if (a.slug === cfg.anchorSlug) return -1;
        if (b.slug === cfg.anchorSlug) return 1;
      }
      const br = budgetRank(a) - budgetRank(b);
      if (br !== 0) return br;
      return a.slug.localeCompare(b.slug);
    }),
    anchorPoint,
  );
  if (startHub.id !== 'center') {
    notes.push(`Ordered from starting point: ${startHub.label} (no GPS used).`);
  }

  // Decide whether outskirts/day-trip sites are eligible
  const allowOutskirts = input.includeDayTrips;
  const maxMinutesPerDay = input.days === 1 ? 390 : 360;
  const maxStopsPerDay = input.budget === 'budget' ? 5 : 4;

  const dayBuckets: PlannerPlace[][] = Array.from({ length: input.days }, () => []);

  // Fill Day 1 (and additional core days if needed) with core city places first
  let coreIdx = 0;
  for (let d = 0; d < input.days; d++) {
    // If day trips are enabled and days >= 2, reserve the last day for an outskirts cluster
    const reserveLastForDayTrip =
      allowOutskirts && input.days >= 2 && d === input.days - 1 && outskirtsPlaces.length > 0;
    if (reserveLastForDayTrip) continue;

    let minutes = 0;
    while (coreIdx < orderedCore.length && dayBuckets[d].length < maxStopsPerDay) {
      const candidate = orderedCore[coreIdx];
      if (dayBuckets[d].length > 0 && minutes + candidate.visit_duration_minutes > maxMinutesPerDay) {
        break;
      }
      dayBuckets[d].push(candidate);
      minutes += candidate.visit_duration_minutes;
      coreIdx++;
    }
  }

  let excludedOutskirtsCount = 0;

  if (allowOutskirts && outskirtsPlaces.length > 0) {
    // Group outskirts by direction sub-cluster and pick the largest coherent cluster
    // so a single day trip stays geographically aligned (no north+south district ping-pong).
    const clusters = new Map<string, PlannerPlace[]>();
    for (const p of outskirtsPlaces) {
      const key = cfg.clusterGroups[p.slug] ?? 'outskirts';
      const arr = clusters.get(key) ?? [];
      arr.push(p);
      clusters.set(key, arr);
    }
    const sortedClusters = [...clusters.entries()].sort(
      (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]),
    );
    const chosenCluster = orderNearestNeighbor(sortedClusters[0][1], anchorPoint);

    // Put the day-trip cluster on the last reserved day (or Day 1 only if core is empty / user opted into 1-day trip)
    const targetDayIndex =
      input.days >= 2 ? input.days - 1 : dayBuckets[0].length === 0 ? 0 : -1;

    if (targetDayIndex >= 0) {
      let minutes = 0;
      for (const p of chosenCluster) {
        if (dayBuckets[targetDayIndex].length >= 4) break;
        if (
          dayBuckets[targetDayIndex].length > 0 &&
          minutes + p.visit_duration_minutes > maxMinutesPerDay
        ) {
          break;
        }
        dayBuckets[targetDayIndex].push(p);
        minutes += p.visit_duration_minutes;
      }
      excludedOutskirtsCount = Math.max(0, outskirtsPlaces.length - dayBuckets[targetDayIndex].length);
      if (sortedClusters.length > 1) {
        notes.push(
          `Outskirts stops were grouped into the "${sortedClusters[0][0]}" cluster to avoid cross-district travel on the same day.`,
        );
      }
    } else {
      // 1-day trip with core stops + includeDayTrips checked: append note instead of bouncing far
      excludedOutskirtsCount = outskirtsPlaces.length;
      notes.push(
        'On a 1-day plan, core city places are prioritized so you stay in town. Increase to 2–3 days or filter specifically to an outskirts category for a dedicated day trip.',
      );
    }
  } else {
    excludedOutskirtsCount = outskirtsPlaces.length;
    if (outskirtsPlaces.length > 0) {
      notes.push(
        `${outskirtsPlaces.length} outskirts/day-trip site(s) kept separate from the core city route. Turn on "Include outskirts day trip" to add a clustered day trip.`,
      );
    }
  }

  // Build final PlannedDay objects (drop completely empty days only if city has zero stops)
  const days = dayBuckets
    .map((places, i) => buildDayFromStops(i + 1, places))
    .filter((d) => d.stops.length > 0);

  const totalStops = days.reduce((sum, d) => sum + d.stops.length, 0);
  const totalVerifyFees = days.reduce((sum, d) => sum + d.verifyFeeCount, 0);
  const totalFree = days.reduce((sum, d) => sum + d.freeCount, 0);

  let budgetSummary: string;
  if (totalVerifyFees === 0) {
    budgetSummary = `All ${totalFree} planned stop(s) list free general entry. Local transport & food are not estimated.`;
  } else {
    budgetSummary = `${totalFree} stop(s) list free general entry; ${totalVerifyFees} stop(s) have entry fees marked "verify locally" (no prices invented). Budget tier: ${input.budget}.`;
  }

  if (days.some((d) => d.verifyHoursCount > 0)) {
    notes.push(
      'One or more stops have hours marked "verify locally"—confirm temple/monument opening breaks before setting out.',
    );
  }

  return {
    input,
    days,
    totalStops,
    excludedOutskirtsCount,
    budgetSummary,
    notes,
  };
}

export function encodePlanToQuery(
  input: TripInput,
  customOrderByDay?: string[][],
): string {
  const params = new URLSearchParams();
  params.set('city', input.city);
  params.set('days', String(input.days));
  params.set('budget', input.budget);
  if (input.interests.length > 0) {
    params.set('interests', input.interests.join(','));
  }
  if (input.includeDayTrips) {
    params.set('daytrips', '1');
  }
  if (input.startHub && input.startHub !== 'center') {
    params.set('start', input.startHub);
  }
  if (customOrderByDay && customOrderByDay.length > 0) {
    const encoded = customOrderByDay.map((d) => d.join(',')).join('|');
    if (encoded) params.set('order', encoded);
  }
  return `?${params.toString()}`;
}

export function decodePlanFromQuery(
  search: string,
  eligibleCities?: readonly string[],
): {
  input: TripInput;
  customOrder: string[][] | null;
} {
  const params = new URLSearchParams(search);
  const rawInterests = params.get('interests');
  const interests: PlaceCategory[] = rawInterests
    ? rawInterests
        .split(',')
        .map((s) => s.trim())
        .filter((s): s is PlaceCategory => PlaceCategorySchema.safeParse(s).success)
    : [];

  const allowedCities = eligibleCities && eligibleCities.length > 0
    ? eligibleCities
    : Object.keys(CITY_CONFIG);
  const rawCity = params.get('city');
  const city = rawCity && allowedCities.includes(rawCity) ? rawCity : allowedCities[0] ?? 'madurai';
  const daysRes = TripInputSchema.shape.days.safeParse(params.get('days'));
  const budgetRes = BudgetSchema.safeParse(params.get('budget'));

  const rawStart = params.get('start');
  const hubs = START_HUBS[city] ?? [];
  const validStart = rawStart && hubs.some((h) => h.id === rawStart) ? rawStart : 'center';

  const input: TripInput = {
    city,
    days: daysRes.success ? daysRes.data : 1,
    interests,
    budget: budgetRes.success ? budgetRes.data : 'moderate',
    includeDayTrips: params.get('daytrips') === '1',
    startHub: validStart,
  };

  const rawOrder = params.get('order');
  let customOrder: string[][] | null = null;
  if (rawOrder) {
    customOrder = rawOrder
      .split('|')
      .map((dayStr) => dayStr.split(',').map((s) => s.trim()).filter(Boolean))
      .filter((arr) => arr.length > 0);
    if (customOrder.length === 0) customOrder = null;
  }

  return { input, customOrder };
}

export function applyCustomOrder(
  basePlan: ItineraryPlan,
  customOrder: string[][] | null,
  allCityPlaces: PlannerPlace[],
): PlannedDay[] {
  if (!customOrder || customOrder.length === 0) return basePlan.days;
  const bySlug = new Map(allCityPlaces.map((p) => [p.slug, p]));
  const days = customOrder
    .map((slugs, idx) => {
      const places = slugs
        .map((slug) => bySlug.get(slug))
        .filter((p): p is PlannerPlace => Boolean(p));
      return buildDayFromStops(idx + 1, places);
    })
    .filter((d) => d.stops.length > 0);

  return days.length > 0 ? days : basePlan.days;
}
