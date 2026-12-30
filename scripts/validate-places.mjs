import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

const BookingLinkSchema = z.object({
  label: z.string().min(2),
  url: z.string().url(),
  type: z.enum(['darshan', 'ticket', 'tour', 'directions']),
});

const TypicalCrowdSchema = z.object({
  level: z.enum(['Low', 'Moderate', 'High']),
  note: z.string().min(4),
});

const PlaceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  city: z.enum(['madurai', 'thanjavur']),
  name_en: z.string().min(2),
  name_ta: z.string().min(1),
  category: z.enum([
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
  ]),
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

const FoodItemSchema = z.object({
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

const CityFoodSchema = z.object({
  city: z.enum(['madurai', 'thanjavur']),
  note: z.string().min(10),
  items: z.array(FoodItemSchema).min(1),
});

const cities = ['madurai', 'thanjavur'];
let total = 0;
let errors = 0;
const verifyFlags = [];

for (const city of cities) {
  const dir = join(process.cwd(), 'content', 'places', city);
  if (!existsSync(dir)) {
    console.error(`ERROR: Missing directory ${dir}`);
    errors++;
    continue;
  }

  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  const seenSlugs = new Set();

  for (const file of files) {
    const filePath = join(dir, file);
    try {
      const data = JSON.parse(readFileSync(filePath, 'utf-8'));
      const place = PlaceSchema.parse(data);

      if (place.city !== city) {
        throw new Error(`city mismatch: expected "${city}", got "${place.city}"`);
      }
      if (`${place.slug}.json` !== file) {
        throw new Error(`filename mismatch: "${file}" should be "${place.slug}.json"`);
      }
      if (seenSlugs.has(place.slug)) {
        throw new Error(`duplicate slug "${place.slug}"`);
      }
      const sourceHost = new URL(place.source).hostname.toLowerCase();
      if (!sourceHost.endsWith('.gov.in') && !sourceHost.endsWith('.nic.in')) {
        throw new Error(`non-government source domain "${sourceHost}" (must be .gov.in or .nic.in)`);
      }
      seenSlugs.add(place.slug);
      total++;

      const flags = [];
      if (place.hours.toLowerCase().includes('verify locally')) flags.push('hours');
      if (place.entry_fee.toLowerCase().includes('verify locally')) flags.push('entry_fee');
      if (flags.length > 0) {
        verifyFlags.push(`${city}/${place.slug} (${flags.join(', ')})`);
      }
    } catch (err) {
      errors++;
      console.error(`INVALID: ${city}/${file}`);
      console.error(`  ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  console.log(`City "${city}": ${files.length} place JSON files checked.`);
}

// Validate curated regional food JSON files
let foodTotal = 0;
for (const city of cities) {
  const foodPath = join(process.cwd(), 'content', 'food', `${city}.json`);
  if (!existsSync(foodPath)) {
    console.error(`ERROR: Missing food JSON ${foodPath}`);
    errors++;
    continue;
  }
  try {
    const data = JSON.parse(readFileSync(foodPath, 'utf-8'));
    const food = CityFoodSchema.parse(data);
    if (food.city !== city) {
      throw new Error(`city mismatch: expected "${city}", got "${food.city}"`);
    }
    foodTotal += food.items.length;
    console.log(`Food "${city}": ${food.items.length} curated items valid.`);
  } catch (err) {
    errors++;
    console.error(`INVALID: food/${city}.json`);
    console.error(`  ${err instanceof Error ? err.message : String(err)}`);
  }
}

// Validate all 38 Tamil Nadu districts
const DistrictSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name_en: z.string().min(2),
  name_ta: z.string().min(1),
  hq: z.string().min(2),
  region: z.enum(['North', 'Central', 'West', 'South']),
  mode: z.enum(['full-planner', 'portal-wrapper']),
  nic_url: z.string().url(),
  nic_tourism_url: z.string().url(),
  nic_tourism_verified: z.boolean(),
  forest_or_trek: z.boolean().optional(),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const distDir = join(process.cwd(), 'content', 'districts');
let distCount = 0;
let distVerifiedSubpaths = 0;
if (!existsSync(distDir)) {
  console.error(`ERROR: Missing directory ${distDir}`);
  errors++;
} else {
  const distFiles = readdirSync(distDir).filter((f) => f.endsWith('.json')).sort();
  for (const file of distFiles) {
    try {
      const data = JSON.parse(readFileSync(join(distDir, file), 'utf-8'));
      const d = DistrictSchema.parse(data);
      if (`${d.slug}.json` !== file) throw new Error(`filename mismatch: ${file}`);
      if (!d.nic_url.includes('.nic.in')) throw new Error(`expected .nic.in official domain: ${d.nic_url}`);
      distCount++;
      if (d.nic_tourism_verified) distVerifiedSubpaths++;
    } catch (err) {
      errors++;
      console.error(`INVALID: districts/${file}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  console.log(`Districts: ${distCount} valid (${distVerifiedSubpaths} verified /tourist-places/ subpaths).`);
  if (distCount !== 38) {
    console.error(`ERROR: Expected 38 Tamil Nadu districts, found ${distCount}`);
    errors++;
  }
}

// Validate festivals & arrival notes
const FestivalSchema = z.object({
  city: z.enum(['madurai', 'thanjavur']),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  items: z.array(z.object({
    name: z.string().min(3),
    window: z.string().min(3),
    impact: z.string().min(10),
    source: z.string().url(),
  })).min(1),
});
const ArrivalSchema = z.object({
  city: z.enum(['madurai', 'thanjavur']),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hubs: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    label: z.string().min(2),
    lat: z.number().min(8).max(14),
    lng: z.number().min(76).max(81),
    note: z.string().min(3),
  })).min(1),
  transit_notes: z.array(z.string().min(5)).min(1),
  checklist: z.array(z.string().min(5)).min(1),
});

for (const city of cities) {
  try {
    FestivalSchema.parse(JSON.parse(readFileSync(join(process.cwd(), 'content', 'festivals', `${city}.json`), 'utf-8')));
    ArrivalSchema.parse(JSON.parse(readFileSync(join(process.cwd(), 'content', 'arrival', `${city}.json`), 'utf-8')));
  } catch (err) {
    errors++;
    console.error(`INVALID: festivals/arrival for ${city}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

if (errors > 0) {
  console.error(`\nValidation FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(`\nValidation PASSED: ${distCount} districts, ${total} places, ${foodTotal} food items, festivals & arrival notes valid.`);
console.log(`Places flagged "verify locally": ${verifyFlags.length}`);
for (const item of verifyFlags) {
  console.log(`  - ${item}`);
}
