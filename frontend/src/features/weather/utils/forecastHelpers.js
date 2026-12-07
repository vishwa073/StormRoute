export function getForecastTimestamps(checkpoints = []) {
  const timestamps = checkpoints.flatMap((checkpoint) =>
    (checkpoint.hourly_forecasts || [])
      .map((forecast) => forecast.time)
      .filter((time) => time && !Number.isNaN(Date.parse(time))),
  );

  return [...new Set(timestamps)].sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime(),
  );
}

export function getForecastAtHour(
  timestamps = [],
  hour = 0,
  forecastStartTime = null,
) {
  if (!forecastStartTime) return null;

  const normalizedHour = Math.min(48, Math.max(0, Number(hour) || 0));

  const startTime = new Date(forecastStartTime).getTime();

  if (Number.isNaN(startTime)) return null;

  const targetTime = startTime + normalizedHour * 60 * 60 * 1000;

  return new Date(targetTime).toISOString();
}

export function getCheckpointForecast(checkpoint, selectedTime) {
  if (!checkpoint || !selectedTime) return null;

  return (
    checkpoint.hourly_forecasts?.find(
      (forecast) => forecast.time === selectedTime,
    ) || null
  );
}

export function getNearestForecast(checkpoint, selectedTime) {
  if (!checkpoint || !selectedTime) return null;

  const forecasts = checkpoint.hourly_forecasts || [];

  if (!forecasts.length) return null;

  const targetTime = new Date(selectedTime).getTime();

  let nearest = null;
  let smallestDifference = Infinity;

  for (const forecast of forecasts) {
    const forecastTime = new Date(forecast.time).getTime();

    if (Number.isNaN(forecastTime)) continue;

    const difference = Math.abs(forecastTime - targetTime);

    if (difference < smallestDifference) {
      smallestDifference = difference;
      nearest = forecast;
    }
  }

  // Don't silently use a forecast from a distant hour.
  return smallestDifference <= 30 * 60 * 1000 ? nearest : null;
}

export function getForecastHourOffset(timestamps = [], selectedTime) {
  if (!timestamps.length || !selectedTime) return 0;

  const start = new Date(timestamps[0]).getTime();
  const selected = new Date(selectedTime).getTime();

  return Math.max(0, Math.round((selected - start) / 3600000));
}
