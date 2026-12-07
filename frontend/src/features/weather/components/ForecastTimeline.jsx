
import { Clock3 } from "lucide-react";
import {
  formatForecastDateTime,
  formatForecastHour,
} from "../utils/weatherFormatters";
import { WEATHER_FORECAST_CONFIG } from "../constants/weatherConstants";

export default function ForecastTimeline({
  selectedHour,
  selectedTime,
  onHourChange,
}) {
  const maxHours = WEATHER_FORECAST_CONFIG.maxHours;

  return (
    <section className="rounded-2xl border border-app-border bg-app-surface p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-app-panel flex items-center justify-center">
            <Clock3 size={18} className="text-app-accent" />
          </div>

          <div>
            <h3 className="font-semibold text-app-text">
              Forecast Timeline
            </h3>
            <p className="text-xs text-app-text-muted mt-0.5">
              Explore weather conditions over the next 48 hours
            </p>
          </div>
        </div>

        <span className="text-sm font-semibold text-app-accent">
          {formatForecastHour(selectedHour)}
        </span>
      </div>

      {/* Slider */}
      <div className="space-y-3">
        <input
          type="range"
          min={0}
          max={maxHours}
          step={1}
          value={selectedHour}
          onChange={(event) =>
            onHourChange?.(Number(event.target.value))
          }
          className="w-full h-2 cursor-pointer accent-app-accent"
          aria-label="Select forecast hour"
          aria-valuetext={formatForecastHour(selectedHour)}
        />

        <div className="flex justify-between text-xs text-app-text-muted">
          <span>Departure</span>
          <span>12 hours</span>
          <span>24 hours</span>
          <span>36 hours</span>
          <span>48 hours</span>
        </div>
      </div>

      {/* Selected time */}
      <div className="rounded-xl bg-app-panel px-4 py-3">
        <p className="text-xs text-app-text-muted mb-1">
          Forecast valid at
        </p>

        <p className="text-sm font-semibold text-app-text">
          {formatForecastDateTime(selectedTime)}
        </p>
      </div>
    </section>
  );
}
