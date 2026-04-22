import { Search } from 'lucide-react';

import { panelStyle } from '../globeData';
import { SearchSuggestion } from '../types';

interface SearchInputProps {
  query: string;
  suggestions: SearchSuggestion[];
  recentSearches: SearchSuggestion[];
  isFocused: boolean;
  loading: boolean;
  error: string | null;
  onQueryChange: (value: string) => void;
  onSelect: (city: SearchSuggestion) => void;
  onSubmit: () => void;
  onFocusChange: (focused: boolean) => void;
}

export function SearchInput({
  query,
  suggestions,
  recentSearches,
  isFocused,
  loading,
  error,
  onQueryChange,
  onSelect,
  onSubmit,
  onFocusChange,
}: SearchInputProps) {
  const hasQuery = query.trim().length > 0;
  const items = hasQuery ? suggestions : recentSearches;
  const isOpen = isFocused || hasQuery;

  return (
    <div className="pointer-events-auto relative w-full max-w-sm lg:absolute lg:left-1/2 lg:top-1/2 lg:w-[24rem] lg:-translate-x-1/2 lg:-translate-y-1/2 xl:w-[28rem]">
      <div
        className={`rounded-2xl border px-4 py-3 backdrop-blur-xl transition-all ${
          isOpen
            ? 'border-cyan-300/35 bg-cyan-950/22 shadow-[0_0_40px_rgba(0,212,255,0.12)]'
            : 'border-cyan-400/15 bg-slate-950/40 lg:bg-slate-950/18'
        }`}
      >
        <label className="flex items-center gap-3">
          <Search className="size-4 text-cyan-300/70" strokeWidth={1.7} aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => onFocusChange(true)}
            onBlur={() => window.setTimeout(() => onFocusChange(false), 120)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSubmit();
              }
            }}
            placeholder="Search city..."
            aria-label="Search a city"
            className="w-full bg-transparent text-sm text-cyan-100 placeholder:text-cyan-400/35 focus:outline-none"
            style={{ ...panelStyle, fontWeight: 300 }}
          />
        </label>
      </div>

      {isOpen && (
        <div
          className="absolute left-0 top-full mt-3 w-full max-h-72 space-y-1 overflow-y-auto rounded-2xl border border-cyan-300/35 bg-cyan-950/22 px-2 py-2 shadow-[0_0_40px_rgba(0,212,255,0.12)] backdrop-blur-xl"
          role="listbox"
        >
          {loading && (
            <div className="px-3 py-2 text-xs uppercase tracking-[0.2em] text-cyan-400/35" style={{ ...panelStyle, fontWeight: 300 }}>
              Fetching cities...
            </div>
          )}
          {!loading && error && (
            <div className="px-3 py-2 text-xs uppercase tracking-[0.2em] text-rose-300/70" style={{ ...panelStyle, fontWeight: 300 }}>
              {error}
            </div>
          )}
          {!loading && !error && items.length === 0 && (
            <div className="px-3 py-2 text-xs uppercase tracking-[0.2em] text-cyan-400/35" style={{ ...panelStyle, fontWeight: 300 }}>
              {hasQuery ? 'No city match' : 'Start typing to search'}
            </div>
          )}
          {!loading &&
            !error &&
            items.map((city) => (
              <button
                type="button"
                key={city.id}
                role="option"
                aria-selected="false"
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-cyan-400/10"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(city);
                }}
              >
                <div>
                  <div className="text-sm text-cyan-100" style={{ ...panelStyle, fontWeight: 400 }}>
                    {city.name}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-cyan-400/45" style={{ ...panelStyle, fontWeight: 300 }}>
                    {city.country}
                  </div>
                </div>
                <div className="h-2 w-2 rounded-full bg-cyan-300/75" style={{ boxShadow: '0 0 14px rgba(103, 232, 249, 0.5)' }}></div>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
