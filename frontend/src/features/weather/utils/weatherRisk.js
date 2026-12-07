
import {
  WEATHER_RISK_LEVELS,
  WEATHER_THRESHOLDS,
} from "../constants/weatherConstants";

function isValidMeasurement(value) {
  return (
    value !== null &&
    value !== undefined &&
    typeof value !== "boolean" &&
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  );
}

export function getWindRisk(value) {
  if (!isValidMeasurement(value)) return null;

  const wind = Number(value);
  const thresholds = WEATHER_THRESHOLDS.wind;

  if (wind >= thresholds.noTravel) return 4;
  if (wind >= thresholds.severe) return 3;
  if (wind >= thresholds.high) return 2;
  if (wind >= thresholds.moderate) return 1;

  return 0;
}

export function getRainRisk(value) {
  if (!isValidMeasurement(value)) return null;

  const rain = Number(value);
  const thresholds = WEATHER_THRESHOLDS.rain;

  if (rain > thresholds.noTravel) return 4;
  if (rain >= thresholds.severe) return 3;
  if (rain >= thresholds.high) return 2;
  if (rain >= thresholds.moderate) return 1;

  return 0;
}

export function getSnowRisk(value) {
  if (!isValidMeasurement(value)) return null;

  const snow = Number(value);
  const thresholds = WEATHER_THRESHOLDS.snow;

  if (snow > thresholds.noTravel) return 4;
  if (snow >= thresholds.severe) return 3;
  if (snow >= thresholds.high) return 2;
  if (snow >= thresholds.moderate) return 1;

  return 0;
}

/**
 * Calculate individual weather risks and apply
 * truck load-dependent safety rules.
 */
export function getWeatherRiskBreakdown(
  forecast,
  loadWeightLb = null
) {
  if (!forecast) {
    return {
      wind: null,
      rain: null,
      snow: null,
      overall: null,
    };
  }

  let wind = getWindRisk(forecast.wind_mph);
  const rain = getRainRisk(forecast.rain_inches_per_hour);
  const snow = getSnowRisk(forecast.snow_inches_per_hour);

  // Incomplete weather must not be classified as safe.
  if ([wind, rain, snow].some((risk) => risk === null)) {
    return {
      wind,
      rain,
      snow,
      overall: null,
    };
  }

  // Missing load information prevents load-aware assessment.
  if (!isValidMeasurement(loadWeightLb)) {
    return {
      wind,
      rain,
      snow,
      overall: null,
    };
  }

  const windMph = Number(forecast.wind_mph);
  const load = Number(loadWeightLb);

  // Absolute wind safety restriction.
  if (windMph >= 55) {
    return {
      wind,
      rain,
      snow,
      overall: 4,
    };
  }

  // Heavy-load no-travel restriction.
  if (windMph >= 45 && load > 30000) {
    return {
      wind,
      rain,
      snow,
      overall: 4,
    };
  }

  // Heavy-load severe-risk restriction.
  if (
    windMph >= 35 &&
    windMph < 45 &&
    load > 40000
  ) {
    wind = 3;
  }

  return {
    wind,
    rain,
    snow,
    overall: Math.max(wind, rain, snow),
  };
}

export function getWeatherRisk(
  forecast,
  loadWeightLb = null
) {
  return getWeatherRiskBreakdown(
    forecast,
    loadWeightLb
  ).overall;
}

export function getRiskDetails(severity) {
  if (severity === null || severity === undefined) {
    return WEATHER_RISK_LEVELS.UNAVAILABLE;
  }

  return (
    Object.values(WEATHER_RISK_LEVELS).find(
      (level) => level.severity === severity
    ) || WEATHER_RISK_LEVELS.UNAVAILABLE
  );
}
