import { useEffect, useState } from 'preact/hooks';
import { isPlaceSaved, removePlaceOffline, savePlaceOffline } from '@/lib/offline';
import { getUiLang, subscribeUiLang, t, type UiLang } from '@/lib/i18n';

interface Props {
  city: string;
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
  const [uiLang, setUiLang] = useState<UiLang>('en');

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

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
      setStatus(t('place.removed_msg', uiLang));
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
      setStatus(cached ? t('place.saved_msg', uiLang) : t('place.saved_nocache', uiLang));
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
        {busy
          ? t('place.updating', uiLang)
          : saved
            ? t('place.saved_offline', uiLang)
            : t('place.save_offline', uiLang)}
      </button>
      {status && (
        <span class="save-status" role="status" aria-live="polite">
          {status}
        </span>
      )}
    </div>
  );
}
