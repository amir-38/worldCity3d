export interface CapitalMetric {
  label: string;
  value: string;
}

export interface Capital {
  lat: number;
  lng: number;
  name: string;
  country: string;
  region: string;
  pulse: string;
  signal: string;
  color: string;
  summary: string;
  size: number;
  metrics: CapitalMetric[];
}

export interface SearchSuggestion {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
}

export interface WikiData {
  extract: string;
  description: string;
  thumbnail?: string;
}

export interface DailyForecast {
  maxTemp: number[];
  minTemp: number[];
  time: string[];
  weatherCode: number[];
}

export interface CityWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
  daily: DailyForecast;
  description: string;
  emoji: string;
}

export interface CityMarker extends SearchSuggestion {
  size: number;
  color: string;
  isActive: boolean;
}

export interface FocusTarget {
  lat: number;
  lng: number;
  altitude: number;
}

export interface DossierView {
  name: string;
  country: string;
  region: string;
  pulse: string;
  signal: string;
  color: string;
  summary: string;
  thumbnail?: string;
  metrics: CapitalMetric[];
}
