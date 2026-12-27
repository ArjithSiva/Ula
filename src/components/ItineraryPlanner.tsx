import { useEffect, useMemo, useState } from 'preact/hooks';
import { useAutoAnimate } from '@formkit/auto-animate/preact';
import ThemedSelect, { type SelectOption } from './ThemedSelect';
import CopyLocationButton from './CopyLocationButton';
import {
  CATEGORY_LABELS,
  CITY_META,
  OFFICIAL_PORTALS,
  type CityId,
  type Place,
  type PlaceCategory,
} from '@/lib/schema';

const CITY_OPTIONS: SelectOption<CityId>[] = [
  { value: 'madurai', label: 'Madurai (மதுரை)' },
  { value: 'thanjavur', label: 'Thanjavur (தஞ்சாவூர்)' },
];

const DAY_OPTIONS: SelectOption[] = [
  { value: '1', label: '1 day' },
  { value: '2', label: '2 days' },
  { value: '3', label: '3 days' },
];

const BUDGET_OPTIONS: SelectOption<BudgetTier>[] = [
  { value: 'budget', label: 'Budget (free stops first)' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'flexible', label: 'Flexible' },
];

function formatStopLocation(stop: PlannedDay['stops'][number]): string {
  const { place } = stop;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${place.coordinates.lat},${place.coordinates.lng}`;
  return `${place.name_en} (${place.name_ta})\nCoordinates: ${place.coordinates.lat.toFixed(4)}, ${place.coordinates.lng.toFixed(4)}\nMaps: ${mapsUrl}`;
}

function formatDayLocations(day: PlannedDay, cityName: string): string {
  const lines = day.stops.map((stop, i) => {
    const p = stop.place;
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${p.coordinates.lat},${p.coordinates.lng}`;
    return `${i + 1}. ${p.name_en} — ${p.coordinates.lat.toFixed(4)}, ${p.coordinates.lng.toFixed(4)}\n   ${mapsUrl}`;
  });
  return `Ula · ${cityName} · ${day.title}\n${lines.join('\n')}\nRoute: ${day.googleMapsDirectionsUrl}`;
}
import {
  applyCustomOrder,
  buildItinerary,
  decodePlanFromQuery,
  encodePlanToQuery,
  type BudgetTier,
  type PlannedDay,
  type TripInput,
} from '@/lib/planner';
import type { ComponentType } from 'preact';

interface MapProps {
  stops: PlannedDay['stops'];
  dayNumber: number;
  activeSlug?: string | null;
  onSelectSlug?: (slug: string) => void;
}

interface Props {
  allPlaces: Place[];
}

const DEFAULT_INPUT: TripInput = {
  city: 'madurai',
  days: 1,
  interests: [],
  budget: 'moderate',
  includeDayTrips: false,
};

