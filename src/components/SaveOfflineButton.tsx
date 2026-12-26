import { useEffect, useState } from 'preact/hooks';
import { isPlaceSaved, removePlaceOffline, savePlaceOffline } from '@/lib/offline';

interface Props {
  city: 'madurai' | 'thanjavur';
  slug: string;
  nameEn: string;
  nameTa: string;
  audioTa: string | null;
  audioEn: string | null;
}

export default function SaveOfflineButton({
  city,
  slug,
  nameEn,
  nameTa,
  audioTa,
  audioEn,
}: Props) {
  const key = `${city}/${slug}`;
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    setSaved(isPlaceSaved(key));
    const onChange = () => setSaved(isPlaceSaved(key));
    window.addEventListener('ula-saved-changed', onChange);
    return () => window.removeEventListener('ula-saved-changed', onChange);
  }, [key]);

  async function toggle() {
    setBusy(true);
    setStatus(null);
    if (saved) {
      await removePlaceOffline(key);
      setSaved(false);
      setStatus('Removed from offline saved list.');
    } else {
      const audioUrls = [audioTa, audioEn].filter((u): u is string => Boolean(u));
      const cached = await savePlaceOffline({
        key,
        city,
        slug,
        name_en: nameEn,
        name_ta: nameTa,
        url: `/places/${city}/${slug}/`,
        audioUrls,
      });
      setSaved(true);
      setStatus(
        cached
          ? 'Saved for offline reading.'
          : 'Bookmarked locally (browser cache unavailable).',
      );
    }
    setBusy(false);
  }

  return (
    <div class="save-offline-wrap no-print">
      <button
        type="button"
        class={`save-offline-btn ${saved ? 'save-offline-active' : ''}`}
        aria-pressed={saved}
        disabled={busy}
        onClick={toggle}
      >
        {busy ? 'Updating…' : saved ? 'Saved offline ✓' : 'Save for offline'}
      </button>
      {status && (
        <span class="save-status" role="status" aria-live="polite">
          {status}
        </span>
      )}
    </div>
  );
}
