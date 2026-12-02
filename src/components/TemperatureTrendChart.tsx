import { useState } from 'react';
import type { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { convertTemp, formatForecastDay, formatTemp } from '../utils/units';
import { getWeatherCondition } from '../utils/wmoCodes';

interface TemperatureTrendChartProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
}

function createSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cpX = (curr.x + next.x) / 2;
    path += ` C ${cpX.toFixed(1)} ${curr.y.toFixed(1)}, ${cpX.toFixed(1)} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }
  return path;
}

function createAreaBandPath(
  topPoints: Array<{ x: number; y: number }>,
  bottomPoints: Array<{ x: number; y: number }>,
): string {
  if (topPoints.length === 0 || bottomPoints.length === 0) return '';
  const topPath = createSmoothPath(topPoints);
  const reversedBottom = [...bottomPoints].reverse();
  let bottomSegment = ` L ${reversedBottom[0].x.toFixed(1)} ${reversedBottom[0].y.toFixed(1)}`;

  for (let i = 0; i < reversedBottom.length - 1; i++) {
    const curr = reversedBottom[i];
    const next = reversedBottom[i + 1];
    const cpX = (curr.x + next.x) / 2;
    bottomSegment += ` C ${cpX.toFixed(1)} ${curr.y.toFixed(1)}, ${cpX.toFixed(1)} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }

  return `${topPath}${bottomSegment} Z`;
}

export function TemperatureTrendChart({
  daily,
  unit,
}: TemperatureTrendChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  if (daily.length === 0) return null;

  const width = 640;
  const height = 250;
  const padding = { top: 20, right: 24, bottom: 38, left: 46 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  const maxValues = daily.map((d) => convertTemp(d.tempMaxC, unit));
  const minValues = daily.map((d) => convertTemp(d.tempMinC, unit));

  const rawMin = Math.min(...minValues);
  const rawMax = Math.max(...maxValues);
  const padDomain = Math.max((rawMax - rawMin) * 0.18, 3);
  const yMin = Math.floor(rawMin - padDomain);
  const yMax = Math.ceil(rawMax + padDomain);
  const yRange = Math.max(yMax - yMin, 1);

  const getX = (index: number) =>
    daily.length === 1
      ? padding.left + plotWidth / 2
      : padding.left + (index / (daily.length - 1)) * plotWidth;

  const getY = (val: number) =>
    padding.top + ((yMax - val) / yRange) * plotHeight;

  const maxPoints = maxValues.map((v, i) => ({ x: getX(i), y: getY(v) }));
  const minPoints = minValues.map((v, i) => ({ x: getX(i), y: getY(v) }));

  const maxPath = createSmoothPath(maxPoints);
  const minPath = createSmoothPath(minPoints);
  const areaBand = createAreaBandPath(maxPoints, minPoints);

  const tickCount = 4;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, idx) => {
    const val = yMin + (idx / tickCount) * yRange;
    return { value: Math.round(val), y: getY(val) };
  });

  const safeIndex = Math.min(activeIndex, daily.length - 1);
  const inspectedDay = daily[safeIndex];
  const inspectedMeta = formatForecastDay(inspectedDay.date, safeIndex);
  const inspectedCondition = getWeatherCondition(inspectedDay.weatherCode);

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            7-Day Temperature Trend
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily maximum and minimum thermal envelope (°{unit})
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-amber-600 rounded-full" aria-hidden="true" />
            <span>High</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-sky-600 rounded-full" aria-hidden="true" />
            <span>Low</span>
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-50 rounded-lg text-xs">
        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <span>{inspectedMeta.dayName}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-500 tabular-nums">
            {inspectedMeta.shortDate}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-600">{inspectedCondition.shortLabel}</span>
        </div>
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span className="text-amber-700 font-semibold">
            High {formatTemp(inspectedDay.tempMaxC, unit)}
          </span>
          <span className="text-sky-700 font-semibold">
            Low {formatTemp(inspectedDay.tempMinC, unit)}
          </span>
        </div>
      </div>

      <div className="mt-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label="Line chart of 7-day daily high and low temperatures"
        >
          <defs>
            <linearGradient id="tempRangeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, idx) => (
            <g key={`${tick.value}-${idx}`}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={tick.y}
                y2={tick.y}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
              />
              <text
                x={padding.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono"
              >
                {tick.value}°
              </text>
            </g>
          ))}

          <line
            x1={getX(safeIndex)}
            x2={getX(safeIndex)}
            y1={padding.top}
            y2={height - padding.bottom}
            stroke="#cbd5e1"
            strokeWidth="1"
          />

          <path d={areaBand} fill="url(#tempRangeFill)" />

          <path
            d={maxPath}
            fill="none"
            stroke="#d97706"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          <path
            d={minPath}
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {daily.map((day, i) => {
            const { dayName } = formatForecastDay(day.date, i);
            const x = getX(i);
            const isSelected = i === safeIndex;
            const colWidth = plotWidth / Math.max(daily.length, 1);

            return (
              <g key={day.date}>
                <circle
                  cx={x}
                  cy={maxPoints[i].y}
                  r={isSelected ? 5 : 3.5}
                  fill="#ffffff"
                  stroke="#d97706"
                  strokeWidth={isSelected ? 2.5 : 2}
                />
                <circle
                  cx={x}
                  cy={minPoints[i].y}
                  r={isSelected ? 5 : 3.5}
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth={isSelected ? 2.5 : 2}
                />

                <text
                  x={x}
                  y={height - 12}
                  textAnchor="middle"
                  className={`text-[11px] ${
                    isSelected
                      ? 'fill-slate-900 font-semibold'
                      : 'fill-slate-500 font-medium'
                  }`}
                >
                  {dayName}
                </text>

                <rect
                  x={x - colWidth / 2}
                  y={padding.top}
                  width={colWidth}
                  height={plotHeight + padding.bottom}
                  fill="transparent"
                  className="cursor-pointer focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`${dayName}: High ${formatTemp(day.tempMaxC, unit)}, Low ${formatTemp(day.tempMinC, unit)}`}
                  onMouseEnter={() => setActiveIndex(i)}
                  onFocus={() => setActiveIndex(i)}
                  onClick={() => setActiveIndex(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </article>
  );
}
