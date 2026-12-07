import { useEffect, useState } from "react";
import { CloudSun, Map, RefreshCw } from "lucide-react";

import useWeatherForecast from "../hooks/useWeatherForecast";
import WeatherMap from "./WeatherMap";
import WeatherRiskLegend from "./WeatherRiskLegend";
import ForecastTimeline from "./ForecastTimeline";
import CheckpointForecastList from "./CheckpointForecastList";
import DemoScenarioToggle from "./demo/DemoScenarioToggle";
export default function WeatherHeatmap({ route, journey }) {
  const [isDemoMode, setIsDemoMode] = useState(false);

  const {
    selectedHour,
    selectedTime,
    timestamps,
    checkpointForecasts,
    selectedCheckpoint,
    selectedCheckpointId,
    forecastSummary,
    setSelectedHour,
    selectCheckpoint,
    clearSelectedCheckpoint,
  } = useWeatherForecast(
    route,
    journey?.departure_time,
    isDemoMode,
    journey?.load_weight_lb,
  );

  // Clear checkpoint selection when the displayed route changes.
  useEffect(() => {
    clearSelectedCheckpoint();
  }, [route, clearSelectedCheckpoint]);

  if (!route) {
    return (
      <section className="rounded-2xl border border-app-border bg-app-surface p-6">
        <p className="text-sm text-app-text-muted">
          Select a route to view its weather heatmap.
        </p>
      </section>
    );
  }

  const geometry = route.geometry || [];

  return (
    <section className="space-y-6">
      {/* Section heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-app-accent">
            <CloudSun size={19} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">
              Weather intelligence
            </span>
          </div>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-app-text sm:text-3xl">
            Route weather heatmap
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-app-text-muted">
            Explore forecast conditions at checkpoints along this route. Change
            the forecast hour to see how weather risk evolves throughout the
            journey.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-app-text-muted">
          <Map size={15} />
          <span>{forecastSummary.total} checkpoints</span>
        </div>
      </div>
      <DemoScenarioToggle
        isDemoMode={isDemoMode}
        onModeChange={(enabled) => {
          setIsDemoMode(enabled);
          setSelectedHour(0);
          clearSelectedCheckpoint();
        }}
      />

      {isDemoMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
          <p className="text-sm font-semibold text-amber-600">
            Demo scenario active
          </p>
          <p className="mt-1 text-xs text-app-text-muted">
            Simulated weather conditions are being displayed. These values are
            not live forecasts and do not affect route recommendations.
          </p>
        </div>
      )}
      {/* Forecast availability summary */}
      <div className="grid grid-cols-3 gap-3">
        <SummaryItem label="Total checkpoints" value={forecastSummary.total} />
        <SummaryItem
          label="Forecast available"
          value={forecastSummary.available}
        />
        <SummaryItem label="Unavailable" value={forecastSummary.unavailable} />
      </div>

      {/* Heatmap */}
      <div className="overflow-hidden rounded-2xl border border-app-border bg-app-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-app-border px-4 py-4 sm:px-5">
          <div>
            <h3 className="font-semibold text-app-text">
              Weather conditions along the route
            </h3>
            <p className="mt-1 text-xs text-app-text-muted">
              Forecast checkpoint risk visualization
            </p>
          </div>

          <div className="rounded-lg bg-app-panel px-3 py-2 text-xs font-medium text-app-text">
            {selectedTime
              ? new Date(selectedTime).toLocaleString()
              : "Forecast unavailable"}
          </div>
        </div>

        <div className="h-[380px] sm:h-[480px]">
          {geometry.length > 0 ? (
            <WeatherMap
              geometry={geometry}
              checkpoints={checkpointForecasts}
              selectedCheckpointId={selectedCheckpointId}
              onCheckpointSelect={selectCheckpoint}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-app-text-muted">
              <Map size={28} />
              <p className="text-sm">Route geometry is unavailable.</p>
            </div>
          )}
        </div>

        <div className="border-t border-app-border px-4 py-4 sm:px-5">
          <WeatherRiskLegend />
        </div>
      </div>

      {/* Forecast timeline */}
      <div className="rounded-2xl border border-app-border bg-app-surface p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <RefreshCw size={17} className="text-app-accent" />
          <h3 className="font-semibold text-app-text">Forecast timeline</h3>
        </div>

        <ForecastTimeline
          selectedHour={selectedHour}
          selectedTime={selectedTime}
          onHourChange={setSelectedHour}
        />
      </div>

      {/* Checkpoint forecasts */}
      <CheckpointForecastList
        checkpoints={route.checkpoints || []}
        selectedCheckpointId={selectedCheckpointId}
        onCheckpointSelect={selectCheckpoint}
        route={route}
        journey={journey}
      />
    </section>
  );
}

function SummaryItem({ label, value }) {
  return (
    <div className="rounded-xl border border-app-border bg-app-panel p-3 sm:p-4">
      <p className="text-xs text-app-text-muted">{label}</p>
      <p className="mt-2 text-xl font-bold tabular-nums text-app-text">
        {value}
      </p>
    </div>
  );
}
