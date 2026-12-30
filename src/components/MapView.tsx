import { useEffect, useRef, useState } from 'preact/hooks';
import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { PlannedStop } from '@/lib/planner';

interface Props {
  stops: PlannedStop[];
  dayNumber: number;
  activeSlug?: string | null;
  onSelectSlug?: (slug: string) => void;
}

const STYLE_LIGHT = 'https://tiles.openfreemap.org/styles/liberty';
const STYLE_DARK = 'https://tiles.openfreemap.org/styles/dark';

function detectDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark') return true;
  if (attr === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function MapView({ stops, dayNumber, activeSlug, onSelectSlug }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const appliedThemeRef = useRef<boolean | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [styleLoaded, setStyleLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(detectDarkTheme);

  // Watch theme changes (header toggle or system preference)
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(detectDarkTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMq = () => setIsDark(detectDarkTheme());
    mq.addEventListener('change', onMq);
    return () => {
      observer.disconnect();
      mq.removeEventListener('change', onMq);
    };
  }, []);

  // Initialize MapLibre v6 once with explicit ES module worker URL
  useEffect(() => {
    let cancelled = false;
    let mapInstance: MapLibreMap | null = null;

    async function init() {
      if (!containerRef.current) return;
      try {
        const maplibregl = await import('maplibre-gl');
        if (cancelled || !containerRef.current) return;

        // Required for maplibre-gl v6 in Vite / Astro ES module builds
        if (typeof maplibregl.setWorkerUrl === 'function') {
          maplibregl.setWorkerUrl(workerUrl);
        }

        const initialDark = detectDarkTheme();
        appliedThemeRef.current = initialDark;

        const firstWithCoords = stops.find((s) => s.place.coordinates !== null)?.place.coordinates;
        const first = firstWithCoords ?? { lat: 9.9195, lng: 78.119 };
        mapInstance = new maplibregl.Map({
          container: containerRef.current,
          style: initialDark ? STYLE_DARK : STYLE_LIGHT,
          center: [first.lng, first.lat],
          zoom: 12,
          cooperativeGestures: true,
          attributionControl: {
            compact: true,
            customAttribution:
              '© <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a>',
          },
        });

        mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

        mapInstance.on('style.load', () => {
          if (!cancelled) {
            setStyleLoaded(true);
            setMapError(null);
          }
        });

        mapInstance.on('load', () => {
          if (!cancelled) {
            setMapReady(true);
            setStyleLoaded(true);
            setMapError(null);
          }
        });

        mapInstance.on('error', (evt) => {
          if (cancelled) return;
          // Ignore minor non-fatal warnings (e.g., optional sprite/glyph misses)
          const msg = evt?.error?.message || '';
          const status = (evt?.error as { status?: number } | undefined)?.status;
          const isFatal =
            status === 404 ||
            status === 403 ||
            /worker|style|failed to fetch/i.test(msg);
          if (isFatal) {
            setMapError(
              'Map tiles could not load right now (check connection). Stop pins and order remain available.',
            );
          }
        });

        mapRef.current = mapInstance;
        setMapReady(true);
      } catch (err) {
        if (!cancelled) {
          console.warn('MapLibre initialization failed:', err);
          setMapError('Interactive map failed to initialize in this browser. Stop order is listed alongside.');
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (mapInstance) {
        mapInstance.remove();
      }
      mapRef.current = null;
      appliedThemeRef.current = null;
      setMapReady(false);
      setStyleLoaded(false);
    };
  }, []);

  // Update basemap style ONLY when theme actually changes after mount
  useEffect(() => {
    const map = mapRef.current;
    if (!map || appliedThemeRef.current === null || appliedThemeRef.current === isDark) return;
    appliedThemeRef.current = isDark;
    setStyleLoaded(false);
    map.setStyle(isDark ? STYLE_DARK : STYLE_LIGHT);
  }, [isDark]);

  // Draw numbered Festival car markers immediately (never blocked on basemap tiles)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    let cancelled = false;
    (async () => {
      const maplibregl = await import('maplibre-gl');
      if (cancelled || !mapRef.current) return;

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      const mappableStops = stops.filter((s) => s.place.coordinates !== null);
      if (mappableStops.length === 0) return;

      const coords: [number, number][] = mappableStops.map((s) => [
        s.place.coordinates!.lng,
        s.place.coordinates!.lat,
      ]);

      mappableStops.forEach((stop, idx) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = `ula-marker ${activeSlug === stop.place.slug ? 'ula-marker-active' : ''}`;
        el.textContent = String(idx + 1);
        el.setAttribute('aria-label', `Stop ${idx + 1}: ${stop.place.name_en}`);

        el.addEventListener('click', () => {
          if (onSelectSlug) onSelectSlug(stop.place.slug);
        });

        const popupHtml = `
          <div class="ula-popup">
            <div class="ula-popup-kicker">Day ${dayNumber} · Stop ${idx + 1}</div>
            <strong>${escapeHtml(stop.place.name_en)}</strong>
            <div class="ula-popup-ta" lang="ta">${escapeHtml(stop.place.name_ta)}</div>
            <div class="ula-popup-meta">${stop.place.visit_duration_minutes} min · ${stop.zone === 'core' ? 'Core city' : 'Outskirts'}</div>
            <a href="/places/${stop.place.city}/${stop.place.slug}">View place details</a>
          </div>
        `;

        const popup = new maplibregl.Popup({ offset: 18, closeButton: true }).setHTML(popupHtml);
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([stop.place.coordinates!.lng, stop.place.coordinates!.lat])
          .setPopup(popup)
          .addTo(map);

        markersRef.current.push(marker);
      });

      if (coords.length === 1) {
        map.flyTo({ center: coords[0], zoom: 13.5, duration: 400 });
      } else {
        const bounds = coords.reduce(
          (b, c) => b.extend(c),
          new maplibregl.LngLatBounds(coords[0], coords[0]),
        );
        map.fitBounds(bounds, { padding: 48, maxZoom: 14.5, duration: 450 });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [stops, dayNumber, mapReady, activeSlug]);

  // Draw dashed straight-line stop order route once style is loaded
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleLoaded) return;

    try {
      if (map.getLayer('ula-route-line')) map.removeLayer('ula-route-line');
      if (map.getSource('ula-route')) map.removeSource('ula-route');
      const mappable = stops.filter((s) => s.place.coordinates !== null);
      if (mappable.length < 2) return;

      const coords: [number, number][] = mappable.map((s) => [
        s.place.coordinates!.lng,
        s.place.coordinates!.lat,
      ]);

      map.addSource('ula-route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: coords,
          },
        },
      });
      map.addLayer({
        id: 'ula-route-line',
        type: 'line',
        source: 'ula-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': isDark ? '#F4B400' : '#4E1F5C',
          'line-width': 3.5,
          'line-dasharray': [2, 2],
          'line-opacity': 0.9,
        },
      });
    } catch {
      // Non-fatal if style reloads mid-update
    }
  }, [stops, styleLoaded, isDark]);

  return (
    <div class="map-shell">
      <div class="map-caption">
        <strong>Day {dayNumber} map</strong>
        <span>Dashed line shows straight-line stop order (not turn-by-turn road routing).</span>
      </div>
      {mapError && (
        <p class="map-error" role="status">
          {mapError}
        </p>
      )}
      <div
        ref={containerRef}
        class="map-canvas"
        role="region"
        aria-label={`Interactive map for Day ${dayNumber}`}
      />
      <p class="map-attrib">
        Basemap by{' '}
        <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">
          OpenFreeMap
        </a>{' '}
        · © OpenMapTiles · Data from{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          OpenStreetMap
        </a>
        .
      </p>
    </div>
  );
}
