export interface SavedPlaceEntry {
  key: string; // `${city}/${slug}`
  city: 'madurai' | 'thanjavur';
  slug: string;
  name_en: string;
  name_ta: string;
  url: string;
  audioUrls: string[];
  savedAt: string;
}

const STORAGE_KEY = 'ula-saved-places-v1';
const SAVED_CACHE_NAME = 'ula-saved-v1';

export function getSavedPlaces(): SavedPlaceEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isPlaceSaved(key: string): boolean {
  return getSavedPlaces().some((item) => item.key === key);
}

function writeSavedPlaces(entries: SavedPlaceEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent('ula-saved-changed'));
  } catch {
    // Ignore quota/storage denial
  }
}

export async function savePlaceOffline(entry: Omit<SavedPlaceEntry, 'savedAt'>): Promise<boolean> {
  const existing = getSavedPlaces().filter((i) => i.key !== entry.key);
  const fullEntry: SavedPlaceEntry = { ...entry, savedAt: new Date().toISOString() };
  writeSavedPlaces([fullEntry, ...existing]);

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(SAVED_CACHE_NAME);
      const targets = [entry.url, ...entry.audioUrls.filter(Boolean)];
      await Promise.all(
        targets.map((url) =>
          fetch(url)
            .then((res) => (res.ok ? cache.put(url, res.clone()) : undefined))
            .catch(() => undefined),
        ),
      );
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function removePlaceOffline(key: string): Promise<void> {
  const list = getSavedPlaces();
  const target = list.find((i) => i.key === key);
  writeSavedPlaces(list.filter((i) => i.key !== key));

  if (target && typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(SAVED_CACHE_NAME);
      await cache.delete(target.url);
      await Promise.all(target.audioUrls.map((u) => cache.delete(u)));
    } catch {
      // Ignore
    }
  }
}

export async function clearAllSavedOffline(): Promise<void> {
  writeSavedPlaces([]);
  if (typeof caches !== 'undefined') {
    try {
      await caches.delete(SAVED_CACHE_NAME);
    } catch {
      // Ignore
    }
  }
}
