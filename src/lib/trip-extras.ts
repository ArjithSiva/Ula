import {
  ArrivalSchema,
  FestivalSchema,
  type CityArrival,
  type CityFestivals,
  type CityId,
} from './schema';

const festivalModules = import.meta.glob('../../content/festivals/*.json', {
  eager: true,
  import: 'default',
});

const arrivalModules = import.meta.glob('../../content/arrival/*.json', {
  eager: true,
  import: 'default',
});

export function loadAllFestivals(): Record<CityId, CityFestivals> {
  const out = {} as Record<CityId, CityFestivals>;
  for (const data of Object.values(festivalModules)) {
    const parsed = FestivalSchema.parse(data);
    out[parsed.city] = parsed;
  }
  return out;
}

export function loadAllArrivals(): Record<CityId, CityArrival> {
  const out = {} as Record<CityId, CityArrival>;
  for (const data of Object.values(arrivalModules)) {
    const parsed = ArrivalSchema.parse(data);
    out[parsed.city] = parsed;
  }
  return out;
}
