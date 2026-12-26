// Phase 3 placeholder for Bhashini TTS audio synthesis.
// Policy: missing BHASHINI_API_KEY must NEVER fail a site build.
// Phase 3 will synthesize Tamil/English audio via Bhashini Dhruva pipeline
// and compress raw WAV output to MP3/Opus before storing under public/audio/.

if (!process.env.BHASHINI_API_KEY) {
  console.log('audio:build skipped — BHASHINI_API_KEY not set (Phase 3 feature).');
  process.exit(0);
}

console.log('audio:build placeholder — Bhashini synthesis will be implemented in Phase 3.');
