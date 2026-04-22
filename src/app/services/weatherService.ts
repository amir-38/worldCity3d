import { CityWeather } from '../types';

const WEATHER_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

export function wmoToDescription(code: number): { text: string; emoji: string } {
  if (code === 0) return { text: 'Clear sky', emoji: '☀️' };
  if (code === 1) return { text: 'Mainly clear', emoji: '🌤️' };
  if (code === 2) return { text: 'Partly cloudy', emoji: '⛅' };
  if (code === 3) return { text: 'Overcast', emoji: '☁️' };
  if (code === 45 || code === 48) return { text: 'Fog', emoji: '🌫️' };
  if (code >= 51 && code <= 55) return { text: 'Drizzle', emoji: '🌧️' };
  if (code >= 56 && code <= 57) return { text: 'Freezing Drizzle', emoji: '❄️' };
  if (code >= 61 && code <= 65) return { text: 'Rain', emoji: '🌧️' };
  if (code >= 66 && code <= 67) return { text: 'Freezing Rain', emoji: '🌨️' };
  if (code >= 71 && code <= 77) return { text: 'Snow fall', emoji: '🌨️' };
  if (code >= 80 && code <= 82) return { text: 'Rain showers', emoji: '🌦️' };
  if (code >= 85 && code <= 86) return { text: 'Snow showers', emoji: '🌨️' };
  if (code >= 95 && code <= 99) return { text: 'Thunderstorm', emoji: '⛈️' };
  
  return { text: 'Unknown', emoji: '❓' };
}

export async function getWeather(lat: number, lon: number): Promise<CityWeather> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code',
    timezone: 'auto',
    forecast_days: '5',
  });

  let response: Response;
  try {
    response = await fetch(`${WEATHER_ENDPOINT}?${params.toString()}`);
  } catch {
    throw new Error('Network error or unable to fetch weather');
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch weather: ${response.status}`);
  }

  const data = await response.json();

  if (!data.current || !data.daily) {
    throw new Error('Invalid weather data received');
  }

  const weatherCode = data.current.weather_code ?? 0;
  const currentDesc = wmoToDescription(weatherCode);

  return {
    temperature: data.current.temperature_2m ?? 0,
    humidity: data.current.relative_humidity_2m ?? 0,
    windSpeed: data.current.wind_speed_10m ?? 0,
    weatherCode,
    isDay: data.current.is_day === 1,
    description: currentDesc.text,
    emoji: currentDesc.emoji,
    daily: {
      maxTemp: data.daily.temperature_2m_max ?? [],
      minTemp: data.daily.temperature_2m_min ?? [],
      time: data.daily.time ?? [],
      weatherCode: data.daily.weather_code ?? [],
    },
  };
}
