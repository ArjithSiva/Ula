import { useEffect, useState } from 'preact/hooks';
import { getSavedPlaces } from '@/lib/offline';
import { getUiLang, subscribeUiLang, t, type UiLang } from '@/lib/i18n';

type FilterMode = 'all' | 'saved';

interface Props {
  totalCount: number;
  districtName?: string;
}

export default function QrSheetFilter({ totalCount, districtName }: Props) {
  const [mode, setMode] = useState<FilterMode>('all');
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
  const [uiLang, setUiLang] = useState<UiLang>('en');

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

  function refreshSaved() {
    setSavedKeys(new Set(getSavedPlaces().map((i) => i.key)));
  }

  useEffect(() => {
    refreshSaved();
    window.addEventListener('ula-saved-changed', refreshSaved);
    return () => window.removeEventListener('ula-saved-changed', refreshSaved);
  }, []);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>('[data-qr-card]');
    let visibleCount = 0;
    cards.forEach((card) => {
      const key = card.getAttribute('data-key') || '';
      const show = mode === 'all' || (mode === 'saved' && savedKeys.has(key));
      card.hidden = !show;
      if (show) visibleCount++;
    });

    const emptyEl = document.getElementById('qr-saved-empty');
    if (emptyEl) {
      emptyEl.hidden = !(mode === 'saved' && visibleCount === 0);
    }

    document.querySelectorAll<HTMLElement>('[data-qr-section]').forEach((sec) => {
      const anyVisible = sec.querySelector('[data-qr-card]:not([hidden])');
      sec.hidden = !anyVisible;
    });
  }, [mode, savedKeys]);

  const savedInSheet = (() => {
    if (typeof document === 'undefined') return 0;
    const keys = Array.from(document.querySelectorAll<HTMLElement>('[data-qr-card]')).map(
      (el) => el.getAttribute('data-key') || '',
    );
    return keys.filter((k) => savedKeys.has(k)).length;
  })();

  const buttons: { id: FilterMode; label: string }[] = [
    {
      id: 'all',
      label: districtName
        ? `${t('common.all', uiLang)} ${districtName} (${totalCount})`
        : `${t('common.all', uiLang)} (${totalCount})`,
    },
    { id: 'saved', label: `${t('qr.saved_only', uiLang)} (${savedInSheet})` },
  ];

  return (
    <div class="qr-toolbar no-print">
      <div class="qr-filters" role="group" aria-label="Filter QR sheet">
        {buttons.map((b) => (
          <button
            key={b.id}
            type="button"
            class={`chip ${mode === b.id ? 'chip-active' : ''}`}
            aria-pressed={mode === b.id}
            onClick={() => setMode(b.id)}
          >
            {b.label}
          </button>
        ))}
      </div>
      <button type="button" class="print-qr-btn" onClick={() => window.print()}>
        {t('qr.print_sheet', uiLang)}
      </button>
    </div>
  );
}
