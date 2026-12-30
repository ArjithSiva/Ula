import { z } from 'zod';

export const HeroSlideSchema = z.object({
  district: z.string().regex(/^[a-z0-9-]+$/),
  district_label: z.string().min(2),
  region: z.enum(['North', 'Central', 'West', 'South']),
  place_en: z.string().min(2),
  place_ta: z.string().min(1),
  caption: z.string().min(8),
  src: z.string().regex(/^\/images\/hero\/[a-z0-9-]+\.webp$/),
  alt: z.string().min(10),
  credit: z.string().min(2),
  license: z.string().min(2),
  source_url: z.string().url(),
  planner_ready: z.boolean().default(false),
});

export type HeroSlide = z.infer<typeof HeroSlideSchema>;

export const PlaceCategorySchema = z.enum([
  'temple',
  'palace',
  'museum',
  'tank',
  'hill-heritage',
  'mosque-dargah',
  'church',
  'library',
  'fort',
  'park',
  'heritage-hall',
]);

export const BookingLinkSchema = z.object({
  label: z.string().min(2),
  url: z.string().url(),
  type: z.enum(['darshan', 'ticket', 'tour', 'directions']),
});

export const TypicalCrowdSchema = z.object({
  level: z.enum(['Low', 'Moderate', 'High']),
  note: z.string().min(4),
});

export const CoordinatesSchema = z.object({
  lat: z.number().min(8).max(14),
  lng: z.number().min(76).max(81),
});

export type Coordinates = z.infer<typeof CoordinatesSchema>;

export const PlaceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  city: z.string().regex(/^[a-z0-9-]+$/),
  name_en: z.string().min(2),
  name_ta: z.string().min(1),
  category: PlaceCategorySchema,
  coordinates: CoordinatesSchema.nullable().default(null),
  visit_duration_minutes: z.number().int().min(15).max(360),
  hours: z.string().min(2),
  entry_fee: z.string().min(2),
  history_en: z.string().min(20),
  history_ta: z.string().min(5),
  source: z.string().url(),
  official_url: z.string().url().optional(),
  best_time: z.string().min(2).optional(),
  typical_crowd: TypicalCrowdSchema.optional(),
  booking_links: z.array(BookingLinkSchema).optional(),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  verify_notes: z.string().optional(),
  audio: z.object({
    ta: z.string().nullable(),
    en: z.string().nullable(),
  }),
});

export type Place = z.infer<typeof PlaceSchema>;
export type PlaceCategory = z.infer<typeof PlaceCategorySchema>;
export type CityId = string;
export type BookingLink = z.infer<typeof BookingLinkSchema>;
export type TypicalCrowd = z.infer<typeof TypicalCrowdSchema>;

export const PlannerPlaceSchema = PlaceSchema.pick({
  slug: true,
  city: true,
  name_en: true,
  name_ta: true,
  category: true,
  coordinates: true,
  visit_duration_minutes: true,
  hours: true,
  entry_fee: true,
  official_url: true,
  best_time: true,
  typical_crowd: true,
});

export type PlannerPlace = z.infer<typeof PlannerPlaceSchema>;

export const FoodItemSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name_en: z.string().min(2),
  name_ta: z.string().min(1),
  type: z.enum(['dish', 'beverage', 'area-style']),
  veg_note: z.string().min(2),
  description_en: z.string().min(15),
  where_to_look: z.string().min(4),
  hours_note: z.string().min(4),
  source: z.string().url(),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const CityFoodSchema = z.object({
  city: z.string().regex(/^[a-z0-9-]+$/),
  note: z.string().min(10),
  items: z.array(FoodItemSchema).min(1),
});

export type FoodItem = z.infer<typeof FoodItemSchema>;
export type CityFood = z.infer<typeof CityFoodSchema>;

export const DistrictRegionSchema = z.enum(['North', 'Central', 'West', 'South']);
export type DistrictRegion = z.infer<typeof DistrictRegionSchema>;

export const DistrictSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name_en: z.string().min(2),
  name_ta: z.string().min(1),
  hq: z.string().min(2),
  region: DistrictRegionSchema,
  mode: z.enum(['full-planner', 'portal-wrapper']),
  nic_url: z.string().url(),
  nic_tourism_url: z.string().url(),
  nic_tourism_verified: z.boolean(),
  forest_or_trek: z.boolean().optional(),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type District = z.infer<typeof DistrictSchema>;

