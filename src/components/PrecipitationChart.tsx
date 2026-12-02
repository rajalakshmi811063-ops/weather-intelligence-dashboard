import { useState } from 'react';
import type { DailyForecastItem } from '../types/weather';
import { formatForecastDay } from '../utils/units';

interface PrecipitationChartProps {
  daily: DailyForecastItem[];
}

export function PrecipitationChart({ daily }: PrecipitationChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  if (daily.length === 0) return null;

  const width = 640;
  const height = 250;
  const padding = { top: 20, right: 44, bottom: 38, left: 46 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  const maxMmRaw = Math.max(...daily.map((d) => d.precipitationSumMm), 0);
  const maxMmScale = Math.max(Math.ceil(maxMmRaw * 1.25), 5);

  const slotWidth = plotWidth / daily.length;
  const barWidth = Math.min(34, slotWidth * 0.48);

  const getCenterX = (index: number) =>
    padding.left + index * slotWidth + slotWidth / 2;

  const getMmY = (mm: number) =>
    padding.top + ((maxMmScale - mm) / maxMmScale) * plotHeight;

  const getProbY = (prob: number) =>
    padding.top + ((100 - prob) / 100) * plotHeight;

  const probPoints = daily.map((d, i) => ({
    x: getCenterX(i),
    y: getProbY(d.precipitationProbabilityMax),
  }));

  const probPath = probPoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const mmTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const val = maxMmScale * ratio;
    return {
      label: maxMmScale <= 10 ? val.toFixed(1) : Math.round(val).toString(),
      y: getMmY(val),
      probLabel: `${Math.round(ratio * 100)}%`,
    };
  });

  const safeIndex = Math.min(activeIndex, daily.length - 1);
  const inspectedDay = daily[safeIndex];
  const inspectedMeta = formatForecastDay(inspectedDay.date, safeIndex);

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Precipitation Forecast
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Expected daily rainfall volume (mm) and peak probability (%)
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs" aria-hidden="true" />
            <span>Volume (mm)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-slate-700 rounded-full" aria-hidden="true" />
            <span>Probability (%)</span>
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
        </div>
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span className="text-sky-700 font-semibold">
            {inspectedDay.precipitationSumMm.toFixed(1)} mm
          </span>
          <span className="text-slate-700 font-semibold">
            {inspectedDay.precipitationProbabilityMax}% chance
          </span>
        </div>
      </div>

      <div className="mt-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label="Bar and line chart of 7-day precipitation volume and probability"
        >
          {mmTicks.map((tick, idx) => (
            <g key={`${tick.label}-${idx}`}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={tick.y}
                y2={tick.y}
                stroke="#e2e8f0"
                strokeDasharray={idx === 0 ? undefined : '3 3'}
              />
              <text
                x={padding.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono"
              >
                {tick.label}
              </text>
              <text
                x={width - padding.right + 8}
                y={tick.y + 4}
                textAnchor="start"
                className="fill-slate-400 text-[11px] font-mono"
              >
                {tick.probLabel}
              </text>
            </g>
          ))}

          {daily.map((day, i) => {
            const x = getCenterX(i);
            const barTop = getMmY(day.precipitationSumMm);
            const barBottom = getMmY(0);
            const barHeight = Math.max(barBottom - barTop, day.precipitationSumMm > 0 ? 3 : 0);
            const isSelected = i === safeIndex;

            return (
              <g key={`bar-${day.date}`}>
                {isSelected && (
                  <rect
                    x={padding.left + i * slotWidth + 4}
                    y={padding.top}
                    width={slotWidth - 8}
                    height={plotHeight}
                    rx={6}
                    fill="#f1f5f9"
                  />
                )}
                <rect
                  x={x - barWidth / 2}
                  y={barBottom - barHeight}
                  width={barWidth}
                  height={barHeight}
                  rx={4}
                  fill={isSelected ? '#0369a1' : '#0284c7'}
                  fillOpacity={isSelected ? 0.95 : 0.72}
                />
              </g>
            );
          })}

          <path
            d={probPath}
            fill="none"
            stroke="#334155"
            strokeWidth="2"
            strokeDasharray="4 3"
          />

          {daily.map((day, i) => {
            const { dayName } = formatForecastDay(day.date, i);
            const x = getCenterX(i);
            const yProb = probPoints[i].y;
            const isSelected = i === safeIndex;

            return (
              <g key={`dot-${day.date}`}>
                <circle
                  cx={x}
                  cy={yProb}
                  r={isSelected ? 4.5 : 3}
                  fill="#ffffff"
                  stroke="#334155"
                  strokeWidth={2}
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
                  x={padding.left + i * slotWidth}
                  y={padding.top}
                  width={slotWidth}
                  height={plotHeight + padding.bottom}
                  fill="transparent"
                  className="cursor-pointer focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`${dayName}: ${day.precipitationSumMm.toFixed(1)} mm rainfall, ${day.precipitationProbabilityMax}% chance`}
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
