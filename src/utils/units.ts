import type { TemperatureUnit } from '../types/weather';

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  return unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
}

export function formatTemp(
  tempC: number,
  unit: TemperatureUnit,
  decimals = 0,
): string {
  const value = convertTemp(tempC, unit);
  return `${value.toFixed(decimals)}°${unit}`;
}

export function formatTempNumber(
  tempC: number,
  unit: TemperatureUnit,
  decimals = 0,
): string {
  const value = convertTemp(tempC, unit);
  return `${value.toFixed(decimals)}°`;
}

export function formatWindSpeed(
  windKmh: number,
  unit: TemperatureUnit,
): string {
  if (unit === 'F') {
    const mph = windKmh * 0.621371;
    return `${Math.round(mph)} mph`;
  }
  return `${Math.round(windKmh)} km/h`;
}

export function formatWindDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index] ?? 'N';
}

export function formatForecastDay(
  dateStr: string,
  index: number,
): { dayName: string; shortDate: string } {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(dateObj);

  const shortDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);

  return {
    dayName: index === 0 ? 'Today' : weekday,
    shortDate,
  };
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}
