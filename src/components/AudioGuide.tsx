import { useEffect, useRef, useState } from 'preact/hooks';

interface Props {
  placeName: string;
  audioTa: string | null;
  audioEn: string | null;
}

type Lang = 'ta' | 'en';
const SPEEDS = [0.75, 1, 1.25, 1.5] as const;

export default function AudioGuide({ placeName, audioTa, audioEn }: Props) {
  const [lang, setLang] = useState<Lang>(audioTa ? 'ta' : 'en');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const src = lang === 'ta' ? audioTa : audioEn;

  useEffect(() => {
    setPlaying(false);
    setProgress(0);
    setDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = speed;
    }
  }, [lang, src]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  function togglePlay() {
    const el = audioRef.current;
    if (!el || !src) return;
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      el.pause();
      setPlaying(false);
    }
  }

  function formatTime(sec: number): string {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  return (
    <div class="audio-guide" aria-label={`Audio guide for ${placeName}`}>
      <div class="audio-head">
        <h2>Audio Guide</h2>
        <div class="lang-toggle" role="group" aria-label="Narration language">
          <button
            type="button"
            class={`lang-btn ${lang === 'ta' ? 'lang-btn-active' : ''}`}
            aria-pressed={lang === 'ta'}
            onClick={() => setLang('ta')}
          >
            தமிழ்
          </button>
          <button
            type="button"
            class={`lang-btn ${lang === 'en' ? 'lang-btn-active' : ''}`}
            aria-pressed={lang === 'en'}
            onClick={() => setLang('en')}
          >
            English
          </button>
        </div>
      </div>

      {!src ? (
        <p class="audio-empty">
          <strong>Audio not generated yet</strong> for {lang === 'ta' ? 'Tamil' : 'English'}.
          Narration is synthesized at build time via Bhashini TTS (compressed Opus/MP3) when
          <code>BHASHINI_API_KEY</code> and <code>ffmpeg</code> are configured.
        </p>
      ) : (
        <div class="audio-player">
          <audio
            ref={audioRef}
            src={src}
            preload="none"
            onTimeUpdate={(e) => setProgress((e.currentTarget as HTMLAudioElement).currentTime)}
            onLoadedMetadata={(e) => setDuration((e.currentTarget as HTMLAudioElement).duration)}
            onEnded={() => setPlaying(false)}
          />
          <button type="button" class="play-btn" onClick={togglePlay}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <div class="audio-track">
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.5}
              value={progress}
              aria-label="Audio progress"
              onInput={(e) => {
                const val = Number((e.currentTarget as HTMLInputElement).value);
                setProgress(val);
                if (audioRef.current) audioRef.current.currentTime = val;
              }}
            />
            <span class="audio-time">
              {formatTime(progress)} / {formatTime(duration)}
            </span>
          </div>
          <label class="speed-wrap">
            <span class="sr-only">Playback speed</span>
            <select
              class="speed-select"
              value={String(speed)}
              onChange={(e) => setSpeed(Number((e.currentTarget as HTMLSelectElement).value))}
            >
              {SPEEDS.map((s) => (
                <option key={s} value={String(s)}>
                  {s}×
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
