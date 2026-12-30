import { PlaceSchema, type CityId, type Place, type PlannerPlace } from './schema';

export const MIN_PLANNER_COORDS = 3;

const placeModules = import.meta.glob('../../content/places/*/*.json', {
  eager: true,
  import: 'default',
});

let cachedPlaces: Place[] | null = null;

export function loadAllPlaces(): Place[] {
  if (cachedPlaces) return cachedPlaces;
  const loaded = Object.entries(placeModules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, data]) => PlaceSchema.parse(data));
  cachedPlaces = loaded;
  return loaded;
}

export function loadCityPlaces(city: CityId): Place[] {
  return loadAllPlaces().filter((p) => p.city === city);
}

export function findPlace(city: CityId, slug: string): Place | undefined {
  return loadCityPlaces(city).find((p) => p.slug === slug);
}

export function getCitiesWithPlaces(): string[] {
  return Array.from(new Set(loadAllPlaces().map((p) => p.city))).sort();
}

export function hasVerifiedCoordinates(place: Pick<Place, 'coordinates'>): boolean {
  return place.coordinates !== null && place.coordinates !== undefined;
}

export function getPlannerEligibleCities(): string[] {
  const counts = new Map<string, number>();
  for (const place of loadAllPlaces()) {
    if (hasVerifiedCoordinates(place)) {
      counts.set(place.city, (counts.get(place.city) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= MIN_PLANNER_COORDS)
    .map(([city]) => city)
    .sort();
}

export function toPlannerPlace(place: Place): PlannerPlace {
  return {
    slug: place.slug,
    city: place.city,
    name_en: place.name_en,
    name_ta: place.name_ta,
    category: place.category,
    coordinates: place.coordinates ?? null,
    visit_duration_minutes: place.visit_duration_minutes,
    hours: place.hours,
    entry_fee: place.entry_fee,
    official_url: place.official_url,
    best_time: place.best_time,
    typical_crowd: place.typical_crowd,
  };
}

export function needsLocalVerification(place: Place): boolean {
  return (
    place.hours.toLowerCase().includes('verify locally') ||
    place.entry_fee.toLowerCase().includes('verify locally')
  );
}