export default function ItineraryPlanner({ allPlaces }: Props) {
  const [input, setInput] = useState<TripInput>(DEFAULT_INPUT);
  const [customOrder, setCustomOrder] = useState<string[][] | null>(null);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [MapComponent, setMapComponent] = useState<ComponentType<MapProps> | null>(null);
  const [listRef] = useAutoAnimate<HTMLOListElement>();

  // Hydrate planner state strictly from shareable URL query params (no DB, no logging)
  useEffect(() => {
    const decoded = decodePlanFromQuery(window.location.search);
    setInput(decoded.input);
    setCustomOrder(decoded.customOrder);
    setHydrated(true);
  }, []);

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
    setInput((prev) => ({ ...prev, ...patch }));
  }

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

  async function handleShare() {
    const url = window.location.href;
    const title = `Ula — ${input.days}-day ${CITY_META[input.city].name} itinerary`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setShareStatus('Shared!');
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareStatus('Share link copied to clipboard.');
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
            <label for="plan-city" class="control-label">City</label>
            <ThemedSelect
              id="plan-city"
              label="City"
              value={input.city}
              options={CITY_OPTIONS}
              onChange={(city) => updateInput({ city, interests: [] })}
            />
          </div>

          <div class="control-group">
            <label for="plan-days" class="control-label">Days</label>
            <ThemedSelect
              id="plan-days"
              label="Days"
              value={String(input.days)}
              options={DAY_OPTIONS}
              onChange={(val) => updateInput({ days: Number(val) })}
            />
          </div>

          <div class="control-group">
            <label for="plan-budget" class="control-label">Budget pace</label>
            <ThemedSelect
              id="plan-budget"
              label="Budget pace"
              value={input.budget}
              options={BUDGET_OPTIONS}
              onChange={(budget) => updateInput({ budget })}
            />
          </div>
        </div>

        <fieldset class="interests-fieldset">
          <legend class="control-label">Interests (leave empty for all)</legend>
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
                  {CATEGORY_LABELS[cat]}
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
            <span>Include outskirts day trip (clustered by direction)</span>
          </label>

          <div class="action-buttons">
            {customOrder && (
              <button type="button" class="btn-outline" onClick={resetOrder}>
                Reset order
              </button>
            )}
            <button type="button" class="btn-outline" onClick={handleShare}>
              Share link
            </button>
            <button type="button" class="btn-turmeric" onClick={() => window.print()}>
              Print
            </button>
          </div>
        </div>

        {shareStatus && (
          <p class="share-status" role="status" aria-live="polite">
            {shareStatus}
          </p>
        )}
      </form>

      {/* Budget & notes banner */}
      <section class="summary-banner" aria-label="Plan summary">
        <p class="summary-main">
          <strong>{CITY_META[input.city].name}</strong> · {days.length} day{days.length === 1 ? '' : 's'} ·{' '}
          {days.reduce((sum, d) => sum + d.stops.length, 0)} stops planned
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
          {showMobileMap ? 'Hide Day Map' : `Show Day ${activeDay?.dayNumber ?? 1} Map`}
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
                  Day {day.dayNumber} ({day.stops.length})
                </button>
              ))}
              <button type="button" class="day-swap-btn" onClick={swapDays}>
                Swap days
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
                      {day.zoneSummary === 'day-trip' ? 'Day Trip' : 'Core City'}
                    </span>
                  </header>

                  <div class="feasibility-box">
                    <div class="feasibility-top">
                      <span class={`cover-badge cover-${day.coverability}`}>
                        {day.coverabilityLabel}
                      </span>
                      <span class="feasibility-total">
                        Total day estimate: <strong>{(day.totalTripMinutes / 60).toFixed(1)} hrs</strong>
                      </span>
                      <CopyLocationButton
                        label="Copy itinerary locations"
                        text={formatDayLocations(day, CITY_META[input.city].name)}
                        compact
                      />
                      <a
                        href={day.googleMapsDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="maps-route-btn no-print"
                      >
                        Open route in Google Maps
                      </a>
                    </div>
                    {day.crowdAdvisory && (
                      <p class="crowd-advisory">
                        <strong>Crowd note — Typical (not live):</strong> {day.crowdAdvisory}
                      </p>
                    )}
                    <p class="feasibility-disclaimer">
                      Travel times and road distances are deterministic estimates from straight-line coordinates (×1.35 road factor + buffer), not live traffic.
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
                              <span class="cat-tag">{CATEGORY_LABELS[stop.place.category]}</span>
                              <span class="duration">{stop.place.visit_duration_minutes} min</span>
                            </div>

                            <h3 class="stop-title">
                              <a href={`/places/${stop.place.city}/${stop.place.slug}`}>
                                {stop.place.name_en}
                              </a>
                            </h3>
                            <p class="stop-ta tamil" lang="ta">{stop.place.name_ta}</p>

                            <p class="stop-travel">{stop.approxTravelNote}</p>

                            <div class="stop-badges">
                              <span class={stop.needsVerifyHours ? 'badge-verify' : 'badge-ok'}>
                                {stop.needsVerifyHours ? 'Hours: verify locally' : `Hours: ${stop.place.hours}`}
                              </span>
                              <span class={stop.needsVerifyFee ? 'badge-verify' : 'badge-ok'}>
                                {stop.needsVerifyFee ? 'Fee: verify locally' : `Fee: ${stop.place.entry_fee}`}
                              </span>
                              {stop.place.typical_crowd && (
                                <span class="badge-crowd" title="Typical crowd pattern (not live data)">
                                  {stop.place.typical_crowd.level} crowd · typical
                                </span>
                              )}
                            </div>
                            {stop.place.best_time && (
                              <p class="stop-best-time">
                                <strong>Best time:</strong> {stop.place.best_time}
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
                                  Official
                                </a>
                              )}
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${stop.place.coordinates.lat},${stop.place.coordinates.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                class="mini-btn mini-btn-link"
                              >
                                Maps
                              </a>
                              <CopyLocationButton
                                label="Copy location"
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
                                ↑ Up
                              </button>
                              <button
                                type="button"
                                class="mini-btn"
                                disabled={sIdx === day.stops.length - 1}
                                aria-label={`Move ${stop.place.name_en} later`}
                                onClick={() => moveStop(dIdx, sIdx, 1)}
                              >
                                ↓ Down
                              </button>
                              <button
                                type="button"
                                class="mini-btn mini-btn-danger"
                                disabled={day.stops.length <= 1}
                                aria-label={`Remove ${stop.place.name_en}`}
                                onClick={() => removeStop(dIdx, sIdx)}
                              >
                                Remove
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
            <div class="map-loading">Loading interactive map…</div>
          )}
        </aside>
      </div>

      {/* Collapsible Official Portals & Booking Links hub */}
      <details class="portals-hub no-print">
        <summary>Official Portals &amp; Booking Links ({CITY_META[input.city].name})</summary>
        <p class="portals-hub-note">
          Verified government and official portals. External sites open in a new tab with zero tracking.
          Note: ASI online tickets apply only to ticketed ASI monuments.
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
