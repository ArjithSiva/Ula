import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const placesRoot = join(process.cwd(), 'content', 'places');
assert.ok(existsSync(placesRoot), 'content/places directory missing');

const districtDirs = readdirSync(placesRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const byDistrict = new Map();
const expected = [];

for (const city of districtDirs) {
  const dir = join(placesRoot, city);
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  if (files.length === 0) continue;
  const items = files.map((file) => {
    const slug = file.replace(/\.json$/, '');
    return { city, slug, path: `/places/${city}/${slug}/` };
  });
  byDistrict.set(city, items);
  expected.push(...items);
}

assert.ok(expected.length > 0, 'Expected at least 1 place JSON file');

const rawSiteUrl = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');

// 1. /qr/index.html district directory
const qrDirHtmlPath = join(process.cwd(), 'dist', 'qr', 'index.html');
assert.ok(existsSync(qrDirHtmlPath), 'dist/qr/index.html missing — run pnpm build first');
const qrDirHtml = readFileSync(qrDirHtmlPath, 'utf-8');

const dirCards = [...qrDirHtml.matchAll(/data-qr-district-card="([^"]+)"/g)].map((m) => m[1]);
assert.equal(
  dirCards.length,
  byDistrict.size,
  `Expected ${byDistrict.size} district card(s) in /qr/, found ${dirCards.length}`,
);

for (const city of byDistrict.keys()) {
  assert.ok(dirCards.includes(city), `Missing district card for "${city}" in /qr/`);
  assert.ok(qrDirHtml.includes(`href="/qr/${city}/"`), `Missing link to /qr/${city}/ in /qr/`);
}

if (!rawSiteUrl) {
  assert.ok(
    qrDirHtml.includes('PUBLIC_SITE_URL'),
    'Expected PUBLIC_SITE_URL warning banner on /qr/ when env var is unset',
  );
  console.log('PASS: PUBLIC_SITE_URL warning banner present on /qr/ (unset env fallback).');
} else {
  assert.ok(
    !qrDirHtml.includes('Local preview URL in use'),
    'Unexpected localhost warning banner present on /qr/ while PUBLIC_SITE_URL is set',
  );
  console.log(`PASS: /qr/ directory clean with PUBLIC_SITE_URL=${rawSiteUrl}.`);
}

// 2. Per-district printable sheets: /qr/{district}/index.html
for (const [city, items] of byDistrict.entries()) {
  const sheetPath = join(process.cwd(), 'dist', 'qr', city, 'index.html');
  assert.ok(existsSync(sheetPath), `Missing district QR sheet: ${sheetPath}`);
  const sheetHtml = readFileSync(sheetPath, 'utf-8');

  const targetMatches = [...sheetHtml.matchAll(/data-qr-target="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(
    targetMatches.length,
    items.length,
    `Expected ${items.length} QR cards in /qr/${city}/, found ${targetMatches.length}`,
  );

  for (const item of items) {
    assert.ok(targetMatches.includes(item.path), `Missing QR target in /qr/${city}/: ${item.path}`);
  }

  const svgCount = (sheetHtml.match(/class="qr-svg"[^>]*>\s*<svg/g) || []).length;
  assert.equal(
    svgCount,
    items.length,
    `Expected ${items.length} inline SVG QR codes in /qr/${city}/, found ${svgCount}`,
  );

  if (rawSiteUrl) {
    assert.ok(
      !sheetHtml.includes('Local preview URL in use'),
      `Unexpected localhost warning banner in /qr/${city}/`,
    );
    const urlMatches = [...sheetHtml.matchAll(/data-qr-url="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(urlMatches.length, items.length, `data-qr-url count mismatch in /qr/${city}/`);
    for (const fullUrl of urlMatches) {
      assert.ok(
        fullUrl.startsWith(`${rawSiteUrl}/places/${city}/`),
        `Expected QR URL "${fullUrl}" to start with "${rawSiteUrl}/places/${city}/"`,
      );
    }
  }
}

// 3. Per-stop embedded QR SVGs + single-stop printable /qr/{city}/{slug}/ cards
for (const item of expected) {
  const stopHtmlPath = join(process.cwd(), 'dist', 'places', item.city, item.slug, 'index.html');
  assert.ok(existsSync(stopHtmlPath), `Missing stop page: ${stopHtmlPath}`);
  const stopHtml = readFileSync(stopHtmlPath, 'utf-8');
  assert.ok(
    stopHtml.includes(`data-stop-qr-target="${item.path}"`),
    `Missing embedded QR target on ${item.path}`,
  );
  assert.ok(
    /class="stop-qr-svg"[^>]*>\s*<svg/.test(stopHtml),
    `Missing inline SVG QR on stop page ${item.path}`,
  );

  const singleQrPath = join(process.cwd(), 'dist', 'qr', item.city, item.slug, 'index.html');
  assert.ok(existsSync(singleQrPath), `Missing single QR card: ${singleQrPath}`);
  const singleHtml = readFileSync(singleQrPath, 'utf-8');
  assert.ok(
    singleHtml.includes(`data-single-qr-target="${item.path}"`),
    `Missing single QR target on /qr/${item.city}/${item.slug}/`,
  );
  assert.ok(
    /class="qr-single-svg"[^>]*>\s*<svg/.test(singleHtml),
    `Missing inline SVG QR on /qr/${item.city}/${item.slug}/`,
  );
  if (rawSiteUrl) {
    assert.ok(
      singleHtml.includes(`data-single-qr-url="${rawSiteUrl}${item.path}"`),
      `Single QR URL mismatch on /qr/${item.city}/${item.slug}/`,
    );
  }
}

console.log(
  `PASS: /qr/ directory (${byDistrict.size} district sheets), ${expected.length} embedded stop-page QR SVGs, and ${expected.length} single-stop /qr/{city}/{slug}/ cards verified.`,
);
