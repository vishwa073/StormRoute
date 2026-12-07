import {
  getForecastTimestamps,
  getForecastAtHour,
  getNearestForecast,
} from "../utils/forecastHelpers";

import {
  
  getWeatherRiskBreakdown,
  getRiskDetails,
} from "../utils/weatherRisk";
import { createDemoForecast } from "../data/demoForecast";
import { WEATHER_FORECAST_CONFIG } from "../constants/weatherConstants";
import { useCallback, useMemo, useState } from "react";
export default function useWeatherForecast(
  route,
  departureTime,
  isDemoMode = false,
  loadWeightLb = null,
) {
  const [selectedHour, setSelectedHour] = useState(
    WEATHER_FORECAST_CONFIG.defaultHour,
  );

  const [selectedCheckpointId, setSelectedCheckpointId] = useState(null);

  // Get hourly forecast data from the selected route.
  const liveHeatmapData = route?.heatmap_weather;

  const demoHeatmapData = useMemo(
    () => createDemoForecast(route, departureTime),
    [route, departureTime],
  );

  const heatmapData = isDemoMode ? demoHeatmapData : liveHeatmapData;

  const heatmapCheckpoints = useMemo(
    () => heatmapData?.checkpoints || [],
    [heatmapData],
  );

  const routeCheckpoints = useMemo(() => route?.checkpoints || [], [route]);

  // Build a chronological list of available forecast times.
  const timestamps = useMemo(
    () => getForecastTimestamps(heatmapCheckpoints),
    [heatmapCheckpoints],
  );

  // Resolve the selected slider position to a real forecast timestamp.
  // Use the actual journey departure time as the timeline anchor.
  const forecastStartTime = departureTime || heatmapData?.forecast_start_time;

  const selectedTime = useMemo(
    () => getForecastAtHour(timestamps, selectedHour, forecastStartTime),
    [timestamps, selectedHour, forecastStartTime],
  );

  // Match weather forecasts with their corresponding route checkpoints.
  const checkpointForecasts = useMemo(() => {
    const metadataMap = new Map(
      routeCheckpoints.map((checkpoint) => [
        checkpoint.checkpoint_id,
        checkpoint,
      ]),
    );

    return heatmapCheckpoints.map((checkpoint) => {
      const metadata = metadataMap.get(checkpoint.checkpoint_id);

      const forecast = getNearestForecast(checkpoint, selectedTime);

      const riskBreakdown = getWeatherRiskBreakdown(forecast, loadWeightLb);

      const severity = riskBreakdown.overall;

      return {
        checkpointId: checkpoint.checkpoint_id,

        latitude: checkpoint.latitude,
        longitude: checkpoint.longitude,

        locationName:
          metadata?.location_name ||
          metadata?.location?.name ||
          `Checkpoint ${checkpoint.checkpoint_id}`,

        distanceFromOrigin: metadata?.distance_from_origin_miles ?? null,

        arrivalTime: metadata?.arrival_time ?? null,

        forecast,

        forecastAvailable: severity !== null,
        riskSeverity: severity,
        risk: getRiskDetails(severity),

        riskBreakdown,
      };
    });
  }, [heatmapCheckpoints, routeCheckpoints, selectedTime, loadWeightLb]);

  // Get the currently selected checkpoint.
  const selectedCheckpoint = useMemo(
    () =>
      checkpointForecasts.find(
        (checkpoint) => checkpoint.checkpointId === selectedCheckpointId,
      ) || null,
    [checkpointForecasts, selectedCheckpointId],
  );

  // Summary information for the currently selected forecast.
  const forecastSummary = useMemo(() => {
    const available = checkpointForecasts.filter(
      (checkpoint) => checkpoint.forecastAvailable,
    );

    const unavailable = checkpointForecasts.length - available.length;

    const riskCounts = {
      low: 0,
      moderate: 0,
      high: 0,
      severe: 0,
      noTravel: 0,
    };

    available.forEach((checkpoint) => {
      switch (checkpoint.riskSeverity) {
        case 0:
          riskCounts.low++;
          break;
        case 1:
          riskCounts.moderate++;
          break;
        case 2:
          riskCounts.high++;
          break;
        case 3:
          riskCounts.severe++;
          break;
        case 4:
          riskCounts.noTravel++;
          break;
        default:
          break;
      }
    });

    return {
      total: checkpointForecasts.length,
      available: available.length,
      unavailable,
      riskCounts,
    };
  }, [checkpointForecasts]);

  // Keep slider values within the supported 0–48 hour range.
  const updateSelectedHour = (hour) => {
    const normalizedHour = Math.min(
      WEATHER_FORECAST_CONFIG.maxHours,
      Math.max(0, Number(hour) || 0),
    );

    setSelectedHour(normalizedHour);
  };

  const selectCheckpoint = useCallback((checkpointId) => {
    setSelectedCheckpointId(checkpointId);
  }, []);

  const clearSelectedCheckpoint = useCallback(() => {
    setSelectedCheckpointId(null);
  }, []);

  return {
    selectedHour,
    selectedTime,
    timestamps,

    checkpointForecasts,
    selectedCheckpoint,
    selectedCheckpointId,

    forecastSummary,

    setSelectedHour: updateSelectedHour,
    selectCheckpoint,
    clearSelectedCheckpoint,
  };
}
