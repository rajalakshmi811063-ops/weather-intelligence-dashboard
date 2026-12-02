import { Droplets } from 'lucide-react';
import type { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { formatForecastDay, formatTemp } from '../utils/units';
import { getWeatherCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface SevenDayForecastProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
}

export function SevenDayForecast({ daily, unit }: SevenDayForecastProps) {
  const weekMin = Math.min(...daily.map((d) => d.tempMinC));
  const weekMax = Math.max(...daily.map((d) => d.tempMaxC));
  const weekSpan = Math.max(weekMax - weekMin, 1);

  return (
    <section
      id="forecast"
      aria-label="Seven-day forecast"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            7-Day Weather Forecast
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily outlook with minimum/maximum temperatures and precipitation likelihood
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500 tabular-nums">
          Weekly span {formatTemp(weekMin, unit)} – {formatTemp(weekMax, unit)}
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {daily.map((day, index) => {
          const { dayName, shortDate } = formatForecastDay(day.date, index);
          const condition = getWeatherCondition(day.weatherCode);
          const leftPct = ((day.tempMinC - weekMin) / weekSpan) * 100;
          const widthPct = Math.max(
            ((day.tempMaxC - day.tempMinC) / weekSpan) * 100,
            6,
          );

          return (
            <div
              key={day.date}
              className="py-3.5 grid grid-cols-12 items-center gap-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-lg transition-colors"
            >
              <div className="col-span-4 sm:col-span-3 min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {dayName}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">{shortDate}</p>
              </div>

              <div className="col-span-4 sm:col-span-4 flex items-center gap-2.5 min-w-0">
                <WeatherIcon
                  code={day.weatherCode}
                  isDay={true}
                  className="w-5 h-5 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm text-slate-800 truncate">
                    {condition.shortLabel}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 tabular-nums">
                    <Droplets
                      className="w-3 h-3 text-sky-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{day.precipitationProbabilityMax}%</span>
                  </p>
                </div>
              </div>

              <div className="col-span-4 sm:col-span-5 flex items-center justify-end gap-3">
                <span className="font-mono text-xs sm:text-sm text-slate-500 tabular-nums w-10 text-right shrink-0">
                  {formatTemp(day.tempMinC, unit)}
                </span>

                <div
                  className="hidden sm:block flex-1 max-w-[140px] h-1.5 bg-slate-100 rounded-full relative overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-500 to-amber-500"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(widthPct, 100 - leftPct)}%`,
                    }}
                  />
                </div>

                <span className="font-mono text-xs sm:text-sm font-semibold text-slate-900 tabular-nums w-10 text-right shrink-0">
                  {formatTemp(day.tempMaxC, unit)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
