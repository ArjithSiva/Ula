import { DistrictSchema, type District, type DistrictRegion } from './schema';

const districtModules = import.meta.glob('../../content/districts/*.json', {
  eager: true,
  import: 'default',
});

let cachedDistricts: District[] | null = null;

export function loadAllDistricts(): District[] {
  if (cachedDistricts) return cachedDistricts;
  cachedDistricts = Object.values(districtModules)
    .map((data) => DistrictSchema.parse(data))
    .sort((a, b) => a.name_en.localeCompare(b.name_en));
  return cachedDistricts;
}

export function findDistrict(slug: string): District | undefined {
  return loadAllDistricts().find((d) => d.slug === slug);
}

export const DISTRICT_REGIONS: DistrictRegion[] = ['North', 'Central', 'West', 'South'];

export function groupDistrictsByRegion(): Record<DistrictRegion, District[]> {
  const groups: Record<DistrictRegion, District[]> = {
    North: [],
    Central: [],
    West: [],
    South: [],
  };
  for (const d of loadAllDistricts()) {
    groups[d.region].push(d);
  }
  return groups;
}
