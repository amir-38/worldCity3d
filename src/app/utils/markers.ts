import { CityMarker, SearchSuggestion } from '../types';

export function toMarker(city: SearchSuggestion, activeId: string): CityMarker {
  const isActive = city.id === activeId;

  return {
    ...city,
    size: isActive ? 0.55 : 0.42,
    color: '#ff1a1a',
    isActive,
  };
}
