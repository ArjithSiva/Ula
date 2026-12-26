import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

/**
 * Idempotent Bhashini Dhruva TTS build script (Tamil & English).
 * - Reads narration text from content/places/{city}/*.json
 * - Calls Bhashini pipeline (taskType: "tts") when BHASHINI_API_KEY is set
 * - Compresses base64 WAV output to Opus (preferred) or MP3 via ffmpeg
 * - Updates src/data/audio-manifest.json so the UI never makes 404 audio requests
 * - Safety: NEVER breaks a site build when BHASHINI_API_KEY or ffmpeg is missing
 * - Pass --force to regenerate existing audio files
 */

const FORCE = process.argv.includes('--force');
const API_KEY = process.env.BHASHINI_API_KEY;
const ENDPOINT =
  process.env.BHASHINI_ENDPOINT || 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline';
const SERVICE_ID_TA = process.env.BHASHINI_TTS_SERVICE_TA || 'ai4bharat/indic-tts-coqui-dravidian-gpu--t4';
const SERVICE_ID_EN = process.env.BHASHINI_TTS_SERVICE_EN || '';
const GENDER = process.env.BHASHINI_TTS_GENDER || 'female';

const CONTENT_ROOT = join(process.cwd(), 'content', 'places');
const AUDIO_ROOT = join(process.cwd(), 'public', 'audio');
const TMP_ROOT = join(process.cwd(), 'scripts', 'tmp');
const MANIFEST_PATH = join(process.cwd(), 'src', 'data', 'audio-manifest.json');

function hasCommand(cmd) {
  try {
    execFileSync(cmd, ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function loadExistingManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    return { generated_at: null, format: null, files: {} };
  }
  try {
    return JSON.parse(readFileSync(MANIFEST_PATH, 'utf-8'));
  } catch {
    return { generated_at: null, format: null, files: {} };
  }
}

function detectExistingFiles() {
  const found = {};
  if (!existsSync(AUDIO_ROOT)) return found;
  for (const city of ['madurai', 'thanjavur']) {
    const cityDir = join(AUDIO_ROOT, city);
    if (!existsSync(cityDir)) continue;
    for (const file of readdirSync(cityDir)) {
      const m = /^([a-z0-9-]+)-(ta|en)\.(opus|mp3)$/.exec(file);
      if (!m) continue;
      const [, slug, lang] = m;
      const key = `${city}/${slug}`;
      found[key] = found[key] || { ta: null, en: null };
      found[key][lang] = `/audio/${city}/${file}`;
    }
  }
  return found;
}

async function synthesize(text, lang) {
  const config = {
    language: { sourceLanguage: lang },
    gender: GENDER,
  };
  if (lang === 'ta' && SERVICE_ID_TA) config.serviceId = SERVICE_ID_TA;
  if (lang === 'en' && SERVICE_ID_EN) config.serviceId = SERVICE_ID_EN;

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: '*/*',
      Authorization: API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      pipelineTasks: [{ taskType: 'tts', config }],
      inputData: { input: [{ source: text }] },
    }),
  });

  if (!res.ok) {
    throw new Error(`Bhashini TTS HTTP ${res.status} for lang=${lang}`);
  }

  const data = await res.json();
  const base64Audio = data?.pipelineResponse?.[0]?.audio?.[0]?.audioContent;
  if (!base64Audio) {
    throw new Error(`No audioContent returned by Bhashini for lang=${lang}`);
  }
  return Buffer.from(base64Audio, 'base64');
}

function compressWav(wavPath, outPath, format) {
  const args =
    format === 'opus'
      ? ['-y', '-i', wavPath, '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', outPath]
      : ['-y', '-i', wavPath, '-c:a', 'libmp3lame', '-b:a', '32k', '-ac', '1', outPath];
  execFileSync('ffmpeg', args, { stdio: 'ignore' });
}

async function main() {
  if (!API_KEY) {
    console.log('audio:build skipped — BHASHINI_API_KEY is not set. Site build continues cleanly.');
    process.exit(0);
  }

  if (!hasCommand('ffmpeg')) {
    console.log(
      'audio:build skipped — ffmpeg was not found on PATH (needed to compress WAV to Opus/MP3). Site build continues cleanly.',
    );
    process.exit(0);
  }

  const format = process.env.AUDIO_FORMAT === 'mp3' ? 'mp3' : 'opus';
  mkdirSync(TMP_ROOT, { recursive: true });
  const existing = loadExistingManifest();
  const files = { ...existing.files, ...detectExistingFiles() };
  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const city of ['madurai', 'thanjavur']) {
    const dir = join(CONTENT_ROOT, city);
    if (!existsSync(dir)) continue;
    const outCityDir = join(AUDIO_ROOT, city);
    mkdirSync(outCityDir, { recursive: true });

    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
      const place = JSON.parse(readFileSync(join(dir, file), 'utf-8'));
      const key = `${city}/${place.slug}`;
      files[key] = files[key] || { ta: null, en: null };

      for (const lang of ['ta', 'en']) {
        const outName = `${place.slug}-${lang}.${format}`;
        const outPath = join(outCityDir, outName);
        if (!FORCE && existsSync(outPath)) {
          files[key][lang] = `/audio/${city}/${outName}`;
          skipped++;
          continue;
        }

        const text = lang === 'ta' ? `${place.name_ta}. ${place.history_ta}` : `${place.name_en}. ${place.history_en}`;
        const wavPath = join(TMP_ROOT, `${city}-${place.slug}-${lang}.wav`);
        try {
          const wavBuf = await synthesize(text, lang);
          writeFileSync(wavPath, wavBuf);
          compressWav(wavPath, outPath, format);
          files[key][lang] = `/audio/${city}/${outName}`;
          generated++;
          console.log(`Generated ${city}/${outName}`);
        } catch (err) {
          failed++;
          console.warn(`WARN: Failed ${city}/${outName}: ${err instanceof Error ? err.message : String(err)}`);
        } finally {
          if (existsSync(wavPath)) rmSync(wavPath, { force: true });
        }
      }
    }
  }

  writeFileSync(
    MANIFEST_PATH,
    JSON.stringify(
      {
        generated_at: new Date().toISOString(),
        format,
        files,
      },
      null,
      2,
    ) + '\n',
  );

  console.log(`audio:build done — generated: ${generated}, skipped: ${skipped}, failed: ${failed}`);
}

main();
