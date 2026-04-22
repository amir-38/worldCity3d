import { SearchSuggestion } from '../types';

const OPENCAGE_ENDPOINT = 'https://api.opencagedata.com/geocode/v1/json';

export async function fetchCitySuggestions(query: string): Promise<SearchSuggestion[]> {
  const apiKey = import.meta.env.VITE_OPENCAGE_API_KEY;

  if (!apiKey) {
    throw new Error('Missing VITE_OPENCAGE_API_KEY');
  }

  const params = new URLSearchParams({
    q: query,
    key: apiKey,
    limit: '6',
    no_annotations: '1',
    language: 'en',
  });

  const response = await fetch(`${OPENCAGE_ENDPOINT}?${params.toString()}`);

  if (!response.ok) {
    throw new Error('Failed to fetch city suggestions');
  }

  const data = await response.json();

  return (data.results ?? [])
    .map((result: any, index: number) => ({
      id: `${result.geometry?.lat ?? '0'}-${result.geometry?.lng ?? '0'}-${index}`,
      name:
        result.components?.city ??
        result.components?.town ??
        result.components?.village ??
        result.components?.municipality ??
        result.components?.county ??
        result.formatted?.split(',')[0] ??
        query,
      country: result.components?.country ?? 'Unknown',
      lat: result.geometry?.lat ?? 0,
      lng: result.geometry?.lng ?? 0,
    }))
    .filter((city: SearchSuggestion) => Number.isFinite(city.lat) && Number.isFinite(city.lng));
}
