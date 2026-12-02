import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CloudOff, RefreshCw } from 'lucide-react';
import { CurrentWeatherHero } from './components/CurrentWeatherHero';
import { DashboardSkeleton } from './components/DashboardSkeleton';
import { PrecipitationChart } from './components/PrecipitationChart';
import { RecommendationsPanel } from './components/RecommendationsPanel';
import { SearchBar } from './components/SearchBar';
import { SevenDayForecast } from './components/SevenDayForecast';
import { TemperatureTrendChart } from './components/TemperatureTrendChart';
import {
  CityNotFoundError,
  fetchForecastForLocation,
  searchCities,
} from './services/openMeteo';
import type {
  GeocodingLocation,
  TemperatureUnit,
  WeatherDataset,
} from './types/weather';
import { buildWeatherRecommendations } from './utils/recommendations';

interface ErrorState {
  type: 'not_found' | 'network';
  message: string;
  query?: string;
}

const DEFAULT_CITY = 'London';

export default function App() {
  const [unit, setUnit] = useState<TemperatureUnit>('C');
  const [weatherData, setWeatherData] = useState<WeatherDataset | null>(null);
  const [candidateLocations, setCandidateLocations] = useState<
    GeocodingLocation[]
  >([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<ErrorState | null>(null);
  const [lastAttemptedAction, setLastAttemptedAction] = useState<{
    type: 'search' | 'location';
    query?: string;
    location?: GeocodingLocation;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const loadForecastForLocation = useCallback(
    async (
      location: GeocodingLocation,
      candidates: GeocodingLocation[],
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);
      setLastAttemptedAction({ type: 'location', location });

      try {
        const dataset = await fetchForecastForLocation(
          location,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setWeatherData(dataset);
          setCandidateLocations(candidates);
          setIsLoading(false);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to retrieve forecast data. Please check your connection.';
        setError({ type: 'network', message });
        setIsLoading(false);
      }
    },
    [],
  );

  const handleCitySearch = useCallback(
    async (cityQuery: string) => {
      const trimmed = cityQuery.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);
      setLastAttemptedAction({ type: 'search', query: trimmed });

      try {
        const matches = await searchCities(trimmed, controller.signal);
        const primary = matches[0];
        const dataset = await fetchForecastForLocation(
          primary,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setCandidateLocations(matches);
          setWeatherData(dataset);
          setIsLoading(false);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof CityNotFoundError) {
          setError({
            type: 'not_found',
            message: `No location matched "${trimmed}". Please verify the city name or try a nearby major city.`,
            query: trimmed,
          });
        } else {
          const message =
            err instanceof Error
              ? err.message
              : 'Network error while contacting Open-Meteo. Please try again.';
          setError({ type: 'network', message });
        }
        setIsLoading(false);
      }
    },
    [],
  );

  const handleSelectCandidate = useCallback(
    (location: GeocodingLocation) => {
      loadForecastForLocation(location, candidateLocations);
    },
    [candidateLocations, loadForecastForLocation],
  );

  const handleRetry = useCallback(() => {
    if (!lastAttemptedAction) {
      handleCitySearch(DEFAULT_CITY);
      return;
    }
    if (lastAttemptedAction.type === 'search' && lastAttemptedAction.query) {
      handleCitySearch(lastAttemptedAction.query);
    } else if (
      lastAttemptedAction.type === 'location' &&
      lastAttemptedAction.location
    ) {
      loadForecastForLocation(lastAttemptedAction.location, candidateLocations);
    }
  }, [
    candidateLocations,
    handleCitySearch,
    lastAttemptedAction,
    loadForecastForLocation,
  ]);

  useEffect(() => {
    handleCitySearch(DEFAULT_CITY);
    return () => {
      abortRef.current?.abort();
    };
  }, [handleCitySearch]);

  const recommendations = useMemo(() => {
    if (!weatherData) return [];
    return buildWeatherRecommendations(weatherData, unit);
  }, [weatherData, unit]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
          >
            Weather Intelligence Dashboard
          </a>

          <nav
            aria-label="Dashboard sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#trends"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Trends
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              7-Day Forecast
            </a>
            <a
              href="#recommendations"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Recommendations
            </a>
          </nav>

          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg shrink-0"
          >
            <button
              type="button"
              onClick={() => setUnit('C')}
              aria-pressed={unit === 'C'}
              className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                unit === 'C'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => setUnit('F')}
              aria-pressed={unit === 'F'}
              className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                unit === 'F'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <SearchBar
          onSearch={handleCitySearch}
          onQuickCity={handleCitySearch}
          onSelectLocation={handleSelectCandidate}
          isLoading={isLoading}
          candidateLocations={candidateLocations}
          selectedLocationId={weatherData?.location.id}
        />

        {error && (
          <div
            role="alert"
            className="bg-white border border-rose-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              {error.type === 'not_found' ? (
                <AlertCircle
                  className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <CloudOff
                  className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div>
                <h2 className="text-sm font-semibold text-rose-900">
                  {error.type === 'not_found'
                    ? 'City not found'
                    : 'Weather data unavailable'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{error.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {error.type === 'network' && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
              {weatherData && (
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        )}

        {isLoading ? (
          <DashboardSkeleton />
        ) : weatherData ? (
          <div className="space-y-6">
            <CurrentWeatherHero dataset={weatherData} unit={unit} />

            <section
              id="trends"
              aria-label="Temperature and precipitation charts"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <TemperatureTrendChart daily={weatherData.daily} unit={unit} />
              <PrecipitationChart daily={weatherData.daily} />
            </section>

            <SevenDayForecast daily={weatherData.daily} unit={unit} />

            <RecommendationsPanel
              recommendations={recommendations}
              cityName={weatherData.location.name}
            />
          </div>
        ) : null}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <p>
            Forecast and geocoding data provided by public Open-Meteo APIs.
          </p>
          {weatherData && (
            <p className="font-mono tabular-nums">
              Observation time: {weatherData.current.time.replace('T', ' ')}{' '}
              {weatherData.timezoneAbbreviation}
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
