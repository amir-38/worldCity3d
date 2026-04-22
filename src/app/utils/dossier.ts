import { Capital, DossierView, SearchSuggestion, WikiData } from '../types';

export function buildDossier(
  capital: Capital,
  activeCity: SearchSuggestion | null,
  wikiData: WikiData | null,
): DossierView {
  if (!activeCity) {
    return {
      name: capital.name,
      country: capital.country,
      region: capital.region,
      pulse: capital.pulse,
      signal: capital.signal,
      color: capital.color,
      summary: capital.summary,
      metrics: capital.metrics,
    };
  }

  const fallbackSummary = `Live data streamed for ${activeCity.name}, ${activeCity.country}. Lat: ${activeCity.lat.toFixed(
    2,
  )}, Lng: ${activeCity.lng.toFixed(2)}`;

  return {
    name: activeCity.name,
    country: activeCity.country,
    region: 'Searched Location',
    pulse: wikiData?.description || 'Live feed',
    signal: 'Active',
    color: '#38bdf8',
    summary: wikiData?.extract || fallbackSummary,
    thumbnail: wikiData?.thumbnail,
    metrics: [
      { label: 'Latitude', value: activeCity.lat.toFixed(4) },
      { label: 'Longitude', value: activeCity.lng.toFixed(4) },
    ],
  };
}
