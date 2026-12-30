import { useEffect, useRef, useState } from 'preact/hooks';
import ThemedSelect, { type SelectOption } from './ThemedSelect';

interface Props {
  placeName: string;
  placeNameTa: string;
  textEn: string;
  textTa: string;
  sourceUrl: string;
  verifyNote?: string;
}

type Lang = 'ta' | 'en';
type SpeechStatus = 'idle' | 'speaking' | 'paused';

const SPEED_OPTIONS: SelectOption[] = [
  { value: '0.8', label: '0.8×' },
  { value: '1', label: '1×' },
  { value: '1.2', label: '1.2×' },
  { value: '1.4', label: '1.4×' },
];

export default function AudioGuide({
  placeName,
  placeNameTa,
  textEn,
  textTa,
  sourceUrl,
  verifyNote,
}: Props) {
  const [supported, setSupported] = useState(true);
  const [lang, setLang] = useState<Lang>('en');
  const [speed, setSpeed] = useState('1');
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const pauseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth.getVoices();
      setVoices(list);
      if (list.length > 0) setVoicesLoaded(true);
    };
    loadVoices();
    const fallbackTimer = window.setTimeout(() => setVoicesLoaded(true), 1200);
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.clearTimeout(fallbackTimer);
      if (pauseTimerRef.current !== null) window.clearTimeout(pauseTimerRef.current);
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

  function clearPauseTimer() {
    if (pauseTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }

  function stop() {
    clearPauseTimer();
    utteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
  }

  function speakFresh(targetLang: Lang, rateStr: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    clearPauseTimer();
    synth.cancel();

    const text = targetLang === 'ta' ? textTa : textEn;
    const voice = findVoice(targetLang);

    if (targetLang === 'ta' && !voice) {
      setStatus('idle');
      setNotice(
        'No Tamil voice is installed on this device. On Android: Settings -> System -> Languages -> Text-to-speech -> Google Speech Services -> Install voice data -> Tamil. You can still read the full Tamil transcript below offline or switch to English.',
      );
      return;
    }
    setNotice(null);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang || (targetLang === 'ta' ? 'ta-IN' : 'en-IN');
    if (voice) utterance.voice = voice;
    utterance.rate = Number(rateStr) || 1;
    utterance.onend = () => {
      utteranceRef.current = null;
      setStatus('idle');
    };
    utterance.onerror = () => {
      utteranceRef.current = null;
      setStatus('idle');
    };
    utteranceRef.current = utterance;
    setStatus('speaking');
    try {
      synth.speak(utterance);
    } catch {
      setStatus('idle');
      setNotice('Narration could not start on this browser. Please read the transcript below.');
    }
  }

  function handleLangChange(next: Lang) {
    stop();
    setLang(next);
    if (next === 'ta' && voicesLoaded && !findVoice('ta')) {
      setNotice(
        'No Tamil voice is installed on this device. On Android: Settings -> System -> Languages -> Text-to-speech -> Google Speech Services -> Install voice data -> Tamil. The Tamil transcript below stays readable offline.',
      );
    } else {
      setNotice(null);
    }
  }

  function handlePlayPause() {
    if (!supported) return;
    const synth = window.speechSynthesis;

    if (status === 'speaking') {
      try {
        synth.pause();
        setStatus('paused');
        // Android Chrome sometimes silently ignores pause() while keeping synth.speaking true
        clearPauseTimer();
        pauseTimerRef.current = window.setTimeout(() => {
          if (synth.speaking && !synth.paused) {
            synth.cancel();
            setStatus('idle');
            setNotice('Pause is not fully supported by this browser voice engine — narration stopped cleanly. Tap Listen to play again.');
          }
        }, 350);
      } catch {
        stop();
      }
      return;
    }

    if (status === 'paused') {
      clearPauseTimer();
      try {
        if (synth.paused) {
          synth.resume();
          setStatus('speaking');
          return;
        }
      } catch {
        // Fallback to fresh utterance below
      }
      speakFresh(lang, speed);
      return;
    }

    speakFresh(lang, speed);
  }

  const hasTamilVoice = voices.some((v) => v.lang.toLowerCase().startsWith('ta'));
  const activeTranscript = lang === 'ta' ? textTa : textEn;
  const activeHeading = lang === 'ta' ? placeNameTa : placeName;
  const statusLabel = status === 'speaking' ? 'Speaking' : status === 'paused' ? 'Paused' : 'Ready';

  let sourceHost = sourceUrl;
  try {
    sourceHost = new URL(sourceUrl).hostname;
  } catch {
    // Keep raw URL string
  }

  return (
    <div class="audio-guide" aria-label={`Listen guide for ${placeName}`}>
      <div class="audio-head">
        <div>
          <h2>Listen Guide</h2>
          <p class="audio-status-text" role="status" aria-live="polite">
            Status: <strong>{supported ? statusLabel : 'Read-only'}</strong> &middot; Device voice (offline, no API key)
          </p>
        </div>
        <div class="lang-toggle" role="group" aria-label="Guide language">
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

      {!supported ? (
        <p class="audio-notice" role="status">
          Your browser does not support built-in text-to-speech narration. Read the full transcript below offline.
        </p>
      ) : (
        <>
          {lang === 'ta' && voicesLoaded && !hasTamilVoice && !notice && (
            <p class="audio-notice" role="status">
              No Tamil voice detected on this device. On Android: Settings -&gt; System -&gt; Languages -&gt;
              Text-to-speech -&gt; Google Speech Services -&gt; Install voice data -&gt; Tamil.
              You can read the Tamil transcript below or switch to English.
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
        </>
      )}

      <div class="transcript-panel" aria-label="Visible transcript">
        <div class="transcript-head">
          <span class="transcript-label">
            Transcript ({lang === 'ta' ? 'Tamil' : 'English'})
          </span>
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" class="transcript-source">
            Source: {sourceHost}
          </a>
        </div>
        <p class={`transcript-title ${lang === 'ta' ? 'tamil' : ''}`} lang={lang === 'ta' ? 'ta' : 'en'}>
          {activeHeading}
        </p>
        <p class={`transcript-body ${lang === 'ta' ? 'tamil' : ''}`} lang={lang === 'ta' ? 'ta' : 'en'}>
          {activeTranscript}
        </p>
        {verifyNote && (
          <p class="transcript-verify">
            <strong>Verify locally:</strong> {verifyNote}
          </p>
        )}
      </div>
    </div>
  );
}
