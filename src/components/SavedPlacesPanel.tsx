import { useEffect, useState } from 'preact/hooks';
import { useAutoAnimate } from '@formkit/auto-animate/preact';
import {
  clearAllSavedItineraries,
  clearAllSavedOffline,
  getSavedItineraries,
  getSavedPlaces,
  removeItineraryOffline,
  removePlaceOffline,
  type SavedItineraryEntry,
  type SavedPlaceEntry,
} from '@/lib/offline';

export default function SavedPlacesPanel() {
  const [items, setItems] = useState<SavedPlaceEntry[]>([]);
  const [itineraries, setItineraries] = useState<SavedItineraryEntry[]>([]);
  const [online, setOnline] = useState(true);
  const [listRef] = useAutoAnimate<HTMLUListElement>();
  const [planListRef] = useAutoAnimate<HTMLUListElement>();

  function refresh() {
    setItems(getSavedPlaces());
    setItineraries(getSavedItineraries());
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
            <strong>{itineraries.length}</strong> plan{itineraries.length === 1 ? '' : 's'} &middot;{' '}
            <strong>{items.length}</strong> place{items.length === 1 ? '' : 's'} saved for offline
          </p>
          <p class="saved-net">
            Connection: <strong>{online ? 'Online' : 'Offline mode'}</strong> &middot; Stored only on this device
          </p>
        </div>
        {(items.length > 0 || itineraries.length > 0) && (
          <button
            type="button"
            class="btn-clear"
            onClick={async () => {
              await clearAllSavedOffline();
              clearAllSavedItineraries();
              refresh();
            }}
          >
            Clear all saved
          </button>
        )}
      </div>

      {/* Saved Itineraries */}
      <section class="saved-section" aria-label="Saved itineraries">
        <div class="saved-section-head">
          <h2>Saved Itineraries</h2>
          <a href="/itinerary/" class="saved-link-inline">Open planner</a>
        </div>

        {itineraries.length === 0 ? (
          <div class="saved-empty">
            <h3>No saved itineraries yet</h3>
            <p>
              Build a day plan in Madurai or Thanjavur and tap <strong>Save plan offline</strong>.
              Your route and every stop page in that plan will stay available offline.
            </p>
            <a href="/itinerary/" class="saved-cta">Plan a trip</a>
          </div>
        ) : (
          <ul ref={planListRef} class="saved-list">
            {itineraries.map((plan) => (
              <li key={plan.id} class="saved-card saved-plan-card">
                <div class="saved-card-body">
                  <span class="saved-city">{plan.city} &middot; {plan.days} day{plan.days === 1 ? '' : 's'}</span>
                  <h3>
                    <a href={plan.url}>{plan.title}</a>
                  </h3>
                  <p class="saved-meta">
                    {plan.stopCount} stop{plan.stopCount === 1 ? '' : 's'} cached for offline reading
                  </p>
                  <div class="saved-plan-stops">
                    {plan.stops.map((stop) => (
                      <a key={`${plan.id}-${stop.slug}`} href={stop.url} class="saved-stop-chip">
                        D{stop.dayNumber}: {stop.name_en}
                      </a>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  class="btn-remove"
                  aria-label={`Remove ${plan.title} from saved`}
                  onClick={() => {
                    removeItineraryOffline(plan.id);
                    refresh();
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Saved Individual Places */}
      <section class="saved-section" aria-label="Saved places">
        <div class="saved-section-head">
          <h2>Saved Places</h2>
          <a href="/districts/" class="saved-link-inline">Browse districts</a>
        </div>

        {items.length === 0 ? (
          <div class="saved-empty">
            <h3>No saved places yet</h3>
            <p>
              Open any place page in Madurai or Thanjavur and tap <strong>Save for offline</strong>.
              Opened stop pages are also cached automatically as you browse.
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
                  <p class="saved-meta">Pinned offline guide (text only)</p>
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
      </section>
    </div>
  );
}
