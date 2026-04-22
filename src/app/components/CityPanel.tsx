import { panelStyle } from '../globeData';
import { CityWeather, SearchSuggestion } from '../types';

interface CityPanelProps {
  city: SearchSuggestion | null;
  weather: CityWeather | null;
  loading: boolean;
  error: string | null;
  mobile?: boolean;
}

const MAX_FORECAST_DAYS = 5;

const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

export function CityPanel({ city, weather, loading, error, mobile = false }: CityPanelProps) {
  if (!city) {
    return null;
  }

  const wrapperClass = mobile
    ? 'absolute inset-x-4 bottom-20 z-20 rounded-2xl border border-cyan-300/20 bg-gradient-to-b from-slate-950/50 to-cyan-950/30 p-4 backdrop-blur-md lg:hidden'
    : 'w-72 rounded-lg border border-cyan-300/20 bg-gradient-to-b from-slate-950/30 to-cyan-950/16 p-5 backdrop-blur-md transition-all duration-500';

  const temperatureLabel = loading
    ? 'Loading...'
    : weather
      ? `${Math.round(weather.temperature)}°C • ${Math.round(weather.humidity)}%`
      : '--';
  const windLabel = loading ? 'Loading...' : weather ? `${weather.windSpeed.toFixed(1)} m/s` : '--';
  const statusLabel = loading ? 'Syncing...' : weather ? weather.description : error ?? '--';

  const forecastDays = weather?.daily?.time?.slice(0, MAX_FORECAST_DAYS) ?? [];

  return (
    <div className={wrapperClass} style={{ boxShadow: '0 0 40px rgba(0, 212, 255, 0.12)' }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs tracking-widest text-cyan-400/70" style={{ ...panelStyle, fontWeight: 300 }}>
            CITY SIGNAL
          </div>
          <div className="mt-2 text-2xl text-cyan-100" style={{ ...panelStyle, fontWeight: 400 }}>
            {city.name}
          </div>
          <div className="mt-1 text-[11px] uppercase tracking-[0.24em] text-cyan-400/45" style={{ ...panelStyle, fontWeight: 300 }}>
            {city.country}
          </div>
        </div>
        <div
          className="mt-1 h-2.5 w-2.5 rounded-full bg-cyan-300"
          style={{ boxShadow: '0 0 16px rgba(103,232,249,0.8)' }}
          aria-hidden="true"
        ></div>
      </div>
      <p className="mt-4 text-sm leading-6 text-cyan-100/80" style={{ ...panelStyle, fontWeight: 300 }}>
        Live city selection connected to geocoding and weather feeds.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-cyan-400/12 bg-cyan-950/10 px-3 py-3">
          <div className="text-[10px] uppercase tracking-[0.22em] text-cyan-400/45" style={{ ...panelStyle, fontWeight: 300 }}>
            Temp & Humidity
          </div>
          <div className="mt-1 text-sm text-cyan-100/90" style={{ ...panelStyle, fontWeight: 400 }}>
            {temperatureLabel}
          </div>
        </div>
        <div className="rounded-xl border border-cyan-400/12 bg-cyan-950/10 px-3 py-3">
          <div className="text-[10px] uppercase tracking-[0.22em] text-cyan-400/45" style={{ ...panelStyle, fontWeight: 300 }}>
            Wind Speed
          </div>
          <div className="mt-1 text-sm text-cyan-100/90" style={{ ...panelStyle, fontWeight: 400 }}>
            {windLabel}
          </div>
        </div>
        <div className="col-span-2 rounded-xl border border-cyan-400/12 bg-cyan-950/10 px-3 py-3">
          <div className="text-[10px] uppercase tracking-[0.22em] text-cyan-400/45" style={{ ...panelStyle, fontWeight: 300 }}>
            Weather
          </div>
          <div className="mt-1 flex items-center gap-2 text-sm text-cyan-100/90" style={{ ...panelStyle, fontWeight: 400 }}>
            {weather?.emoji && !loading ? (
              <span className="text-xl leading-none" aria-hidden="true">
                {weather.emoji}
              </span>
            ) : null}
            <span className="capitalize">{statusLabel}</span>
          </div>
        </div>
      </div>

      {forecastDays.length > 0 && !loading && !error && (
        <div className="mt-4 rounded-xl border border-cyan-400/12 bg-cyan-950/10 p-3">
          <div className="mb-2 text-[10px] uppercase tracking-[0.22em] text-cyan-400/45" style={{ ...panelStyle, fontWeight: 300 }}>
            {forecastDays.length}-Day Forecast
          </div>
          <div className="space-y-2">
            {forecastDays.map((timeStr, idx) => {
              const maxTemp = weather!.daily.maxTemp[idx] ?? 0;
              const minTemp = weather!.daily.minTemp[idx] ?? 0;

              return (
                <div key={timeStr} className="flex items-center justify-between text-xs text-cyan-100/80">
                  <span className="w-24" style={{ ...panelStyle, fontWeight: 300 }}>
                    {formatDay(timeStr)}
                  </span>
                  <span className="w-16 text-right font-mono" style={{ ...panelStyle, fontWeight: 400 }}>
                    {Math.round(minTemp)}° / {Math.round(maxTemp)}°
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {error && !loading && (
        <div className="mt-3 text-xs uppercase tracking-[0.18em] text-rose-300/75" style={{ ...panelStyle, fontWeight: 300 }}>
          {error}
        </div>
      )}
    </div>
  );
}
