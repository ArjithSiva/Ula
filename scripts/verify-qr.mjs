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
    expected.push({ city, slug, path: `/places/${city}/${slug}/` });
  }
}

assert.equal(expected.length, 30, 'Expected 30 place JSON files');

// 1. All-30 /qr/index.html sheet
const targetMatches = [...html.matchAll(/data-qr-target="([^"]+)"/g)].map((m) => m[1]);
assert.equal(targetMatches.length, 30, `Expected 30 QR cards in /qr, found ${targetMatches.length}`);

for (const item of expected) {
  assert.ok(targetMatches.includes(item.path), `Missing QR target: ${item.path}`);
}

const svgCount = (html.match(/class="qr-svg"[^>]*>\s*<svg/g) || []).length;
assert.equal(svgCount, 30, `Expected 30 inline SVG QR codes in /qr, found ${svgCount}`);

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
  console.log(`PASS: All 30 /qr URLs use ${rawSiteUrl} and warning banner is gone.`);
}

// 2. Per-stop embedded QR SVGs + single-stop printable /qr/{city}/{slug}/ cards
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

console.log('PASS: All 30 /qr targets, 30 embedded stop-page QR SVGs, and 30 /qr/{city}/{slug}/ cards verified.');
