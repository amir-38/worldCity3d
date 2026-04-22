import { useMemo, useState } from 'react';

import { CityPanel } from './components/CityPanel';
import { DossierPanel } from './components/DossierPanel';
import { GlobeView } from './components/GlobeView';
import { StatusPanel } from './components/SidePanels';
import { SearchInput } from './components/SearchInput';
import { capitals, panelStyle } from './globeData';
import { useCitySearch } from './hooks/useCitySearch';
import { useCityWiki } from './hooks/useCityWiki';
import { useRecentSearches } from './hooks/useRecentSearches';
import { useWeather } from './hooks/useWeather';
import { Capital, CityMarker, FocusTarget, SearchSuggestion } from './types';
import { buildDossier } from './utils/dossier';

const DEFAULT_ALTITUDE = 2.2;
const CAPITAL_ALTITUDE = 1.7;
const CITY_ALTITUDE = 1.15;

const DEFAULT_CAPITAL: Capital = {
  lat: 20,
  lng: 0,
  name: '',
  country: '',
  region: '',
  pulse: '',
  signal: '',
  color: '#22d3ee',
  summary: '',
  size: 0,
  metrics: [],
};

export default function App() {
  const [selectedCapital, setSelectedCapital] = useState<Capital>(DEFAULT_CAPITAL);
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>({
    lat: 20,
    lng: 0,
    altitude: DEFAULT_ALTITUDE,
  });

  const {
    searchQuery,
    setSearchQuery,
    suggestions,
    searchError,
    isSearching,
    isSearchFocused,
    setIsSearchFocused,
    resetSearch,
  } = useCitySearch();

  const { markers, activeCity, recentSearches, addCityToRecent, selectMarker } = useRecentSearches();
  const { weather, weatherLoading, weatherError, resetWeather } = useWeather(activeCity);
  const { wikiData, resetWiki } = useCityWiki(activeCity);

  const dossier = useMemo(
    () => buildDossier(selectedCapital, activeCity, wikiData),
    [selectedCapital, activeCity, wikiData],
  );

  const selectCapital = (capital: Capital) => {
    setSelectedCapital(capital);
    setFocusTarget({ lat: capital.lat, lng: capital.lng, altitude: CAPITAL_ALTITUDE });
  };

  const selectCity = (city: SearchSuggestion) => {
    addCityToRecent(city);
    resetWeather();
    resetWiki();
    resetSearch();
    setFocusTarget({ lat: city.lat, lng: city.lng, altitude: CITY_ALTITUDE });
  };

  const handleMarkerClick = (city: CityMarker) => {
    selectMarker(city);
    resetWeather();
    resetWiki();
  };

  const handleSearchSubmit = () => {
    if (suggestions.length > 0) {
      selectCity(suggestions[0]);
    }
  };

  const toggleAutoRotate = () => setIsAutoRotate((current) => !current);

  return (
    <div className="relative size-full overflow-hidden bg-gradient-to-b from-[#0a0a1a] via-[#0f0f2e] to-[#000000]">
      <GlobeView
        markers={markers}
        selectedCapital={selectedCapital}
        focusTarget={focusTarget}
        isAutoRotate={isAutoRotate}
        onCapitalSelect={selectCapital}
        onMarkerClick={handleMarkerClick}
      />

      <nav className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 py-4 md:px-12 md:py-8">
        <div
          className="pointer-events-auto shrink-0 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-lg tracking-widest text-transparent md:text-2xl"
          style={{ ...panelStyle, fontWeight: 300, letterSpacing: '0.15em' }}
        >
          World Cities
        </div>

        <SearchInput
          query={searchQuery}
          suggestions={suggestions}
          recentSearches={recentSearches}
          isFocused={isSearchFocused}
          loading={isSearching}
          error={searchError}
          onQueryChange={setSearchQuery}
          onSelect={selectCity}
          onSubmit={handleSearchSubmit}
          onFocusChange={setIsSearchFocused}
        />

        <div className="pointer-events-auto hidden shrink-0 gap-8 md:flex">
          <NavLink label="EXPLORE" />
          <NavLink label="CAPITALS" />
          <NavLink label="DATA" />
          <RotateButton isAutoRotate={isAutoRotate} onClick={toggleAutoRotate} variant="desktop" />
        </div>

        <RotateButton
          isAutoRotate={isAutoRotate}
          onClick={toggleAutoRotate}
          variant="mobile"
        />
      </nav>

      <CityPanel
        city={activeCity}
        weather={weather}
        loading={weatherLoading}
        error={weatherError}
        mobile
      />

      <DossierPanel dossier={dossier} isSearchedCity={Boolean(activeCity)} capital={selectedCapital} />

      <div className="absolute right-4 top-[7.5rem] z-20 hidden space-y-6 lg:right-8 lg:top-1/2 lg:block lg:w-72 lg:-translate-y-1/2">
        <StatusPanel
          capitalsCount={capitals.length}
          markersCount={markers.length}
          activeCityName={activeCity?.name ?? null}
        />
        <CityPanel
          city={activeCity}
          weather={weather}
          loading={weatherLoading}
          error={weatherError}
        />
      </div>


      <div className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 text-center md:block">
        <div
          className="text-xs tracking-widest text-cyan-400/40"
          style={{ ...panelStyle, fontWeight: 300 }}
        >
          DRAG TO ROTATE • SCROLL TO ZOOM • SEARCH A CITY TO DEPLOY A LIVE MARKER
        </div>
      </div>
    </div>
  );
}

function NavLink({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="text-sm tracking-wide text-cyan-400/80 transition-colors hover:text-cyan-400"
      style={{ ...panelStyle, fontWeight: 300 }}
    >
      {label}
    </button>
  );
}

function RotateButton({
  isAutoRotate,
  onClick,
  variant,
}: {
  isAutoRotate: boolean;
  onClick: () => void;
  variant: 'desktop' | 'mobile';
}) {
  const base =
    variant === 'desktop'
      ? 'rounded-full border px-4 py-2 text-xs tracking-[0.22em] transition-all'
      : 'pointer-events-auto shrink-0 rounded-full border px-3 py-2 text-[10px] tracking-[0.22em] transition-all md:hidden';
  const tone = isAutoRotate
    ? 'border-cyan-300/40 bg-cyan-400/12 text-cyan-200'
    : 'border-cyan-400/20 bg-cyan-950/10 text-cyan-400/60';

  return (
    <button
      type="button"
      className={`${base} ${tone}`}
      onClick={onClick}
      aria-pressed={isAutoRotate}
      aria-label={isAutoRotate ? 'Auto rotate on, tap to disable' : 'Auto rotate off, tap to enable'}
      style={{ ...panelStyle, fontWeight: 400 }}
    >
      {variant === 'desktop' ? 'AUTO ROTATE ' : 'ROTATE '}
      {isAutoRotate ? 'ON' : 'OFF'}
    </button>
  );
}
