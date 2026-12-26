import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const qrHtmlPath = join(process.cwd(), 'dist', 'qr', 'index.html');
assert.ok(existsSync(qrHtmlPath), 'dist/qr/index.html missing — run pnpm build first');

const html = readFileSync(qrHtmlPath, 'utf-8');
const expected = [];

for (const city of ['madurai', 'thanjavur']) {
  const dir = join(process.cwd(), 'content', 'places', city);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const slug = file.replace(/\.json$/, '');
    expected.push(`/places/${city}/${slug}/`);
  }
}

assert.equal(expected.length, 30, 'Expected 30 place JSON files');

const targetMatches = [...html.matchAll(/data-qr-target="([^"]+)"/g)].map((m) => m[1]);
assert.equal(targetMatches.length, 30, `Expected 30 QR cards in /qr, found ${targetMatches.length}`);

for (const target of expected) {
  assert.ok(targetMatches.includes(target), `Missing QR target: ${target}`);
}

const svgCount = (html.match(/class="qr-svg"[^>]*>\s*<svg/g) || []).length;
assert.equal(svgCount, 30, `Expected 30 inline SVG QR codes, found ${svgCount}`);

// Confirm localhost warning banner renders when PUBLIC_SITE_URL is unset,
// and confirm live HTTPS URLs + no warning banner when PUBLIC_SITE_URL is set.
const rawSiteUrl = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
if (!rawSiteUrl) {
  assert.ok(
    html.includes('PUBLIC_SITE_URL'),
    'Expected PUBLIC_SITE_URL warning banner when env var is unset',
  );
  console.log('PASS: PUBLIC_SITE_URL warning banner present (unset env fallback).');
} else {
  assert.ok(
    !html.includes('Local preview URL in use'),
    'Unexpected localhost warning banner present while PUBLIC_SITE_URL is set',
  );
  const urlMatches = [...html.matchAll(/data-qr-url="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(urlMatches.length, 30, `Expected 30 data-qr-url attributes, found ${urlMatches.length}`);
  for (const fullUrl of urlMatches) {
    assert.ok(
      fullUrl.startsWith(`${rawSiteUrl}/places/`),
      `Expected QR URL "${fullUrl}" to start with "${rawSiteUrl}/places/"`,
    );
  }
  console.log(`PASS: All 30 QR URLs use ${rawSiteUrl} and warning banner is gone.`);
}

console.log(`PASS: All ${expected.length} QR targets match /places/{city}/{slug}/ with crisp inline SVGs.`);
