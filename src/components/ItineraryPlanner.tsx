import { useEffect, useMemo, useState } from 'preact/hooks';
import { useAutoAnimate } from '@formkit/auto-animate/preact';
import ThemedSelect, { type SelectOption } from './ThemedSelect';
import SearchableSelect, { type SearchableOption } from './SearchableSelect';
import CopyLocationButton from './CopyLocationButton';
import { saveItineraryOffline } from '@/lib/offline';
import { getUiLang, subscribeUiLang, t, tCat, type UiLang } from '@/lib/i18n';
import {
  getCityMeta,
  OFFICIAL_PORTALS,
  type CityArrival,
  type CityFestivals,
  type CityId,
  type PlaceCategory,
  type PlannerPlace,
} from '@/lib/schema';
import {
  applyCustomOrder,
  buildItinerary,
  decodePlanFromQuery,
  encodePlanToQuery,
  START_HUBS,
  type BudgetTier,
  type PlannedDay,
  type TripInput,
} from '@/lib/planner';
import type { ComponentType } from 'preact';

function getStopMapsUrl(place: PlannerPlace): string {
  if (place.coordinates) {
    return `https://www.google.com/maps/search/?api=1&query=${place.coordinates.lat},${place.coordinates.lng}`;
  }
  const cityName = getCityMeta(place.city).name;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name_en}, ${cityName}, Tamil Nadu`)}`;
}

function formatStopLocation(stop: PlannedDay['stops'][number]): string {
  const { place } = stop;
  const mapsUrl = getStopMapsUrl(place);
  if (place.coordinates) {
    return `${place.name_en} (${place.name_ta})\nCoordinates: ${place.coordinates.lat.toFixed(4)}, ${place.coordinates.lng.toFixed(4)}\nMaps: ${mapsUrl}`;
  }
  return `${place.name_en} (${place.name_ta})\nMap pin: verify locally\nMaps: ${mapsUrl}`;
}

function formatDayLocations(day: PlannedDay, cityName: string): string {
  const lines = day.stops.map((stop, i) => {
    const p = stop.place;
    const mapsUrl = getStopMapsUrl(p);
    const coordLabel = p.coordinates
      ? `${p.coordinates.lat.toFixed(4)}, ${p.coordinates.lng.toFixed(4)}`
      : 'Map pin: verify locally';
    return `${i + 1}. ${p.name_en} — ${coordLabel}\n   ${mapsUrl}`;
  });
  return `Ula · ${cityName} · ${day.title}\n${lines.join('\n')}\nRoute: ${day.googleMapsDirectionsUrl}`;
}

interface EligibleCity {
  slug: CityId;
  name_en: string;
  name_ta: string;
}

interface MapProps {
  stops: PlannedDay['stops'];
  dayNumber: number;
  activeSlug?: string | null;
  onSelectSlug?: (slug: string) => void;
}

interface Props {
  allPlaces: PlannerPlace[];
  eligibleCities: EligibleCity[];
  arrivals: Record<string, CityArrival>;
  festivals: Record<string, CityFestivals>;
  districtOptions: SearchableOption[];
}

const DEFAULT_INPUT: TripInput = {
  city: 'madurai',
  days: 1,
  interests: [],
  budget: 'moderate',
  includeDayTrips: false,
  startHub: 'center',
};

interface WeatherState {
  status: 'idle' | 'loading' | 'ready' | 'error' | 'offline';
  maxTempC?: number;
  rainProbPct?: number;
  date?: string;
}