export const FestivalSchema = z.object({
  city: z.string().regex(/^[a-z0-9-]+$/),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  items: z.array(
    z.object({
      name: z.string().min(3),
      window: z.string().min(3),
      impact: z.string().min(10),
      source: z.string().url(),
    }),
  ),
});

export type CityFestivals = z.infer<typeof FestivalSchema>;

export const ArrivalHubSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(2),
  lat: z.number().min(8).max(14),
  lng: z.number().min(76).max(81),
  note: z.string().min(3),
});

export const ArrivalSchema = z.object({
  city: z.string().regex(/^[a-z0-9-]+$/),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hubs: z.array(ArrivalHubSchema).min(1),
  transit_notes: z.array(z.string().min(5)),
  checklist: z.array(z.string().min(5)),
});

export type CityArrival = z.infer<typeof ArrivalSchema>;
export type ArrivalHub = z.infer<typeof ArrivalHubSchema>;

export const OFFICIAL_HELPLINES = [
  { label: 'Emergency (Police / Fire / Medical)', number: '112', tel: '112', note: 'All-India 24×7 emergency number' },
  { label: 'India Tourist Helpline', number: '1363', tel: '1363', note: 'Ministry of Tourism 24×7 multilingual (or 1800 11 1363)' },
  { label: 'Tamil Nadu Tourism Support', number: '1800 425 31111', tel: '180042531111', note: 'Toll-free TN Tourism / TTDC inquiry desk' },
] as const;

export const OFFICIAL_PORTALS: {
  label: string;
  url: string;
  scope: string;
  description: string;
}[] = [
  {
    label: 'Madurai District Official Tourism',
    url: 'https://madurai.nic.in/tourist-places/',
    scope: 'madurai',
    description: 'Official Madurai district administration guide to monuments and temple timings.',
  },
  {
    label: 'Thanjavur District Official Tourism',
    url: 'https://thanjavur.nic.in/tourist-places/',
    scope: 'thanjavur',
    description: 'Official Thanjavur district administration guide to heritage sites and libraries.',
  },
  {
    label: 'TTDC Official Tours & Stays',
    url: 'https://ttdconline.com',
    scope: 'all',
    description: 'Tamil Nadu Tourism Development Corporation (Hotel Tamil Nadu & guided tour packages).',
  },
  {
    label: 'TN HR&CE Temple Services',
    url: 'https://hrce.tn.gov.in',
    scope: 'all',
    description: 'Official Tamil Nadu temple portal for darshan registration, e-offerings, and notices.',
  },
  {
    label: 'ASI Online Monument Tickets',
    url: 'https://asi.payumoney.com/#/',
    scope: 'all',
    description: 'Archaeological Survey of India official e-ticket portal for centrally protected monuments.',
  },
  {
    label: 'Tamil Nadu Tourism Portal',
    url: 'https://www.tamilnadutourism.tn.gov.in/',
    scope: 'all',
    description: 'Department of Tourism, Government of Tamil Nadu official destination directory.',
  },
];

export const CATEGORY_LABELS: Record<PlaceCategory, string> = {
  temple: 'Temple',
  palace: 'Palace',
  museum: 'Museum',
  tank: 'Sacred Tank',
  'hill-heritage': 'Hill Heritage',
  'mosque-dargah': 'Mosque & Dargah',
  church: 'Historic Church',
  library: 'Manuscript Library',
  fort: 'Fort & Tower',
  park: 'Park & Tank',
  'heritage-hall': 'Heritage Hall',
};

export interface CityMeta {
  name: string;
  name_ta: string;
  tagline: string;
}

export const CITY_META: Record<string, CityMeta> = {
  madurai: {
    name: 'Madurai',
    name_ta: 'மதுரை',
    tagline: 'Temple city of the Pandya & Nayaka eras — gopurams, rock-cut hills, and living heritage.',
  },
  thanjavur: {
    name: 'Thanjavur',
    name_ta: 'தஞ்சாவூர்',
    tagline: 'Heart of the Chola & Maratha dynasties — granite temples, palm-leaf archives, and river towns.',
  },
};

export function getCityMeta(city: string, fallback?: { name_en: string; name_ta: string }): CityMeta {
  if (CITY_META[city]) return CITY_META[city];
  if (fallback) {
    return {
      name: fallback.name_en,
      name_ta: fallback.name_ta,
      tagline: `Official heritage guide and district portal for ${fallback.name_en}, Tamil Nadu.`,
    };
  }
  const formatted = city
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
  return {
    name: formatted,
    name_ta: formatted,
    tagline: `Official heritage guide and district portal for ${formatted}, Tamil Nadu.`,
  };
}
