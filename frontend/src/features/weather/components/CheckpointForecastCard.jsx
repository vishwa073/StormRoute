
import {
  Wind,
  CloudRain,
  Snowflake,
  MapPin,
  Clock3,
  Navigation,
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
} from "lucide-react";

function formatValue(value, unit) {
  if (value === null || value === undefined) return "Unavailable";
  return `${value} ${unit}`;
}

function getRiskStyle(risk) {
  const level = String(
    risk?.label || risk?.overall_risk || risk?.level || "Unavailable"
  ).toLowerCase();

  if (level.includes("no travel")) {
    return {
      label: "No Travel",
      style: "bg-red-500/15 text-red-700 dark:text-red-300",
      dot: "bg-red-600",
    };
  }

  if (level.includes("severe")) {
    return {
      label: "Severe",
      style: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
      dot: "bg-rose-500",
    };
  }

  if (level.includes("high")) {
    return {
      label: "High",
      style: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
      dot: "bg-orange-500",
    };
  }

  if (level.includes("moderate")) {
    return {
      label: "Moderate",
      style: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
      dot: "bg-amber-500",
    };
  }

  if (level.includes("low")) {
    return {
      label: "Low",
      style: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      dot: "bg-emerald-500",
    };
  }

  return {
    label: "Unavailable",
    style: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
    dot: "bg-slate-400",
  };
}

function WeatherMetric({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-xl border border-app-border bg-app-panel/70 p-3 sm:p-4">
      <div className="flex items-center gap-2 text-app-text-muted">
        <Icon size={17} />
        <span className="text-xs font-medium">{label}</span>
      </div>

      <p className="mt-3 text-lg sm:text-xl font-semibold text-app-text">
        {value}
      </p>

      <p className="mt-1 text-xs text-app-text-muted">
        {description}
      </p>
    </div>
  );
}

export default function CheckpointForecastCard({ checkpoint, pageNumber }) {
  if (!checkpoint) return null;

  const forecast = checkpoint.forecast;
  const risk = getRiskStyle(checkpoint.risk);
  const weatherAvailable =
    checkpoint.forecastAvailable && forecast;

  const wind = weatherAvailable
    ? formatValue(forecast.wind_mph, "mph")
    : "Unavailable";

  const rain = weatherAvailable
    ? formatValue(forecast.rain_inches_per_hour, "in/hr")
    : "Unavailable";

  const snow = weatherAvailable
    ? formatValue(forecast.snow_inches_per_hour, "in/hr")
    : "Unavailable";

  return (
    <article className="flex size-full flex-col overflow-hidden bg-app-surface text-app-text">
      {/* Decorative top strip */}
      <div className="h-1.5 shrink-0 bg-gradient-to-r from-app-accent via-orange-400 to-amber-400" />

      <div className="flex flex-1 flex-col p-5 sm:p-7 lg:p-9">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-semibold text-app-text-muted">
              Weather field report
            </p>

            <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
              {String(pageNumber).padStart(2, "0")}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${risk.style}`}
          >
            <span className={`size-2 rounded-full ${risk.dot}`} />
            {risk.label} Risk
          </span>
        </div>

        {/* Location */}
        <div className="mt-5 sm:mt-7">
          <div className="flex items-center gap-2 text-app-accent">
            <MapPin size={17} />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Checkpoint location
            </span>
          </div>

          <h2 className="mt-2 text-xl sm:text-2xl font-semibold leading-tight">
            {checkpoint.locationName || "Checkpoint location"}
          </h2>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-app-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Navigation size={14} />
              {checkpoint.distanceFromOriginMiles ?? "—"} miles from origin
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={14} />
              {checkpoint.arrivalTime
                ? new Date(checkpoint.arrivalTime).toLocaleString()
                : "Arrival time unavailable"}
            </span>
          </div>
        </div>

        <div className="my-5 sm:my-6 border-t border-app-border" />

        {/* Weather readings */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-sm sm:text-base">
              Weather conditions
            </h3>

            <span className="text-[10px] sm:text-xs text-app-text-muted">
              Forecast at selected time
            </span>
          </div>

          {weatherAvailable ? (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
              <WeatherMetric
                icon={Wind}
                label="Wind"
                value={wind}
                description="Wind speed"
              />

              <WeatherMetric
                icon={CloudRain}
                label="Rain"
                value={rain}
                description="Hourly rainfall"
              />

              <WeatherMetric
                icon={Snowflake}
                label="Snow"
                value={snow}
                description="Hourly snowfall"
              />
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-app-border bg-app-panel p-4">
              <CircleHelp className="shrink-0 text-app-text-muted" />
              <div>
                <p className="text-sm font-medium">Forecast unavailable</p>
                <p className="mt-1 text-xs text-app-text-muted">
                  Weather readings are not available for this checkpoint
                  at the selected forecast time.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Risk explanation */}
        <div className="mt-4 sm:mt-5 rounded-xl border border-app-border bg-app-panel/70 p-3 sm:p-4">
          <div className="flex items-center gap-2">
            {checkpoint.risk?.no_travel ? (
              <AlertTriangle className="text-red-500" size={17} />
            ) : (
              <CheckCircle2 className="text-app-accent" size={17} />
            )}

            <h3 className="text-sm font-semibold">Risk assessment</h3>
          </div>

          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-app-text-muted">
            {checkpoint.risk?.reason ||
              "No additional risk explanation is available for this checkpoint."}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-5 flex items-center justify-between gap-3">
          <span className="text-[10px] sm:text-xs uppercase tracking-wider text-app-text-muted">
            StormRoute · Weather intelligence
          </span>

          <span className="text-xs font-semibold text-app-text-muted">
            {pageNumber}
          </span>
        </div>
      </div>
    </article>
  );
}
