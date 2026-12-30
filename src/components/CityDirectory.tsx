import { useEffect, useState } from 'preact/hooks';
import { useAutoAnimate } from '@formkit/auto-animate/preact';
import CopyLocationButton from './CopyLocationButton';
import { getCityMeta, type CityId, type Place, type PlaceCategory } from '@/lib/schema';
import { getUiLang, subscribeUiLang, t, tCat, type UiLang } from '@/lib/i18n';

interface Props {
  city: CityId;
  places: Place[];
}

function buildMapsUrl(place: Place): string {
  if (place.coordinates) {
    return `https://www.google.com/maps/search/?api=1&query=${place.coordinates.lat},${place.coordinates.lng}`;
  }
  const cityName = getCityMeta(place.city).name;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name_en}, ${cityName}, Tamil Nadu`)}`;
}

function buildCopyText(place: Place): string {
  const mapsUrl = buildMapsUrl(place);
  if (place.coordinates) {
    return `${place.name_en} (${place.name_ta})\nCoordinates: ${place.coordinates.lat.toFixed(4)}, ${place.coordinates.lng.toFixed(4)}\nMaps: ${mapsUrl}`;
  }
  return `${place.name_en} (${place.name_ta})\nMap pin: verify locally\nMaps: ${mapsUrl}`;
}

export default function CityDirectory({ city, places }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | PlaceCategory>('all');
  const [uiLang, setUiLang] = useState<UiLang>('en');
  const [listRef] = useAutoAnimate<HTMLUListElement>();

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

  const categories = Array.from(new Set(places.map((p) => p.category))).sort();
  const visible =
    selectedCategory === 'all'
      ? places
      : places.filter((p) => p.category === selectedCategory);

  return (
    <div class="directory">
      <div class="filter-bar no-print" role="group" aria-label={`Filter ${city} places by category`}>
        <button
          type="button"
          class={`chip ${selectedCategory === 'all' ? 'chip-active' : ''}`}
          aria-pressed={selectedCategory === 'all'}
          onClick={() => setSelectedCategory('all')}
        >
          {t('common.all', uiLang)} ({places.length})
        </button>
        {categories.map((cat) => {
          const count = places.filter((p) => p.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              class={`chip ${selectedCategory === cat ? 'chip-active' : ''}`}
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            >
              {tCat(cat, uiLang)} ({count})
            </button>
          );
        })}
      </div>

      <ul ref={listRef} class="tier-list">
        {visible.map((place) => {
          const verifyFlag =
            place.hours.toLowerCase().includes('verify locally') ||
            place.entry_fee.toLowerCase().includes('verify locally');
          const mapsUrl = buildMapsUrl(place);
          return (
            <li key={place.slug} class="tier-card">
              <a href={`/places/${place.city}/${place.slug}`} class="card-link">
                <div class="card-top">
                  <span class="cat-tag">{tCat(place.category, uiLang)}</span>
                  <span class="duration">{place.visit_duration_minutes} {t('common.min', uiLang)}</span>
                </div>
                <h3 class="card-title">{uiLang === 'ta' ? place.name_ta : place.name_en}</h3>
                <p class={`card-ta ${uiLang === 'ta' ? '' : 'tamil'}`} lang={uiLang === 'ta' ? 'en' : 'ta'}>
                  {uiLang === 'ta' ? place.name_en : place.name_ta}
                </p>
                <div class="card-meta">
                  <span class={verifyFlag ? 'badge-verify' : 'badge-ok'}>
                    {verifyFlag ? t('common.verify_locally', uiLang) : t('common.hours_listed', uiLang)}
                  </span>
                  {place.typical_crowd && (
                    <span class="crowd-chip" title="Typical crowd pattern (not live data)">
                      {place.typical_crowd.level} {t('planner.crowd_typical', uiLang)}
                    </span>
                  )}
                </div>
              </a>
              <div class="card-actions-bar no-print">
                {place.official_url && (
                  <a
                    href={place.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="card-mini-link"
                  >
                    {t('common.official', uiLang)}
                  </a>
                )}
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="card-mini-link"
                >
                  {t('common.maps', uiLang)}
                </a>
                <CopyLocationButton
                  text={buildCopyText(place)}
                  compact
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
