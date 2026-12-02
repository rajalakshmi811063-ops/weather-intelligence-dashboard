export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export interface WeatherConditionMeta {
  label: string;
  shortLabel: string;
  category: WeatherCategory;
}

const WMO_MAP: Record<number, WeatherConditionMeta> = {
  0: { label: 'Clear sky', shortLabel: 'Clear', category: 'clear' },
  1: { label: 'Mainly clear', shortLabel: 'Mainly clear', category: 'partly-cloudy' },
  2: { label: 'Partly cloudy', shortLabel: 'Partly cloudy', category: 'partly-cloudy' },
  3: { label: 'Overcast', shortLabel: 'Overcast', category: 'cloudy' },
  45: { label: 'Fog', shortLabel: 'Fog', category: 'fog' },
  48: { label: 'Depositing rime fog', shortLabel: 'Rime fog', category: 'fog' },
  51: { label: 'Light drizzle', shortLabel: 'Light drizzle', category: 'drizzle' },
  53: { label: 'Moderate drizzle', shortLabel: 'Drizzle', category: 'drizzle' },
  55: { label: 'Dense drizzle', shortLabel: 'Dense drizzle', category: 'drizzle' },
  56: { label: 'Light freezing drizzle', shortLabel: 'Freezing drizzle', category: 'drizzle' },
  57: { label: 'Dense freezing drizzle', shortLabel: 'Freezing drizzle', category: 'drizzle' },
  61: { label: 'Slight rain', shortLabel: 'Light rain', category: 'rain' },
  63: { label: 'Moderate rain', shortLabel: 'Rain', category: 'rain' },
  65: { label: 'Heavy rain', shortLabel: 'Heavy rain', category: 'rain' },
  66: { label: 'Light freezing rain', shortLabel: 'Freezing rain', category: 'rain' },
  67: { label: 'Heavy freezing rain', shortLabel: 'Freezing rain', category: 'rain' },
  71: { label: 'Slight snowfall', shortLabel: 'Light snow', category: 'snow' },
  73: { label: 'Moderate snowfall', shortLabel: 'Snow', category: 'snow' },
  75: { label: 'Heavy snowfall', shortLabel: 'Heavy snow', category: 'snow' },
  77: { label: 'Snow grains', shortLabel: 'Snow grains', category: 'snow' },
  80: { label: 'Slight rain showers', shortLabel: 'Showers', category: 'rain' },
  81: { label: 'Moderate rain showers', shortLabel: 'Showers', category: 'rain' },
  82: { label: 'Violent rain showers', shortLabel: 'Heavy showers', category: 'rain' },
  85: { label: 'Slight snow showers', shortLabel: 'Snow showers', category: 'snow' },
  86: { label: 'Heavy snow showers', shortLabel: 'Heavy snow', category: 'snow' },
  95: { label: 'Thunderstorm', shortLabel: 'Thunderstorm', category: 'thunderstorm' },
  96: { label: 'Thunderstorm with slight hail', shortLabel: 'T-storm & hail', category: 'thunderstorm' },
  99: { label: 'Thunderstorm with heavy hail', shortLabel: 'Severe t-storm', category: 'thunderstorm' },
};

export function getWeatherCondition(code: number): WeatherConditionMeta {
  return (
    WMO_MAP[code] ?? {
      label: 'Variable conditions',
      shortLabel: 'Variable',
      category: 'cloudy',
    }
  );
}
