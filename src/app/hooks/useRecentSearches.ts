import { useEffect, useMemo, useState } from 'react';

import { CityMarker, SearchSuggestion } from '../types';
import { toMarker } from '../utils/markers';
import { loadCachedMarkers, saveCachedMarkers } from '../utils/storage';

const RECENT_LIMIT = 5;

const markerToSuggestion = (marker: CityMarker): SearchSuggestion => ({
  id: marker.id,
  name: marker.name,
  country: marker.country,
  lat: marker.lat,
  lng: marker.lng,
});

export function useRecentSearches() {
  const [markers, setMarkers] = useState<CityMarker[]>(() => loadCachedMarkers());
  const [activeCity, setActiveCity] = useState<SearchSuggestion | null>(() => {
    const first = markers[0];
    return first ? markerToSuggestion(first) : null;
  });

  const recentSearches = useMemo(() => markers.map(markerToSuggestion), [markers]);

  useEffect(() => {
    saveCachedMarkers(markers);
  }, [markers]);

  const addCityToRecent = (city: SearchSuggestion) => {
    setActiveCity(city);

    setMarkers((current) => {
      const deduped = [city, ...current].filter(
        (item, index, array) => array.findIndex((candidate) => candidate.id === item.id) === index,
      );

      return deduped.slice(0, RECENT_LIMIT).map((item) => toMarker(item, city.id));
    });
  };

  const selectMarker = (city: SearchSuggestion) => {
    setActiveCity(city);
    setMarkers((current) => current.map((item) => toMarker(item, city.id)));
  };

  return {
    markers,
    activeCity,
    recentSearches,
    addCityToRecent,
    selectMarker,
  };
}
