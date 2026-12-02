import type {
  CurrentWeather,
  DailyForecastItem,
  GeocodingLocation,
  WeatherDataset,
} from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 12000;
const MAX_TRANSIENT_RETRIES = 2;

export class CityNotFoundError extends Error {
  constructor(cityQuery: string) {
    super(`City not found for "${cityQuery}".`);
    this.name = 'CityNotFoundError';
  }
}

interface RawGeocodingResult {
  id?: unknown;
  name?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  country?: unknown;
  country_code?: unknown;
  admin1?: unknown;
  timezone?: unknown;
  elevation?: unknown;
}

interface RawOpenMeteoError {
  error?: boolean;
  reason?: string;
}

interface RawGeocodingResponse extends RawOpenMeteoError {
  results?: RawGeocodingResult[];
}

interface RawForecastResponse extends RawOpenMeteoError {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  timezone_abbreviation?: string;
  current?: {
    time?: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    is_day?: number;
    precipitation?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    surface_pressure?: number;
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    apparent_temperature_max?: number[];
    apparent_temperature_min?: number[];
    precipitation_sum?: number[];
    precipitation_probability_max?: Array<number | null>;
    wind_speed_10m_max?: number[];
    uv_index_max?: number[];
  };
}

function isValidCoordinate(lat: unknown, lon: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90 &&
    typeof lon === 'number' &&
    Number.isFinite(lon) &&
    lon >= -180 &&
    lon <= 180
  );
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function fetchJsonWithRetry<T extends RawOpenMeteoError>(
  url: string,
  serviceLabel: string,
  externalSignal?: AbortSignal,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_TRANSIENT_RETRIES; attempt++) {
    if (externalSignal?.aborted) {
      throw new DOMException('Request aborted', 'AbortError');
    }

    const attemptController = new AbortController();
    let timedOut = false;

    const timeoutId = setTimeout(() => {
      timedOut = true;
      attemptController.abort();
    }, REQUEST_TIMEOUT_MS);

    const onExternalAbort = () => {
      attemptController.abort();
    };
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

    try {
      const response = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        signal: attemptController.signal,
      });

      clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);

      let payload: T | null = null;
      try {
        payload = (await response.json()) as T;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const apiReason =
          payload && typeof payload.reason === 'string' && payload.reason.trim()
            ? payload.reason.trim()
            : `HTTP ${response.status} ${response.statusText || ''}`.trim();

        const isRetryableStatus =
          response.status === 429 || response.status >= 500;

        if (isRetryableStatus && attempt < MAX_TRANSIENT_RETRIES) {
          await sleep(350 * (attempt + 1), externalSignal);
          continue;
        }

        throw new Error(
          `${serviceLabel} returned an error (HTTP ${response.status}): ${apiReason}.`,
        );
      }

      if (!payload || typeof payload !== 'object') {
        throw new Error(`${serviceLabel} returned an empty or invalid JSON response.`);
      }

      if (payload.error === true) {
        throw new Error(
          typeof payload.reason === 'string' && payload.reason.trim()
            ? `${serviceLabel} error: ${payload.reason.trim()}`
            : `${serviceLabel} rejected the request parameters.`,
        );
      }

      return payload;
    } catch (error) {
      clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);

      if (externalSignal?.aborted) {
        throw error;
      }

      if (timedOut) {
        lastError = new Error(
          `${serviceLabel} timed out after ${REQUEST_TIMEOUT_MS / 1000}s. Please try again.`,
        );
        if (attempt < MAX_TRANSIENT_RETRIES) {
          await sleep(350 * (attempt + 1), externalSignal);
          continue;
        }
        throw lastError;
      }

      const isTransientNetworkError =
        error instanceof TypeError ||
        (error instanceof Error &&
          /failed to fetch|networkerror|load failed/i.test(error.message));

      if (isTransientNetworkError && attempt < MAX_TRANSIENT_RETRIES) {
        lastError = error;
        await sleep(350 * (attempt + 1), externalSignal);
        continue;
      }

      if (isTransientNetworkError) {
        const isOffline =
          typeof navigator !== 'undefined' && navigator.onLine === false;
        const host = new URL(url).hostname;
        throw new Error(
          isOffline
            ? 'Your browser appears to be offline. Reconnect to the internet and try again.'
            : `Network request to ${serviceLabel} (${host}) was blocked or failed. Your organization's network, firewall, proxy, or browser privacy extension may be blocking direct access to Open-Meteo.`,
        );
      }

      throw error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Unable to complete request to ${serviceLabel}.`);
}

function parseGeocodingResults(
  data: RawGeocodingResponse,
): GeocodingLocation[] {
  if (!Array.isArray(data.results)) {
    return [];
  }

  const validLocations: GeocodingLocation[] = [];

  for (const item of data.results) {
    if (
      typeof item.name !== 'string' ||
      !item.name.trim() ||
      typeof item.latitude !== 'number' ||
      typeof item.longitude !== 'number' ||
      !isValidCoordinate(item.latitude, item.longitude)
    ) {
      continue;
    }

    validLocations.push({
      id:
        typeof item.id === 'number' && Number.isFinite(item.id)
          ? item.id
          : Math.round(item.latitude * 10000 + item.longitude * 100),
      name: item.name.trim(),
      latitude: item.latitude,
      longitude: item.longitude,
      country:
        typeof item.country === 'string' && item.country.trim()
          ? item.country.trim()
          : typeof item.country_code === 'string' && item.country_code.trim()
            ? item.country_code.trim()
            : 'Unknown',
      countryCode:
        typeof item.country_code === 'string' ? item.country_code : undefined,
      admin1: typeof item.admin1 === 'string' ? item.admin1 : undefined,
      timezone: typeof item.timezone === 'string' ? item.timezone : undefined,
      elevation:
        typeof item.elevation === 'number' && Number.isFinite(item.elevation)
          ? item.elevation
          : undefined,
    });
  }

  return validLocations;
}

function buildGeocodingUrl(cityName: string): string {
  return `${GEOCODING_URL}?name=${encodeURIComponent(cityName)}&count=5&language=en&format=json`;
}

export async function searchCities(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodingLocation[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const primaryUrl = buildGeocodingUrl(trimmed);
  const data = await fetchJsonWithRetry<RawGeocodingResponse>(
    primaryUrl,
    'Open-Meteo Geocoding API',
    signal,
  );

  let validLocations = parseGeocodingResults(data);

  // If user searched "City, Country" (e.g. "London, UK") and Open-Meteo returned
  // empty for the combined string, retry with the city segment and rank by qualifier.
  if (validLocations.length === 0 && trimmed.includes(',')) {
    const parts = trimmed
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      const cityPart = parts[0];
      const qualifier = parts.slice(1).join(' ').toLowerCase();
      const fallbackData = await fetchJsonWithRetry<RawGeocodingResponse>(
        buildGeocodingUrl(cityPart),
        'Open-Meteo Geocoding API',
        signal,
      );
      const candidates = parseGeocodingResults(fallbackData);
      const matched = candidates.filter((loc) => {
        const haystack = [loc.country, loc.countryCode, loc.admin1]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(qualifier);
      });
      validLocations = matched.length > 0 ? matched : candidates;
    }
  }

  if (validLocations.length === 0) {
    throw new CityNotFoundError(trimmed);
  }

  return validLocations;
}

export async function fetchForecastForLocation(
  location: GeocodingLocation,
  signal?: AbortSignal,
): Promise<WeatherDataset> {
  if (!isValidCoordinate(location.latitude, location.longitude)) {
    throw new Error(
      `Invalid coordinates received for ${location.name}: latitude=${String(location.latitude)}, longitude=${String(location.longitude)}.`,
    );
  }

  const currentVariables = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'is_day',
    'precipitation',
    'weather_code',
    'wind_speed_10m',
    'wind_direction_10m',
    'surface_pressure',
  ].join(',');

  const dailyVariables = [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'apparent_temperature_max',
    'apparent_temperature_min',
    'precipitation_sum',
    'precipitation_probability_max',
    'wind_speed_10m_max',
    'uv_index_max',
  ].join(',');

  const url =
    `${FORECAST_URL}?latitude=${encodeURIComponent(location.latitude.toFixed(6))}` +
    `&longitude=${encodeURIComponent(location.longitude.toFixed(6))}` +
    `&current=${currentVariables}` +
    `&daily=${dailyVariables}` +
    `&timezone=auto&forecast_days=7`;

  const raw = await fetchJsonWithRetry<RawForecastResponse>(
    url,
    'Open-Meteo Forecast API',
    signal,
  );

  if (!raw.current || !isFiniteNumber(raw.current.temperature_2m)) {
    throw new Error(
      'Open-Meteo Forecast API response did not include valid current weather readings.',
    );
  }

  if (
    !raw.daily ||
    !Array.isArray(raw.daily.time) ||
    raw.daily.time.length === 0 ||
    !Array.isArray(raw.daily.temperature_2m_max) ||
    !Array.isArray(raw.daily.temperature_2m_min)
  ) {
    throw new Error(
      'Open-Meteo Forecast API response did not include a valid 7-day daily forecast.',
    );
  }

  const current: CurrentWeather = {
    time:
      typeof raw.current.time === 'string'
        ? raw.current.time
        : new Date().toISOString(),
    temperatureC: raw.current.temperature_2m,
    apparentTemperatureC: isFiniteNumber(raw.current.apparent_temperature)
      ? raw.current.apparent_temperature
      : raw.current.temperature_2m,
    relativeHumidity: isFiniteNumber(raw.current.relative_humidity_2m)
      ? raw.current.relative_humidity_2m
      : 0,
    precipitationMm: isFiniteNumber(raw.current.precipitation)
      ? raw.current.precipitation
      : 0,
    weatherCode: isFiniteNumber(raw.current.weather_code)
      ? raw.current.weather_code
      : 0,
    windSpeedKmh: isFiniteNumber(raw.current.wind_speed_10m)
      ? raw.current.wind_speed_10m
      : 0,
    windDirectionDeg: isFiniteNumber(raw.current.wind_direction_10m)
      ? raw.current.wind_direction_10m
      : 0,
    surfacePressureHpa: isFiniteNumber(raw.current.surface_pressure)
      ? raw.current.surface_pressure
      : 1013,
    isDay: raw.current.is_day !== 0,
  };

  const daily: DailyForecastItem[] = raw.daily.time.map((date, idx) => {
    const maxTemp = raw.daily?.temperature_2m_max?.[idx];
    const minTemp = raw.daily?.temperature_2m_min?.[idx];
    const appMax = raw.daily?.apparent_temperature_max?.[idx];
    const appMin = raw.daily?.apparent_temperature_min?.[idx];
    const precipSum = raw.daily?.precipitation_sum?.[idx];
    const precipProb = raw.daily?.precipitation_probability_max?.[idx];
    const windMax = raw.daily?.wind_speed_10m_max?.[idx];
    const uvMax = raw.daily?.uv_index_max?.[idx];
    const wCode = raw.daily?.weather_code?.[idx];

    return {
      date,
      weatherCode: isFiniteNumber(wCode) ? wCode : 0,
      tempMaxC: isFiniteNumber(maxTemp) ? maxTemp : current.temperatureC,
      tempMinC: isFiniteNumber(minTemp) ? minTemp : current.temperatureC,
      apparentTempMaxC: isFiniteNumber(appMax)
        ? appMax
        : isFiniteNumber(maxTemp)
          ? maxTemp
          : current.temperatureC,
      apparentTempMinC: isFiniteNumber(appMin)
        ? appMin
        : isFiniteNumber(minTemp)
          ? minTemp
          : current.temperatureC,
      precipitationSumMm: isFiniteNumber(precipSum) ? precipSum : 0,
      precipitationProbabilityMax: isFiniteNumber(precipProb) ? precipProb : 0,
      windSpeedMaxKmh: isFiniteNumber(windMax) ? windMax : 0,
      uvIndexMax: isFiniteNumber(uvMax) ? uvMax : 0,
    };
  });

  return {
    location,
    timezone:
      typeof raw.timezone === 'string' && raw.timezone
        ? raw.timezone
        : location.timezone || 'UTC',
    timezoneAbbreviation:
      typeof raw.timezone_abbreviation === 'string' && raw.timezone_abbreviation
        ? raw.timezone_abbreviation
        : 'Local',
    current,
    daily,
    fetchedAt: new Date().toISOString(),
  };
}
