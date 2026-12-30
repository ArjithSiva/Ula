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

const CoordinatesSchema = z.object({
  lat: z.number().min(8).max(14),
  lng: z.number().min(76).max(81),
});

const PlaceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  city: z.string().regex(/^[a-z0-9-]+$/),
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
  city: z.string().regex(/^[a-z0-9-]+$/),
  note: z.string().min(10),
  items: z.array(FoodItemSchema).min(1),
});

const placesRoot = join(process.cwd(), 'content', 'places');
const distDir = join(process.cwd(), 'content', 'districts');
const validDistrictSlugs = existsSync(distDir)
  ? new Set(
      readdirSync(distDir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => f.replace(/\.json$/, '')),
    )
  : new Set();

const cities = existsSync(placesRoot)
  ? readdirSync(placesRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
  : [];

let total = 0;
let withCoords = 0;
let errors = 0;
const verifyFlags = [];

for (const city of cities) {
  if (validDistrictSlugs.size > 0 && !validDistrictSlugs.has(city)) {
    console.error(`ERROR: Unknown district slug directory "content/places/${city}"`);
    errors++;
    continue;
  }
  const dir = join(placesRoot, city);
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  const seenSlugs = new Set();
  let cityWithCoords = 0;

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
      if (place.coordinates !== null) {
        withCoords++;
        cityWithCoords++;
      }

      const flags = [];
      if (place.hours.toLowerCase().includes('verify locally')) flags.push('hours');
      if (place.entry_fee.toLowerCase().includes('verify locally')) flags.push('entry_fee');
      if (place.coordinates === null) flags.push('map_pin');
      if (flags.length > 0) {
        verifyFlags.push(`${city}/${place.slug} (${flags.join(', ')})`);
      }
    } catch (err) {
      errors++;
      console.error(`INVALID: ${city}/${file}`);
      console.error(`  ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  console.log(`District "${city}": ${files.length} place JSON files checked (${cityWithCoords} with verified coordinates).`);
}

// Validate curated regional food JSON files (all present files)
const foodDir = join(process.cwd(), 'content', 'food');
let foodTotal = 0;
if (existsSync(foodDir)) {
  for (const file of readdirSync(foodDir).filter((f) => f.endsWith('.json')).sort()) {
    const city = file.replace(/\.json$/, '');
    try {
      const data = JSON.parse(readFileSync(join(foodDir, file), 'utf-8'));
      const food = CityFoodSchema.parse(data);
      if (food.city !== city) {
        throw new Error(`city mismatch: expected "${city}", got "${food.city}"`);
      }
      foodTotal += food.items.length;
      console.log(`Food "${city}": ${food.items.length} curated items valid.`);
    } catch (err) {
      errors++;
      console.error(`INVALID: food/${file}`);
      console.error(`  ${err instanceof Error ? err.message : String(err)}`);
    }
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

// Validate festivals & arrival notes (all present files)
const FestivalSchema = z.object({
  city: z.string().regex(/^[a-z0-9-]+$/),
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  items: z.array(z.object({
    name: z.string().min(3),
    window: z.string().min(3),
    impact: z.string().min(10),
    source: z.string().url(),
  })).min(1),
});
const ArrivalSchema = z.object({
  city: z.string().regex(/^[a-z0-9-]+$/),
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

const festivalsDir = join(process.cwd(), 'content', 'festivals');
if (existsSync(festivalsDir)) {
  for (const file of readdirSync(festivalsDir).filter((f) => f.endsWith('.json')).sort()) {
    try {
      FestivalSchema.parse(JSON.parse(readFileSync(join(festivalsDir, file), 'utf-8')));
    } catch (err) {
      errors++;
      console.error(`INVALID: festivals/${file}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

const arrivalDir = join(process.cwd(), 'content', 'arrival');
if (existsSync(arrivalDir)) {
  for (const file of readdirSync(arrivalDir).filter((f) => f.endsWith('.json')).sort()) {
    try {
      ArrivalSchema.parse(JSON.parse(readFileSync(join(arrivalDir, file), 'utf-8')));
    } catch (err) {
      errors++;
      console.error(`INVALID: arrival/${file}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

const heroSlidesPath = join(process.cwd(), 'content', 'hero-slides.json');
if (existsSync(heroSlidesPath)) {
  const HeroSlideSchema = z.object({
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
  try {
    const rawSlides = JSON.parse(readFileSync(heroSlidesPath, 'utf-8'));
    const slides = z.array(HeroSlideSchema).min(1).parse(rawSlides);
    for (const slide of slides) {
      const assetPath = join(process.cwd(), 'public', slide.src.replace(/^\//, ''));
      if (!existsSync(assetPath)) {
        throw new Error(`Missing hero image asset: ${slide.src}`);
      }
      if (validDistrictSlugs.size > 0 && !validDistrictSlugs.has(slide.district)) {
        throw new Error(`Unknown district in hero-slides.json: ${slide.district}`);
      }
    }
    console.log(`Hero slides: ${slides.length} verified entries and local WebP assets valid.`);
  } catch (err) {
    errors++;
    console.error(`INVALID: content/hero-slides.json: ${err instanceof Error ? err.message : String(err)}`);
  }
}

if (errors > 0) {
  console.error(`\nValidation FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(`\nValidation PASSED: ${distCount} districts, ${total} places across ${cities.length} district(s) (${withCoords} with verified coords), ${foodTotal} food items, festivals & arrival notes valid.`);
console.log(`Places flagged "verify locally": ${verifyFlags.length}`);
for (const item of verifyFlags) {
  console.log(`  - ${item}`);
}
