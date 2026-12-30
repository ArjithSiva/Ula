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
import { getUiLang, subscribeUiLang, t, type UiLang } from '@/lib/i18n';

export default function SavedPlacesPanel() {
  const [items, setItems] = useState<SavedPlaceEntry[]>([]);
  const [itineraries, setItineraries] = useState<SavedItineraryEntry[]>([]);
  const [online, setOnline] = useState(true);
  const [uiLang, setUiLang] = useState<UiLang>('en');
  const [listRef] = useAutoAnimate<HTMLUListElement>();
  const [planListRef] = useAutoAnimate<HTMLUListElement>();

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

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
            <strong>{itineraries.length}</strong> {itineraries.length === 1 ? t('saved.plan_word', uiLang) : t('saved.plans_word', uiLang)} &middot;{' '}
            <strong>{items.length}</strong> {items.length === 1 ? t('saved.place_word', uiLang) : t('saved.places_word', uiLang)} {t('saved.saved_suffix', uiLang)}
          </p>
          <p class="saved-net">
            {t('saved.connection', uiLang)} <strong>{online ? t('saved.online', uiLang) : t('saved.offline', uiLang)}</strong> &middot; {t('saved.device_only', uiLang)}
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
            {t('saved.clear_all', uiLang)}
          </button>
        )}
      </div>

      {/* Saved Itineraries */}
      <section class="saved-section" aria-label="Saved itineraries">
        <div class="saved-section-head">
          <h2>{t('saved.itineraries_title', uiLang)}</h2>
          <a href="/itinerary/" class="saved-link-inline">{t('saved.open_planner', uiLang)}</a>
        </div>

        {itineraries.length === 0 ? (
          <div class="saved-empty">
            <h3>{t('saved.empty_plans_title', uiLang)}</h3>
            <p>{t('saved.empty_plans_desc', uiLang)}</p>
            <a href="/itinerary/" class="saved-cta">{t('saved.plan_trip', uiLang)}</a>
          </div>
        ) : (
          <ul ref={planListRef} class="saved-list">
            {itineraries.map((plan) => (
              <li key={plan.id} class="saved-card saved-plan-card">
                <div class="saved-card-body">
                  <span class="saved-city">{plan.city} &middot; {plan.days} {plan.days === 1 ? t('planner.day', uiLang) : t('planner.days', uiLang)}</span>
                  <h3>
                    <a href={plan.url}>{plan.title}</a>
                  </h3>
                  <p class="saved-meta">
                    {plan.stopCount} {t('saved.stops_cached', uiLang)}
                  </p>
                  <div class="saved-plan-stops">
                    {plan.stops.map((stop) => (
                      <a key={`${plan.id}-${stop.slug}`} href={stop.url} class="saved-stop-chip">
                        D{stop.dayNumber}: {uiLang === 'ta' ? stop.name_ta : stop.name_en}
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
                  {t('common.remove', uiLang)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Saved Individual Places */}
      <section class="saved-section" aria-label="Saved places">
        <div class="saved-section-head">
          <h2>{t('saved.places_title', uiLang)}</h2>
          <a href="/districts/" class="saved-link-inline">{t('saved.browse_districts', uiLang)}</a>
        </div>

        {items.length === 0 ? (
          <div class="saved-empty">
            <h3>{t('saved.empty_places_title', uiLang)}</h3>
            <p>{t('saved.empty_places_desc', uiLang)}</p>
            <a href="/" class="saved-cta">{t('saved.browse_places', uiLang)}</a>
          </div>
        ) : (
          <ul ref={listRef} class="saved-list">
            {items.map((item) => (
              <li key={item.key} class="saved-card">
                <div class="saved-card-body">
                  <span class="saved-city">{item.city}</span>
                  <h3>
                    <a href={item.url}>{uiLang === 'ta' ? item.name_ta : item.name_en}</a>
                  </h3>
                  <p class={`saved-ta ${uiLang === 'ta' ? '' : 'tamil'}`} lang={uiLang === 'ta' ? 'en' : 'ta'}>
                    {uiLang === 'ta' ? item.name_en : item.name_ta}
                  </p>
                  <p class="saved-meta">{t('saved.pinned_meta', uiLang)}</p>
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
                  {t('common.remove', uiLang)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
