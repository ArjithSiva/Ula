import { z } from 'zod';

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

export const PlaceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  city: z.enum(['madurai', 'thanjavur']),
  name_en: z.string().min(2),
  name_ta: z.string().min(1),
  category: PlaceCategorySchema,
  coordinates: z.object({
    lat: z.number().min(8).max(14),
    lng: z.number().min(76).max(81),
  }),
  visit_duration_minutes: z.number().int().min(15).max(360),
  hours: z.string().min(2),
  entry_fee: z.string().min(2),
  history_en: z.string().min(20),
  history_ta: z.string().min(5),
  source: z.string().url(),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  verify_notes: z.string().optional(),
  audio: z.object({
    ta: z.string().nullable(),
    en: z.string().nullable(),
  }),
});

export type Place = z.infer<typeof PlaceSchema>;
export type PlaceCategory = z.infer<typeof PlaceCategorySchema>;
export type CityId = Place['city'];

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

export const CITY_META: Record<CityId, { name: string; name_ta: string; tagline: string }> = {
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
