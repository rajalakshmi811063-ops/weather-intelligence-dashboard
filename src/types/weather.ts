export type TemperatureUnit = 'C' | 'F';

export interface GeocodingLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  countryCode?: string;
  admin1?: string;
  timezone?: string;
  elevation?: number;
}

export interface CurrentWeather {
  time: string;
  temperatureC: number;
  apparentTemperatureC: number;
  relativeHumidity: number;
  precipitationMm: number;
  weatherCode: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  surfacePressureHpa: number;
  isDay: boolean;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  apparentTempMaxC: number;
  apparentTempMinC: number;
  precipitationSumMm: number;
  precipitationProbabilityMax: number;
  windSpeedMaxKmh: number;
  uvIndexMax: number;
}

export interface WeatherDataset {
  location: GeocodingLocation;
  timezone: string;
  timezoneAbbreviation: string;
  current: CurrentWeather;
  daily: DailyForecastItem[];
  fetchedAt: string;
}

export type RecommendationSeverity = 'advisory' | 'caution' | 'optimal';

export type RecommendationIconType =
  | 'umbrella'
  | 'droplets'
  | 'coat'
  | 'sun'
  | 'wind'
  | 'compass';

export interface WeatherRecommendation {
  id: string;
  title: string;
  action: string;
  explanation: string;
  severity: RecommendationSeverity;
  icon: RecommendationIconType;
}
