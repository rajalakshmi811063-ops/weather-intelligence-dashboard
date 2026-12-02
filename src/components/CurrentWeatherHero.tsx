import {
  Droplets,
  Gauge,
  SunMedium,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { TemperatureUnit, WeatherDataset } from '../types/weather';
import {
  formatCoordinates,
  formatTemp,
  formatTempNumber,
  formatWindDirection,
  formatWindSpeed,
} from '../utils/units';
import { getWeatherCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  dataset: WeatherDataset;
  unit: TemperatureUnit;
}

export function CurrentWeatherHero({
  dataset,
  unit,
}: CurrentWeatherHeroProps) {
  const { location, current, daily, timezoneAbbreviation } = dataset;
  const condition = getWeatherCondition(current.weatherCode);
  const today = daily[0];

  const metrics = [
    {
      label: 'Feels like',
      value: formatTemp(current.apparentTemperatureC, unit),
      detail:
        Math.abs(current.apparentTemperatureC - current.temperatureC) < 1
          ? 'Matches air temperature'
          : current.apparentTemperatureC < current.temperatureC
            ? 'Cooler due to wind'
            : 'Warmer due to humidity',
      icon: Thermometer,
    },
    {
      label: 'Humidity',
      value: `${current.relativeHumidity}%`,
      detail:
        current.relativeHumidity >= 75
          ? 'High moisture'
          : current.relativeHumidity <= 30
            ? 'Dry air'
            : 'Comfortable range',
      icon: Droplets,
    },
    {
      label: 'Wind speed',
      value: formatWindSpeed(current.windSpeedKmh, unit),
      detail: `From ${formatWindDirection(current.windDirectionDeg)} (${current.windDirectionDeg}°)`,
      icon: Wind,
    },
    {
      label: 'Peak UV & Pressure',
      value: `${(today?.uvIndexMax ?? 0).toFixed(1)} UV`,
      detail: `${Math.round(current.surfacePressureHpa)} hPa surface pressure`,
      icon: today && today.uvIndexMax >= 3 ? SunMedium : Gauge,
    },
  ];

  return (
    <section
      id="overview"
      aria-label="Current weather conditions"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
            <span>{location.country}</span>
            {location.admin1 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{location.admin1}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatCoordinates(location.latitude, location.longitude)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{timezoneAbbreviation}</span>
          </div>

          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            {location.name}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
            <span className="font-medium text-slate-800">{condition.label}</span>
            {today && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="tabular-nums">
                  High {formatTemp(today.tempMaxC, unit)} / Low{' '}
                  {formatTemp(today.tempMinC, unit)}
                </span>
              </>
            )}
            {today && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="tabular-nums">
                  Rain chance {today.precipitationProbabilityMax}%
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
            <WeatherIcon
              code={current.weatherCode}
              isDay={current.isDay}
              className="w-10 h-10 sm:w-12 sm:h-12"
            />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {formatTempNumber(current.temperatureC, unit)}
              </span>
              <span className="font-mono text-2xl font-medium text-slate-500">
                {unit}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
              Apparent {formatTemp(current.apparentTemperatureC, unit)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-100">
        {metrics.map((metric, idx) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className={idx === 0 ? 'lg:pr-6' : 'lg:px-6 last:lg:pr-0'}
            >
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Icon className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>{metric.label}</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{metric.detail}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
