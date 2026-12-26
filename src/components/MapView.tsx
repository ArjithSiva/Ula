import { useEffect, useRef, useState } from 'preact/hooks';
import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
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

export default function MapView({ stops, dayNumber, activeSlug, onSelectSlug }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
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

  // Initialize MapLibre once
  useEffect(() => {
    let cancelled = false;
    let mapInstance: MapLibreMap | null = null;

    async function init() {
      if (!containerRef.current) return;
      try {
        const maplibregl = await import('maplibre-gl');
        if (cancelled || !containerRef.current) return;

        const first = stops[0]?.place.coordinates ?? { lat: 9.9195, lng: 78.119 };
        mapInstance = new maplibregl.Map({
          container: containerRef.current,
          style: isDark ? STYLE_DARK : STYLE_LIGHT,
          center: [first.lng, first.lat],
          zoom: 12,
          // Prevent map from trapping vertical page scroll on mobile/desktop
          cooperativeGestures: true,
          attributionControl: {
            compact: true,
            customAttribution: '© <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a>',
          },
        });

        mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        mapInstance.on('load', () => {
          if (!cancelled) setMapReady(true);
        });
        mapInstance.on('error', () => {
          if (!cancelled) {
            setMapError('Map tiles could not load right now (check connection). Stop order is still listed alongside.');
          }
        });

        mapRef.current = mapInstance;
      } catch {
        if (!cancelled) {
          setMapError('Interactive map failed to initialize in this browser.');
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
      setMapReady(false);
    };
  }, []);

  // Update basemap style when theme toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    setMapReady(false);
    map.setStyle(isDark ? STYLE_DARK : STYLE_LIGHT);
    const onStyleLoad = () => setMapReady(true);
    map.once('style.load', onStyleLoad);
    return () => {
      map.off('style.load', onStyleLoad);
    };
  }, [isDark]);

  // Draw numbered markers + straight-line approximate route whenever stops/theme/ready change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    let cancelled = false;
    (async () => {
      const maplibregl = await import('maplibre-gl');
      if (cancelled || !mapRef.current) return;

      // Clear previous markers
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      // Remove existing route source/layer if present
      if (map.getLayer('ula-route-line')) map.removeLayer('ula-route-line');
      if (map.getSource('ula-route')) map.removeSource('ula-route');

      if (stops.length === 0) return;

      const coords: [number, number][] = stops.map((s) => [
        s.place.coordinates.lng,
        s.place.coordinates.lat,
      ]);

      // Add straight-line order connector
      if (coords.length >= 2) {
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
      }

      // Add numbered Festival car markers
      stops.forEach((stop, idx) => {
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
            <strong>${stop.place.name_en}</strong>
            <div class="ula-popup-ta" lang="ta">${stop.place.name_ta}</div>
            <div class="ula-popup-meta">${stop.place.visit_duration_minutes} min · ${stop.zone === 'core' ? 'Core city' : 'Outskirts'}</div>
            <a href="/places/${stop.place.city}/${stop.place.slug}">View place details →</a>
          </div>
        `;

        const popup = new maplibregl.Popup({ offset: 18, closeButton: true }).setHTML(popupHtml);
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([stop.place.coordinates.lng, stop.place.coordinates.lat])
          .setPopup(popup)
          .addTo(map);

        markersRef.current.push(marker);
      });

      // Fit bounds neatly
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
  }, [stops, dayNumber, mapReady, isDark, activeSlug]);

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
