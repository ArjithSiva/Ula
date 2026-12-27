import { useEffect, useState } from 'preact/hooks';
import ThemedSelect, { type SelectOption } from './ThemedSelect';

interface Props {
  placeName: string;
  textEn: string;
  textTa: string;
}

type Lang = 'ta' | 'en';
type SpeechStatus = 'idle' | 'speaking' | 'paused';

const SPEED_OPTIONS: SelectOption[] = [
  { value: '0.8', label: '0.8×' },
  { value: '1', label: '1×' },
  { value: '1.2', label: '1.2×' },
  { value: '1.4', label: '1.4×' },
];

export default function AudioGuide({ placeName, textEn, textTa }: Props) {
  const [supported, setSupported] = useState(true);
  const [lang, setLang] = useState<Lang>('en');
  const [speed, setSpeed] = useState('1');
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    const synth = window.speechSynthesis;
    const loadVoices = () => setVoices(synth.getVoices());
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
      synth.cancel();
    };
  }, []);

  function findVoice(targetLang: Lang): SpeechSynthesisVoice | null {
    const prefix = targetLang === 'ta' ? 'ta' : 'en';
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-in`)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
      null
    );
  }

  function stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
  }

  function handleLangChange(next: Lang) {
    stop();
    setLang(next);
    if (next === 'ta' && voices.length > 0 && !findVoice('ta')) {
      setNotice('No Tamil voice is installed on this device. Switching to English or install a Tamil system voice to hear Tamil narration.');
    } else {
      setNotice(null);
    }
  }

  function handlePlayPause() {
    if (!supported) return;
    const synth = window.speechSynthesis;

    if (status === 'speaking') {
      synth.pause();
      setStatus('paused');
      return;
    }
    if (status === 'paused') {
      synth.resume();
      setStatus('speaking');
      return;
    }

    synth.cancel();
    const text = lang === 'ta' ? textTa : textEn;
    const voice = findVoice(lang);

    if (lang === 'ta' && !voice) {
      setNotice('Your device does not have a Tamil voice installed for browser narration.');
      return;
    }
    setNotice(null);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang || (lang === 'ta' ? 'ta-IN' : 'en-IN');
    if (voice) utterance.voice = voice;
    utterance.rate = Number(speed) || 1;
    utterance.onend = () => setStatus('idle');
    utterance.onerror = () => setStatus('idle');
    synth.speak(utterance);
    setStatus('speaking');
  }

  const hasTamilVoice = voices.some((v) => v.lang.toLowerCase().startsWith('ta'));

  if (!supported) {
    return (
      <div class="audio-guide" aria-label={`Voice reader for ${placeName}`}>
        <div class="audio-head">
          <h2>Voice Reader</h2>
        </div>
        <p class="audio-empty">
          Your browser does not support built-in text-to-speech narration. You can still read the full
          English and Tamil history above offline.
        </p>
      </div>
    );
  }

  return (
    <div class="audio-guide" aria-label={`Voice reader for ${placeName}`}>
      <div class="audio-head">
        <h2>Voice Reader</h2>
        <div class="lang-toggle" role="group" aria-label="Narration language">
          <button
            type="button"
            class={`lang-btn ${lang === 'en' ? 'lang-btn-active' : ''}`}
            aria-pressed={lang === 'en'}
            onClick={() => handleLangChange('en')}
          >
            English
          </button>
          <button
            type="button"
            class={`lang-btn ${lang === 'ta' ? 'lang-btn-active' : ''}`}
            aria-pressed={lang === 'ta'}
            onClick={() => handleLangChange('ta')}
          >
            தமிழ்
          </button>
        </div>
      </div>

      <p class="audio-meta">
        Uses your device&apos;s built-in browser voice — zero API keys, zero external requests, works offline.
      </p>

      {lang === 'ta' && voices.length > 0 && !hasTamilVoice && !notice && (
        <p class="audio-notice" role="status">
          No Tamil voice detected on this device. Install a Tamil voice in your OS settings or switch to English.
        </p>
      )}
      {notice && (
        <p class="audio-notice" role="status">
          {notice}
        </p>
      )}

      <div class="audio-player">
        <button type="button" class="play-btn" onClick={handlePlayPause}>
          {status === 'speaking' ? 'Pause' : status === 'paused' ? 'Resume' : 'Listen'}
        </button>
        <button
          type="button"
          class="stop-btn"
          disabled={status === 'idle'}
          onClick={stop}
        >
          Stop
        </button>
        <div class="speed-control">
          <ThemedSelect
            id="voice-speed"
            label="Playback speed"
            value={speed}
            options={SPEED_OPTIONS}
            compact
            onChange={(val) => {
              setSpeed(val);
              if (status !== 'idle') stop();
            }}
          />
        </div>
      </div>
    </div>
  );
}
