import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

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
  checked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  verify_notes: z.string().optional(),
  audio: z.object({
    ta: z.string().nullable(),
    en: z.string().nullable(),
  }),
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

if (errors > 0) {
  console.error(`\nValidation FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(`\nValidation PASSED: ${total} places valid.`);
console.log(`Places flagged "verify locally": ${verifyFlags.length}`);
for (const item of verifyFlags) {
  console.log(`  - ${item}`);
}
