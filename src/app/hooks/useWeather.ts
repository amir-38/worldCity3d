import { useEffect, useState } from 'react';

import { getWeather } from '../services/weatherService';
import { CityWeather, SearchSuggestion } from '../types';

export function useWeather(activeCity: SearchSuggestion | null) {
  const [weather, setWeather] = useState<CityWeather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCity) {
      setWeather(null);
      setWeatherError(null);
      return;
    }

    const city = activeCity;
    let ignore = false;

    async function loadWeather() {
      setWeather(null);
      setWeatherLoading(true);
      setWeatherError(null);

      try {
        const result = await getWeather(city.lat, city.lng);
        if (!ignore) {
          setWeather(result);
        }
      } catch (error) {
        if (!ignore) {
          setWeather(null);
          setWeatherError(error instanceof Error ? error.message : 'Unable to fetch weather');
        }
      } finally {
        if (!ignore) {
          setWeatherLoading(false);
        }
      }
    }

    void loadWeather();

    return () => {
      ignore = true;
    };
  }, [activeCity]);

  const resetWeather = () => {
    setWeather(null);
    setWeatherError(null);
  };

  return { weather, weatherLoading, weatherError, resetWeather };
}
