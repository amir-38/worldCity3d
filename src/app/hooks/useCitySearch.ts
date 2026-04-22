import { useEffect, useState } from 'react';

import { fetchCitySuggestions } from '../services/geocodeService';
import { SearchSuggestion } from '../types';
import { useDebounce } from './useDebounce';

export function useCitySearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const debouncedQuery = useDebounce(searchQuery.trim(), 300);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    let ignore = false;

    async function search() {
      setIsSearching(true);
      setSearchError(null);

      try {
        const results = await fetchCitySuggestions(debouncedQuery);
        if (!ignore) {
          setSuggestions(results);
        }
      } catch (error) {
        if (!ignore) {
          setSuggestions([]);
          setSearchError(error instanceof Error ? error.message : 'Unable to fetch city suggestions');
        }
      } finally {
        if (!ignore) {
          setIsSearching(false);
        }
      }
    }

    void search();

    return () => {
      ignore = true;
    };
  }, [debouncedQuery]);

  const resetSearch = () => {
    setSearchQuery('');
    setSuggestions([]);
    setIsSearchFocused(false);
  };

  return {
    searchQuery,
    setSearchQuery,
    suggestions,
    searchError,
    isSearching,
    isSearchFocused,
    setIsSearchFocused,
    resetSearch,
  };
}
