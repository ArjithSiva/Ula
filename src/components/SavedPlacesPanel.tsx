import { useEffect, useState } from 'preact/hooks';
import { useAutoAnimate } from '@formkit/auto-animate/preact';
import {
  clearAllSavedOffline,
  getSavedPlaces,
  removePlaceOffline,
  type SavedPlaceEntry,
} from '@/lib/offline';

export default function SavedPlacesPanel() {
  const [items, setItems] = useState<SavedPlaceEntry[]>([]);
  const [online, setOnline] = useState(true);
  const [listRef] = useAutoAnimate<HTMLUListElement>();

  function refresh() {
    setItems(getSavedPlaces());
  }

  useEffect(() => {
    refresh();
    setOnline(navigator.onLine);
    const onNet = () => setOnline(navigator.onLine);
    window.addEventListener('ula-saved-changed', refresh);
    window.addEventListener('online', onNet);
    window.addEventListener('offline', onNet);
    return () => {
      window.removeEventListener('ula-saved-changed', refresh);
      window.removeEventListener('online', onNet);
      window.removeEventListener('offline', onNet);
    };
  }, []);

  return (
    <div class="saved-panel">
      <div class="saved-status-bar">
        <div>
          <p class="saved-count">
            <strong>{items.length}</strong> place{items.length === 1 ? '' : 's'} saved for offline
          </p>
          <p class="saved-net">
            Connection: <strong>{online ? 'Online' : 'Offline mode'}</strong> · Stored only on this device
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            class="btn-clear"
            onClick={async () => {
              await clearAllSavedOffline();
              refresh();
            }}
          >
            Clear all saved
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div class="saved-empty">
          <h2>No saved places yet</h2>
          <p>
            Open any place page in Madurai or Thanjavur and tap <strong>Save for offline</strong>.
            Saved pages and any generated audio will remain readable without a connection.
          </p>
          <a href="/" class="saved-cta">Browse places</a>
        </div>
      ) : (
        <ul ref={listRef} class="saved-list">
          {items.map((item) => (
            <li key={item.key} class="saved-card">
              <div class="saved-card-body">
                <span class="saved-city">{item.city}</span>
                <h3>
                  <a href={item.url}>{item.name_en}</a>
                </h3>
                <p class="tamil saved-ta" lang="ta">{item.name_ta}</p>
                <p class="saved-meta">
                  {item.audioUrls.length > 0
                    ? `${item.audioUrls.length} audio file(s) cached`
                    : 'Text guide cached (no audio yet)'}
                </p>
              </div>
              <button
                type="button"
                class="btn-remove"
                aria-label={`Remove ${item.name_en} from saved`}
                onClick={async () => {
                  await removePlaceOffline(item.key);
                  refresh();
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
