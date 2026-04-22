import { SearchSuggestion, CityMarker } from '../types';

const RECENT_SEARCHES_KEY = 'interactive-globe-recent-searches';

export function loadCachedMarkers(): CityMarker[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as SearchSuggestion[];

    return parsed.slice(0, 5).map((city, index) => ({
      ...city,
      size: index === 0 ? 0.12 : 0.08,
      color: index === 0 ? '#a5f3fc' : '#38bdf8',
      isActive: index === 0,
    }));
  } catch {
    return [];
  }
}

export function saveCachedMarkers(markers: CityMarker[]): void {
  try {
    const cachePayload = markers
      .map(({ id, name, country, lat, lng }) => ({ id, name, country, lat, lng }))
      .slice(0, 5);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(cachePayload));
  } catch (error) {
    console.error('Failed to save to local storage', error);
  }
}
