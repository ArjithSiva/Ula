import { CityFoodSchema, type CityFood, type CityId } from './schema';

const foodModules = import.meta.glob('../../content/food/*.json', {
  eager: true,
  import: 'default',
});

let cachedFood: Map<CityId, CityFood> | null = null;

export function loadCityFood(city: CityId): CityFood | null {
  if (!cachedFood) {
    cachedFood = new Map();
    for (const data of Object.values(foodModules)) {
      const parsed = CityFoodSchema.parse(data);
      cachedFood.set(parsed.city, parsed);
    }
  }
  return cachedFood.get(city) ?? null;
}
