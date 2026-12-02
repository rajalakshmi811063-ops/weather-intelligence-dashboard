import type {
  TemperatureUnit,
  WeatherDataset,
  WeatherRecommendation,
} from '../types/weather';
import { formatTemp, formatWindSpeed } from './units';
import { getWeatherCondition } from './wmoCodes';

export function buildWeatherRecommendations(
  dataset: WeatherDataset,
  unit: TemperatureUnit,
): WeatherRecommendation[] {
  const { current, daily } = dataset;
  const today = daily[0];
  const nextThreeDays = daily.slice(0, 3);
  const recommendations: WeatherRecommendation[] = [];

  const condition = getWeatherCondition(current.weatherCode);
  const todayPrecipProb = today?.precipitationProbabilityMax ?? 0;
  const todayPrecipSum = today?.precipitationSumMm ?? 0;
  const wetDaysUpcoming = nextThreeDays.filter(
    (d) => d.precipitationProbabilityMax >= 50 || d.precipitationSumMm >= 2,
  );

  // 1. Umbrella / Rain & Storm preparedness
  const isCurrentlyWet =
    current.precipitationMm > 0 ||
    ['drizzle', 'rain', 'thunderstorm'].includes(condition.category);

  if (isCurrentlyWet || todayPrecipProb >= 40 || todayPrecipSum >= 1.5) {
    const severity =
      condition.category === 'thunderstorm' || todayPrecipSum >= 10
        ? 'caution'
        : 'advisory';

    const reasons: string[] = [];
    if (current.precipitationMm > 0) {
      reasons.push(
        `active precipitation of ${current.precipitationMm.toFixed(1)} mm/h`,
      );
    }
    if (todayPrecipProb >= 40) {
      reasons.push(`${todayPrecipProb}% peak rain probability today`);
    }
    if (todayPrecipSum >= 1) {
      reasons.push(
        `${todayPrecipSum.toFixed(1)} mm total rainfall forecast today`,
      );
    }
    if (reasons.length === 0) {
      reasons.push(`current condition is "${condition.label.toLowerCase()}"`);
    }

    recommendations.push({
      id: 'umbrella',
      title:
        condition.category === 'thunderstorm'
          ? 'Carry waterproof gear & plan indoor shelter'
          : 'Carry an umbrella or waterproof shell',
      action:
        condition.category === 'thunderstorm'
          ? 'Monitor local skies and avoid exposed open areas during peak storm cells.'
          : 'Keep a compact umbrella or water-resistant outer layer handy for commutes.',
      explanation: `Shown because Open-Meteo reports ${reasons.join(' and ')}.`,
      severity,
      icon: 'umbrella',
    });
  } else if (wetDaysUpcoming.length > 0) {
    const nextWet = wetDaysUpcoming[0];
    recommendations.push({
      id: 'upcoming-rain',
      title: 'Pack rain protection for upcoming days',
      action: 'Dry conditions prevail now, but keep an umbrella accessible later this week.',
      explanation: `Shown because ${nextWet.date} shows a ${nextWet.precipitationProbabilityMax}% chance of precipitation (${nextWet.precipitationSumMm.toFixed(1)} mm).`,
      severity: 'advisory',
      icon: 'umbrella',
    });
  }

  // 2. Thermal comfort: Cold / Warm clothes vs Heat / Hydration
  const effectiveTempC = Math.min(
    current.temperatureC,
    current.apparentTemperatureC,
  );
  const peakHeatC = Math.max(
    current.temperatureC,
    current.apparentTemperatureC,
    today?.tempMaxC ?? current.temperatureC,
  );

  if (effectiveTempC <= 0) {
    recommendations.push({
      id: 'freezing-layers',
      title: 'Wear insulated winter layers & protect extremities',
      action: 'Use a thermal base layer, insulated coat, gloves, and windproof outer shell.',
      explanation: `Shown because current temperature is ${formatTemp(current.temperatureC, unit)} and feels like ${formatTemp(current.apparentTemperatureC, unit)} (below freezing).`,
      severity: 'caution',
      icon: 'coat',
    });
  } else if (effectiveTempC <= 12) {
    recommendations.push({
      id: 'warm-layers',
      title: 'Wear warm layered clothing',
      action: 'A medium-weight jacket or sweater with a wind-resistant layer is recommended.',
      explanation: `Shown because the current temperature is ${formatTemp(current.temperatureC, unit)} with a feels-like temperature of ${formatTemp(current.apparentTemperatureC, unit)}.`,
      severity: 'advisory',
      icon: 'coat',
    });
  }

  if (peakHeatC >= 26) {
    const isExtremeHeat = peakHeatC >= 33;
    recommendations.push({
      id: 'hydration-heat',
      title: isExtremeHeat
        ? 'Prioritize hydration & limit midday exertion'
        : 'Stay hydrated and choose breathable fabrics',
      action: isExtremeHeat
        ? 'Drink water regularly even before feeling thirsty and schedule outdoor errands early or late.'
        : 'Carry water outdoors and wear light-colored, breathable clothing.',
      explanation: `Shown because temperatures reach ${formatTemp(peakHeatC, unit)} (currently feels like ${formatTemp(current.apparentTemperatureC, unit)} at ${current.relativeHumidity}% humidity).`,
      severity: isExtremeHeat ? 'caution' : 'advisory',
      icon: 'droplets',
    });
  } else if (current.relativeHumidity <= 30) {
    recommendations.push({
      id: 'dry-air-hydration',
      title: 'Maintain steady hydration in dry air',
      action: 'Low atmospheric moisture increases fluid loss; keep water nearby indoors and out.',
      explanation: `Shown because relative humidity has dropped to ${current.relativeHumidity}%, creating noticeably dry air.`,
      severity: 'advisory',
      icon: 'droplets',
    });
  }

  // 3. UV Protection
  const todayUv = today?.uvIndexMax ?? 0;
  if (todayUv >= 6) {
    recommendations.push({
      id: 'uv-protection',
      title: 'Apply broad-spectrum SPF 30+ sun protection',
      action: 'Wear UV-blocking sunglasses and seek shade between 10:00 and 16:00 local time.',
      explanation: `Shown because today's peak UV index reaches ${todayUv.toFixed(1)}, which is classified as ${todayUv >= 8 ? 'very high' : 'high'} solar exposure.`,
      severity: todayUv >= 8 ? 'caution' : 'advisory',
      icon: 'sun',
    });
  }

  // 4. Wind awareness
  const peakWindKmh = Math.max(
    current.windSpeedKmh,
    today?.windSpeedMaxKmh ?? 0,
  );
  if (peakWindKmh >= 30) {
    recommendations.push({
      id: 'wind-caution',
      title: 'Secure loose items & expect gusty crosswinds',
      action: 'Use extra caution when cycling, driving high-profile vehicles, or walking near open corridors.',
      explanation: `Shown because sustained winds are ${formatWindSpeed(current.windSpeedKmh, unit)} with daily gusts/max winds reaching ${formatWindSpeed(peakWindKmh, unit)}.`,
      severity: peakWindKmh >= 50 ? 'caution' : 'advisory',
      icon: 'wind',
    });
  }

  // 5. Optimal / Balanced outdoor guidance when few hazards exist
  if (recommendations.length < 2) {
    const tempRangeText = today
      ? `${formatTemp(today.tempMinC, unit)} to ${formatTemp(today.tempMaxC, unit)}`
      : formatTemp(current.temperatureC, unit);

    recommendations.push({
      id: 'favorable-conditions',
      title: 'Favorable conditions for outdoor activity',
      action: 'Balanced temperatures and low precipitation risk make this an ideal window for walking, transit, or outdoor work.',
      explanation: `Shown because today's forecast spans ${tempRangeText} with ${todayPrecipProb}% rain probability and ${formatWindSpeed(current.windSpeedKmh, unit)} winds.`,
      severity: 'optimal',
      icon: 'compass',
    });
  }

  // Ensure hydration tip is always helpful when humidity is high + warmish, or diurnal swing is wide
  if (
    recommendations.length < 3 &&
    today &&
    today.tempMaxC - today.tempMinC >= 10
  ) {
    recommendations.push({
      id: 'diurnal-swing',
      title: 'Dress in adaptable layers for day-to-night temperature shift',
      action: 'Bring a light outer layer if you will be out past sunset.',
      explanation: `Shown because temperatures swing by ${Math.round(
        unit === 'F'
          ? ((today.tempMaxC - today.tempMinC) * 9) / 5
          : today.tempMaxC - today.tempMinC,
      )}°${unit} today (from ${formatTemp(today.tempMinC, unit)} low to ${formatTemp(today.tempMaxC, unit)} high).`,
      severity: 'advisory',
      icon: 'coat',
    });
  }

  return recommendations.slice(0, 4);
}
