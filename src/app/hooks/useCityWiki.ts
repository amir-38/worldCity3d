import { useEffect, useState } from 'react';

import { getCityWiki } from '../services/wikipediaService';
import { SearchSuggestion, WikiData } from '../types';

export function useCityWiki(activeCity: SearchSuggestion | null) {
  const [wikiData, setWikiData] = useState<WikiData | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCity) {
      setWikiData(null);
      setWikiError(null);
      return;
    }

    const city = activeCity;
    let ignore = false;

    async function loadWiki() {
      setWikiData(null);
      setWikiLoading(true);
      setWikiError(null);

      try {
        const result = await getCityWiki(city.name);
        if (!ignore) {
          setWikiData(result);
        }
      } catch {
        if (!ignore) {
          setWikiError('Failed to load wiki data');
        }
      } finally {
        if (!ignore) {
          setWikiLoading(false);
        }
      }
    }

    void loadWiki();

    return () => {
      ignore = true;
    };
  }, [activeCity]);

  const resetWiki = () => {
    setWikiData(null);
    setWikiError(null);
  };

  return { wikiData, wikiLoading, wikiError, resetWiki };
}
