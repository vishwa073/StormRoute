
import { WEATHER_FORECAST_CONFIG } from "../constants/weatherConstants";

/**
 * Generates deterministic demo weather data.
 *
 * This data is ONLY for visual demonstration.
 * It does not modify backend forecasts or route recommendations.
 */
export function createDemoForecast(route, departureTime) {
  const realHeatmap = route?.heatmap_weather;
  const realCheckpoints = realHeatmap?.checkpoints || [];

  if (!realCheckpoints.length) {
    return {
      forecast_start_time: departureTime || null,
      forecast_end_time: null,
      forecast_hours: WEATHER_FORECAST_CONFIG.maxHours,
      checkpoints: [],
    };
  }

  const startTime = new Date(
    departureTime || realHeatmap.forecast_start_time
  );

  if (Number.isNaN(startTime.getTime())) {
    return {
      forecast_start_time: null,
      forecast_end_time: null,
      forecast_hours: WEATHER_FORECAST_CONFIG.maxHours,
      checkpoints: [],
    };
  }

  const maxHours = WEATHER_FORECAST_CONFIG.maxHours;

  const endTime = new Date(
    startTime.getTime() + maxHours * 60 * 60 * 1000
  );

  const demoCheckpoints = realCheckpoints.map((checkpoint, index) => {
    const hourly_forecasts = [];

    for (let hour = 0; hour <= maxHours; hour++) {
      let wind = 8;
      let rain = 0;
      let snow = 0;

      // Simulated weather progression.
      if (hour >= 12 && index === 1) {
        rain = 0.15;
      }

      if (hour >= 24 && index === 2) {
        rain = 0.3;
      }

      if (hour >= 24 && index === 3) {
        wind = 38;
      }

      if (hour >= 36 && index === 3) {
        rain = 0.6;
      }

      if (hour >= 36 && index >= 4) {
        rain = 1.2;
      }

      if (hour >= 36 && index >= 4) {
        wind = 58;
      }

      hourly_forecasts.push({
        time: new Date(
          startTime.getTime() + hour * 60 * 60 * 1000
        ).toISOString(),
        wind_mph: wind,
        rain_inches_per_hour: rain,
        snow_inches_per_hour: snow,
      });
    }

    return {
      ...checkpoint,
      hourly_forecasts,
    };
  });

  return {
    forecast_start_time: startTime.toISOString(),
    forecast_end_time: endTime.toISOString(),
    forecast_hours: maxHours,
    checkpoints: demoCheckpoints,
  };
}
