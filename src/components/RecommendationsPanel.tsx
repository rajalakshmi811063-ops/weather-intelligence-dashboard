import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Droplets,
  Info,
  Shirt,
  Sun,
  Umbrella,
  Wind,
} from 'lucide-react';
import type {
  RecommendationIconType,
  RecommendationSeverity,
  WeatherRecommendation,
} from '../types/weather';

interface RecommendationsPanelProps {
  recommendations: WeatherRecommendation[];
  cityName: string;
}

function renderRecommendationIcon(type: RecommendationIconType) {
  const iconClass = 'w-5 h-5 text-sky-700 shrink-0';
  switch (type) {
    case 'umbrella':
      return <Umbrella className={iconClass} aria-hidden="true" />;
    case 'droplets':
      return <Droplets className={iconClass} aria-hidden="true" />;
    case 'coat':
      return <Shirt className={iconClass} aria-hidden="true" />;
    case 'sun':
      return <Sun className={iconClass} aria-hidden="true" />;
    case 'wind':
      return <Wind className={iconClass} aria-hidden="true" />;
    case 'compass':
      return <Compass className={iconClass} aria-hidden="true" />;
  }
}

function renderSeverityMeta(severity: RecommendationSeverity) {
  switch (severity) {
    case 'caution':
      return {
        label: 'High priority',
        textClass: 'text-amber-700',
        icon: (
          <AlertTriangle
            className="w-3.5 h-3.5 text-amber-600 shrink-0"
            aria-hidden="true"
          />
        ),
      };
    case 'optimal':
      return {
        label: 'Favorable',
        textClass: 'text-emerald-700',
        icon: (
          <CheckCircle2
            className="w-3.5 h-3.5 text-emerald-600 shrink-0"
            aria-hidden="true"
          />
        ),
      };
    case 'advisory':
    default:
      return {
        label: 'Advisory',
        textClass: 'text-sky-700',
        icon: (
          <Info
            className="w-3.5 h-3.5 text-sky-600 shrink-0"
            aria-hidden="true"
          />
        ),
      };
  }
}

export function RecommendationsPanel({
  recommendations,
  cityName,
}: RecommendationsPanelProps) {
  return (
    <section
      id="recommendations"
      aria-label="Weather recommendations"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Weather Intelligence &amp; Recommendations
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Actionable guidance tailored to {cityName}&apos;s live readings and 7-day forecast
          </p>
        </div>
        <span className="text-xs text-slate-500 font-medium tabular-nums">
          {recommendations.length} active insights
        </span>
      </div>

      <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 divide-y md:divide-y-0 divide-slate-100">
        {recommendations.map((rec, idx) => {
          const severityMeta = renderSeverityMeta(rec.severity);

          return (
            <div
              key={rec.id}
              className={`py-4 flex flex-col justify-between gap-3 ${
                idx >= 2 ? 'md:border-t md:border-slate-100' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                      {renderRecommendationIcon(rec.icon)}
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                      {rec.title}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 whitespace-nowrap ${severityMeta.textClass}`}
                  >
                    {severityMeta.icon}
                    <span>{severityMeta.label}</span>
                  </span>
                </div>

                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
                  {rec.action}
                </p>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                <span className="font-semibold text-slate-700">
                  Why this is shown:{' '}
                </span>
                {rec.explanation}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
