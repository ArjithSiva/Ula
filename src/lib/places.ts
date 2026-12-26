import { PlaceSchema, type CityId, type Place } from './schema';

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

export function needsLocalVerification(place: Place): boolean {
  return (
    place.hours.toLowerCase().includes('verify locally') ||
    place.entry_fee.toLowerCase().includes('verify locally')
  );
}