export default function ItineraryPlanner({
  allPlaces,
  eligibleCities,
  arrivals,
  festivals,
  districtOptions,
}: Props) {
  const eligibleSlugs = useMemo(
    () => eligibleCities.map((c) => c.slug),
    [eligibleCities],
  );
  const cityOptions = useMemo<SelectOption<CityId>[]>(
    () =>
      eligibleCities.map((c) => ({
        value: c.slug,
        label: `${c.name_en} (${c.name_ta})`,
      })),
    [eligibleCities],
  );

  const [input, setInput] = useState<TripInput>({
    ...DEFAULT_INPUT,
    city: eligibleSlugs[0] ?? 'madurai',
  });
  const [customOrder, setCustomOrder] = useState<string[][] | null>(null);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [weather, setWeather] = useState<WeatherState>({ status: 'idle' });
  const [hydrated, setHydrated] = useState(false);
  const [uiLang, setUiLang] = useState<UiLang>('en');
  const [MapComponent, setMapComponent] = useState<ComponentType<MapProps> | null>(null);
  const [listRef] = useAutoAnimate<HTMLOListElement>();

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

  const dayOptions = useMemo<SelectOption[]>(
    () => [
      { value: '1', label: t('planner.day_1', uiLang) },
      { value: '2', label: t('planner.day_2', uiLang) },
      { value: '3', label: t('planner.day_3', uiLang) },
    ],
    [uiLang],
  );

  const budgetOptions = useMemo<SelectOption<BudgetTier>[]>(
    () => [
      { value: 'budget', label: t('planner.budget_budget', uiLang) },
      { value: 'moderate', label: t('planner.budget_moderate', uiLang) },
      { value: 'flexible', label: t('planner.budget_flexible', uiLang) },
    ],
    [uiLang],
  );

  // Hydrate planner state strictly from shareable URL query params (no DB, no logging)
  useEffect(() => {
    const decoded = decodePlanFromQuery(window.location.search, eligibleSlugs);
    setInput(decoded.input);
    setCustomOrder(decoded.customOrder);
    setHydrated(true);
  }, [eligibleSlugs]);

  // Lazy-load MapLibre MapView chunk so other pages never download MapLibre
  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    import('./MapView').then((mod) => {
      if (active) setMapComponent(() => mod.default);
    });
    return () => {
      active = false;
    };
  }, [hydrated]);

  const cityPlaces = useMemo(
    () => allPlaces.filter((p) => p.city === input.city),
    [allPlaces, input.city],
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(cityPlaces.map((p) => p.category))).sort(),
    [cityPlaces],
  );

  const basePlan = useMemo(
    () => buildItinerary(cityPlaces, input),
    [cityPlaces, input],
  );

  const days = useMemo(
    () => applyCustomOrder(basePlan, customOrder, cityPlaces),
    [basePlan, customOrder, cityPlaces],
  );

  // Sync URL query params cleanly (client-side history.replaceState)
  useEffect(() => {
    if (!hydrated) return;
    const qs = encodePlanToQuery(input, customOrder ?? undefined);
    const nextUrl = `${window.location.pathname}${qs}`;
    if (window.location.search !== qs) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [input, customOrder, hydrated]);

  // Keep selected day index within bounds
  const safeDayIdx = Math.min(selectedDayIdx, Math.max(0, days.length - 1));
  const activeDay = days[safeDayIdx] ?? null;

  function updateInput(patch: Partial<TripInput>) {
    setCustomOrder(null);
    setSelectedDayIdx(0);
    setActiveSlug(null);
    setShareStatus(null);
    if (patch.city && patch.city !== input.city) {
      setWeather({ status: 'idle' });
    }
    setInput((prev) => ({ ...prev, ...patch }));
  }

  const activeCityMeta = useMemo(() => {
    const match = eligibleCities.find((c) => c.slug === input.city);
    return getCityMeta(input.city, match);
  }, [eligibleCities, input.city]);

  async function handleCheckWeather() {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setWeather({ status: 'offline' });
      return;
    }
    const configuredHubs = START_HUBS[input.city];
    const firstPlaceCoords = cityPlaces.find((p) => p.coordinates !== null)?.coordinates;
    const center = configuredHubs?.[0] ?? firstPlaceCoords;
    if (!center) {
      setWeather({ status: 'error' });
      return;
    }
    setWeather({ status: 'loading' });
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${center.lat}&longitude=${center.lng}&daily=temperature_2m_max,precipitation_probability_max&forecast_days=1&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP error');
      const data = await res.json();
      const maxTempC = data?.daily?.temperature_2m_max?.[0];
      const rainProbPct = data?.daily?.precipitation_probability_max?.[0];
      const date = data?.daily?.time?.[0];
      if (typeof maxTempC !== 'number') throw new Error('Missing temp');
      setWeather({ status: 'ready', maxTempC, rainProbPct, date });
    } catch {
      setWeather({ status: 'error' });
    }
  }

  const startHubs = START_HUBS[input.city] ?? [{ id: 'center', label: 'City Center', lat: 0, lng: 0 }];
  const startHubOptions: SelectOption[] = startHubs.map((h) => ({
    value: h.id,
    label: h.label,
  }));
  const cityArrival = arrivals[input.city];
  const cityFestivals = festivals[input.city];

  function toggleInterest(cat: PlaceCategory) {
    setCustomOrder(null);
    setSelectedDayIdx(0);
    setShareStatus(null);
    setInput((prev) => {
      const exists = prev.interests.includes(cat);
      return {
        ...prev,
        interests: exists ? prev.interests.filter((c) => c !== cat) : [...prev.interests, cat],
      };
    });
  }

  function getMutableOrder(): string[][] {
    return days.map((d) => d.stops.map((s) => s.place.slug));
  }

  function moveStop(dayIdx: number, stopIdx: number, dir: -1 | 1) {
    const order = getMutableOrder();
    const target = stopIdx + dir;
    if (!order[dayIdx] || target < 0 || target >= order[dayIdx].length) return;
    const temp = order[dayIdx][stopIdx];
    order[dayIdx][stopIdx] = order[dayIdx][target];
    order[dayIdx][target] = temp;
    setCustomOrder(order);
  }

  function removeStop(dayIdx: number, stopIdx: number) {
    const order = getMutableOrder();
    if (!order[dayIdx] || order[dayIdx].length <= 1) return;
    order[dayIdx].splice(stopIdx, 1);
    setCustomOrder(order);
  }

  function swapDays() {
    if (days.length < 2) return;
    const order = getMutableOrder();
    const nextIdx = (safeDayIdx + 1) % order.length;
    const temp = order[safeDayIdx];
    order[safeDayIdx] = order[nextIdx];
    order[nextIdx] = temp;
    setCustomOrder(order);
    setSelectedDayIdx(nextIdx);
  }

  function resetOrder() {
    setCustomOrder(null);
    setShareStatus(null);
  }

  async function handleSavePlanOffline() {
    setSavingPlan(true);
    setShareStatus(null);
    const qs = encodePlanToQuery(input, customOrder ?? undefined);
    const stops = days.flatMap((d) =>
      d.stops.map((s) => ({
        slug: s.place.slug,
        name_en: s.place.name_en,
        name_ta: s.place.name_ta,
        url: `/places/${s.place.city}/${s.place.slug}/`,
        dayNumber: d.dayNumber,
      })),
    );
    const cached = await saveItineraryOffline({
      id: `${input.city}:${qs}`,
      title: `${activeCityMeta.name} — ${days.length}-day plan`,
      city: input.city,
      days: days.length,
      startHub: input.startHub,
      query: qs,
      url: `/itinerary/${qs}`,
      stopCount: stops.length,
      stops,
    });
    setSavingPlan(false);
    setShareStatus(
      cached
        ? `Plan saved offline with ${stops.length} stop page${stops.length === 1 ? '' : 's'}. Find it in Saved.`
        : 'Plan saved to this device (browser cache unavailable).',
    );
  }

  async function handleShare() {
    const url = window.location.href;
    const title = `Ula — ${input.days}-day ${activeCityMeta.name} itinerary`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setShareStatus(t('planner.share_done', uiLang));
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareStatus(t('planner.share_copied', uiLang));
    } catch {
      // Fallback prompt if clipboard denied
      setShareStatus(`Copy this link: ${url}`);
    }
  }

  return (
    <div class="planner-root">
      {/* Controls form */}
      <form
        class="planner-controls no-print"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Trip planner controls"
      >
        <div class="control-grid">
          <div class="control-group">
            <label for="plan-city" class="control-label">{t('planner.city', uiLang)}</label>
            <ThemedSelect
              id="plan-city"
              label={t('planner.city', uiLang)}
              value={input.city}
              options={cityOptions}
              onChange={(city) => updateInput({ city, interests: [], startHub: 'center' })}
            />
          </div>

          <div class="control-group">
            <label for="plan-start" class="control-label">{t('planner.start_near', uiLang)}</label>
            <ThemedSelect
              id="plan-start"
              label={t('planner.start_near', uiLang)}
              value={input.startHub}
              options={startHubOptions}
              onChange={(startHub) => updateInput({ startHub })}
            />
          </div>

          <div class="control-group">
            <label for="plan-days" class="control-label">{t('planner.days', uiLang)}</label>
            <ThemedSelect
              id="plan-days"
              label={t('planner.days', uiLang)}
              value={String(input.days)}
              options={dayOptions}
              onChange={(val) => updateInput({ days: Number(val) })}
            />
          </div>

          <div class="control-group">
            <label for="plan-budget" class="control-label">{t('planner.budget_pace', uiLang)}</label>
            <ThemedSelect
              id="plan-budget"
              label={t('planner.budget_pace', uiLang)}
              value={input.budget}
              options={budgetOptions}
              onChange={(budget) => updateInput({ budget })}
            />
          </div>
        </div>

        <fieldset class="interests-fieldset">
          <legend class="control-label">{t('planner.interests', uiLang)}</legend>
          <div class="chip-row">
            {availableCategories.map((cat) => {
              const active = input.interests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  class={`chip ${active ? 'chip-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => toggleInterest(cat)}
                >
                  {tCat(cat, uiLang)}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div class="controls-bottom">
          <label class="toggle-row">
            <input
              type="checkbox"
              checked={input.includeDayTrips}
              onChange={(e) =>
                updateInput({
                  includeDayTrips: (e.currentTarget as HTMLInputElement).checked,
                })
              }
            />
            <span>{t('planner.include_day_trips', uiLang)}</span>
          </label>

          <div class="action-buttons">
            {customOrder && (
              <button type="button" class="btn-outline" onClick={resetOrder}>
                {t('planner.reset_order', uiLang)}
              </button>
            )}
            <button type="button" class="btn-outline" onClick={handleCheckWeather}>
              {weather.status === 'loading' ? t('planner.checking_weather', uiLang) : t('planner.check_weather', uiLang)}
            </button>
            <button
              type="button"
              class="btn-outline"
              disabled={savingPlan || days.length === 0}
              onClick={handleSavePlanOffline}
            >
              {savingPlan ? t('planner.saving_plan', uiLang) : t('planner.save_plan', uiLang)}
            </button>
            <button type="button" class="btn-outline" onClick={handleShare}>
              {t('planner.share_link', uiLang)}
            </button>
            <button type="button" class="btn-turmeric" onClick={() => window.print()}>
              {t('planner.print', uiLang)}
            </button>
          </div>
        </div>

        <div class="district-jump-row">
          <span class="control-label">{t('planner.other_district', uiLang)}</span>
          <SearchableSelect
            id="planner-district-jump"
            label={t('planner.other_district', uiLang)}
            placeholder={t('planner.jump_placeholder', uiLang)}
            value={input.city}
            options={districtOptions}
            onChange={(slug) => {
              if (eligibleSlugs.includes(slug)) {
                updateInput({ city: slug, interests: [], startHub: 'center' });
              } else {
                window.location.href = `/districts/${slug}/`;
              }
            }}
          />
        </div>

        {weather.status === 'ready' && (
          <p class="weather-status" role="status">
            <strong>{weather.date} — {activeCityMeta.name}:</strong>{' '}
            {weather.maxTempC?.toFixed(0)}°C · Rain {weather.rainProbPct ?? '—'}%{' '}
            <span class="weather-src">{t('planner.weather_src', uiLang)}</span>
          </p>
        )}
        {weather.status === 'offline' && (
          <p class="weather-status" role="status">{t('planner.weather_offline', uiLang)}</p>
        )}
        {weather.status === 'error' && (
          <p class="weather-status" role="status">{t('planner.weather_error', uiLang)}</p>
        )}

        {shareStatus && (
          <p class="share-status" role="status" aria-live="polite">
            {shareStatus}
          </p>
        )}
      </form>

      {/* Budget & notes banner */}
      <section class="summary-banner" aria-label="Plan summary">
        <p class="summary-main">
          <strong>{activeCityMeta.name}</strong> · {days.length} {days.length === 1 ? t('planner.day', uiLang) : t('planner.days', uiLang)} ·{' '}
          {days.reduce((sum, d) => sum + d.stops.length, 0)} {t('planner.stops_planned', uiLang)}
        </p>
        <p class="summary-sub">{basePlan.budgetSummary}</p>
        {basePlan.notes.length > 0 && (
          <ul class="summary-notes">
            {basePlan.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </section>

      {/* Mobile map toggle */}
      <div class="mobile-map-toggle no-print">
        <button
          type="button"
          class="btn-purple-full"
          aria-expanded={showMobileMap}
          onClick={() => setShowMobileMap((v) => !v)}
        >
          {showMobileMap ? t('planner.hide_map', uiLang) : `${t('planner.show_map', uiLang)} (${activeDay?.dayNumber ?? 1})`}
        </button>
      </div>

      {/* Main split workspace: Stacked tiers left, sticky MapLibre right on desktop */}
      <div class="split-layout">
        <div class="tiers-col">
          {/* Day tabs */}
          {days.length > 1 && (
            <div class="day-tabs no-print" role="tablist" aria-label="Itinerary days">
              {days.map((day, idx) => (
                <button
                  key={day.dayNumber}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeDayIdx}
                  class={`day-tab ${idx === safeDayIdx ? 'day-tab-active' : ''}`}
                  onClick={() => {
                    setSelectedDayIdx(idx);
                    setActiveSlug(null);
                  }}
                >
                  {t('planner.day', uiLang)} {day.dayNumber} ({day.stops.length})
                </button>
              ))}
              <button type="button" class="day-swap-btn" onClick={swapDays}>
                {t('planner.swap_days', uiLang)}
              </button>
            </div>
          )}

          {/* Stacked-tier itinerary view (prints all days cleanly!) */}
          <div class="days-stack">
            {days.map((day, dIdx) => {
              const isSelected = dIdx === safeDayIdx;
              return (
                <section
                  key={`day-${day.dayNumber}`}
                  class={`day-block ${isSelected ? 'day-block-active' : 'day-block-inactive'}`}
                >
                  <header class="day-tier-header">
                    <div>
                      <h2>{day.title}</h2>
                      <p class="day-tier-meta">
                        {day.totalVisitMinutes} min visit + ~{day.estTravelMinutes} min travel (est.) ·{' '}
                        ~{day.approxSpanKm.toFixed(1)} km straight-line (~{day.approxRoadKm.toFixed(1)} km road est.)
                      </p>
                    </div>
                    <span class={`zone-badge ${day.zoneSummary === 'day-trip' ? 'zone-outskirts' : 'zone-core'}`}>
                      {day.zoneSummary === 'day-trip' ? t('planner.day_trip', uiLang) : t('planner.core_city', uiLang)}
                    </span>
                  </header>

                  <div class="feasibility-box">
                    <div class="feasibility-top">
                      <span class={`cover-badge cover-${day.coverability}`}>
                        {day.coverabilityLabel}
                      </span>
                      <span class="feasibility-total">
                        {t('planner.total_estimate', uiLang)} <strong>{(day.totalTripMinutes / 60).toFixed(1)} hrs</strong>
                      </span>
                      <CopyLocationButton
                        label={t('planner.copy_itinerary', uiLang)}
                        text={formatDayLocations(day, activeCityMeta.name)}
                        compact
                      />
                      <a
                        href={day.googleMapsDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="maps-route-btn no-print"
                      >
                        {t('planner.open_route', uiLang)}
                      </a>
                    </div>
                    {day.crowdAdvisory && (
                      <p class="crowd-advisory">
                        <strong>{t('planner.crowd_note', uiLang)}</strong> {day.crowdAdvisory}
                      </p>
                    )}
                    <p class="feasibility-disclaimer">
                      {t('planner.feasibility_disclaimer', uiLang)}
                    </p>
                  </div>

                  <ol ref={isSelected ? listRef : undefined} class="route-tier-list">
                    {day.stops.map((stop, sIdx) => {
                      const isActive = activeSlug === stop.place.slug;
                      return (
                        <li
                          key={stop.place.slug}
                          class={`route-tier-card ${isActive ? 'route-tier-active' : ''}`}
                          onMouseEnter={() => setActiveSlug(stop.place.slug)}
                        >
                          <div class="stop-rail" aria-hidden="true">
                            <span class="stop-num">{sIdx + 1}</span>
                            {sIdx < day.stops.length - 1 && <span class="stop-line" />}
                          </div>

                          <div class="stop-body">
                            <div class="stop-top">
                              <span class={`slot-tag slot-${stop.timeSlot}`}>
                                {stop.timeSlot === 'morning'
                                  ? t('planner.slot_morning', uiLang)
                                  : stop.timeSlot === 'midday-indoor'
                                    ? t('planner.slot_midday_indoor', uiLang)
                                    : t('planner.slot_evening', uiLang)}
                              </span>
                              <span class="duration">{stop.place.visit_duration_minutes} {t('common.min', uiLang)}</span>
                            </div>

                            <h3 class="stop-title">
                              <a href={`/places/${stop.place.city}/${stop.place.slug}`}>
                                {uiLang === 'ta' ? stop.place.name_ta : stop.place.name_en}
                              </a>
                            </h3>
                            <p class={`stop-ta ${uiLang === 'ta' ? '' : 'tamil'}`} lang={uiLang === 'ta' ? 'en' : 'ta'}>
                              {uiLang === 'ta' ? stop.place.name_en : stop.place.name_ta}
                            </p>

                            <p class="stop-travel">{stop.approxTravelNote}</p>

                            <div class="stop-badges">
                              <span class={stop.needsVerifyHours ? 'badge-verify' : 'badge-ok'}>
                                {stop.needsVerifyHours ? t('planner.hours_verify', uiLang) : `${t('planner.hours_prefix', uiLang)} ${stop.place.hours}`}
                              </span>
                              <span class={stop.needsVerifyFee ? 'badge-verify' : 'badge-ok'}>
                                {stop.needsVerifyFee ? t('planner.fee_verify', uiLang) : `${t('planner.fee_prefix', uiLang)} ${stop.place.entry_fee}`}
                              </span>
                              {stop.place.typical_crowd && (
                                <span class="badge-crowd" title="Typical crowd pattern (not live data)">
                                  {stop.place.typical_crowd.level} {t('planner.crowd_typical', uiLang)}
                                </span>
                              )}
                            </div>
                            {stop.place.best_time && (
                              <p class="stop-best-time">
                                <strong>{t('planner.best_time_label', uiLang)}</strong> {stop.place.best_time}
                              </p>
                            )}

                            <div class="stop-actions no-print">
                              {stop.place.official_url && (
                                <a
                                  href={stop.place.official_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  class="mini-btn mini-btn-link"
                                >
                                  {t('common.official', uiLang)}
                                </a>
                              )}
                              <a
                                href={getStopMapsUrl(stop.place)}
                                target="_blank"
                                rel="noopener noreferrer"
                                class="mini-btn mini-btn-link"
                              >
                                {t('common.maps', uiLang)}
                              </a>
                              <CopyLocationButton
                                text={formatStopLocation(stop)}
                                compact
                              />
                              <button
                                type="button"
                                class="mini-btn"
                                disabled={sIdx === 0}
                                aria-label={`Move ${stop.place.name_en} earlier`}
                                onClick={() => moveStop(dIdx, sIdx, -1)}
                              >
                                {t('planner.move_up', uiLang)}
                              </button>
                              <button
                                type="button"
                                class="mini-btn"
                                disabled={sIdx === day.stops.length - 1}
                                aria-label={`Move ${stop.place.name_en} later`}
                                onClick={() => moveStop(dIdx, sIdx, 1)}
                              >
                                {t('planner.move_down', uiLang)}
                              </button>
                              <button
                                type="button"
                                class="mini-btn mini-btn-danger"
                                disabled={day.stops.length <= 1}
                                aria-label={`Remove ${stop.place.name_en}`}
                                onClick={() => removeStop(dIdx, sIdx)}
                              >
                                {t('common.remove', uiLang)}
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
        </div>

        <aside class={`map-col no-print ${showMobileMap ? 'map-col-open' : ''}`}>
          {activeDay && MapComponent ? (
            <MapComponent
              stops={activeDay.stops}
              dayNumber={activeDay.dayNumber}
              activeSlug={activeSlug}
              onSelectSlug={setActiveSlug}
            />
          ) : (
            <div class="map-loading">{t('planner.map_loading', uiLang)}</div>
          )}
        </aside>
      </div>

      {/* Practical Arrival, Know Before You Go & Festival Notes */}
      {(cityArrival || cityFestivals) && (
        <section class="extras-grid no-print" aria-label="Practical trip tips">
          {cityArrival && (
            <div class="extra-panel">
              <h3>{t('planner.arrival_title', uiLang)} ({activeCityMeta.name})</h3>
              <ul class="extra-list">
                {cityArrival.hubs.map((h) => (
                  <li key={h.id}>
                    <strong>{h.label}:</strong> {h.note}
                  </li>
                ))}
                {cityArrival.transit_notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <div class="extra-links">
                <a href="https://www.irctc.co.in/" target="_blank" rel="noopener noreferrer">IRCTC Trains</a>
                <a href="https://www.tnstc.in/OTRSOnline/" target="_blank" rel="noopener noreferrer">TNSTC Buses</a>
              </div>
            </div>
          )}

          {cityArrival && (
            <div class="extra-panel">
              <h3>{t('planner.checklist_title', uiLang)}</h3>
              <ul class="extra-list">
                {cityArrival.checklist.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {cityFestivals && (
            <div class="extra-panel extra-panel-wide">
              <h3>{t('planner.festivals_title', uiLang)}</h3>
              <ul class="extra-list">
                {cityFestivals.items.map((f) => (
                  <li key={f.name}>
                    <strong>{f.name}</strong> ({f.window}) — {f.impact}{' '}
                    <a href={f.source} target="_blank" rel="noopener noreferrer">{t('common.source', uiLang)}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Collapsible Official Portals & Booking Links hub */}
      <details class="portals-hub no-print">
        <summary>{t('planner.portals_summary', uiLang)} ({activeCityMeta.name})</summary>
        <p class="portals-hub-note">
          {t('planner.portals_note', uiLang)}
        </p>
        <ul class="portals-hub-grid">
          {OFFICIAL_PORTALS.filter((p) => p.scope === 'all' || p.scope === input.city).map((portal) => (
            <li key={portal.url} class="portal-hub-card">
              <a href={portal.url} target="_blank" rel="noopener noreferrer">
                {portal.label}
              </a>
              <p>{portal.description}</p>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
