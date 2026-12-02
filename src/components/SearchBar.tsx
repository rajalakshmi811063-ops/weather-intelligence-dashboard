import { FormEvent, useState } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import type { GeocodingLocation } from '../types/weather';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onSelectLocation: (location: GeocodingLocation) => void;
  isLoading: boolean;
  candidateLocations: GeocodingLocation[];
  selectedLocationId?: number;
  onQuickCity: (cityName: string) => void;
}

const PRESET_CITIES = [
  'London',
  'Chennai',
  'New York',
  'Tokyo',
  'Sydney',
  'Reykjavik',
];

export function SearchBar({
  onSearch,
  onSelectLocation,
  isLoading,
  candidateLocations,
  selectedLocationId,
  onQuickCity,
}: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }
    onSearch(trimmed);
  };

  const handleQuickSelect = (city: string) => {
    setQuery(city);
    onQuickCity(city);
  };

  return (
    <section
      aria-label="City search"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="city-search-input" className="sr-only">
            Search city by name
          </label>
          <input
            id="city-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any city worldwide (e.g. Paris, Seattle, Mumbai)..."
            autoComplete="off"
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 transition-colors"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search text"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || query.trim().length === 0}
          className="min-h-[44px] px-5 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Searching</span>
            </>
          ) : (
            <span>Search Weather</span>
          )}
        </button>
      </form>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-2 gap-y-2">
        <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
          Quick cities:
        </span>
        {PRESET_CITIES.map((city) => (
          <button
            key={city}
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickSelect(city)}
            className="min-h-[36px] px-3 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 hover:text-slate-900 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            {city}
          </button>
        ))}
      </div>

      {candidateLocations.length > 1 && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Multiple matching locations found — select one to inspect:
          </p>
          <div className="flex flex-wrap gap-2">
            {candidateLocations.slice(0, 5).map((loc) => {
              const isSelected = loc.id === selectedLocationId;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className={`min-h-[38px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isSelected
                      ? 'bg-sky-50 border-sky-600 text-sky-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
                  <span>
                    {loc.name}
                    {loc.admin1 ? `, ${loc.admin1}` : ''}
                    {` · ${loc.country}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
