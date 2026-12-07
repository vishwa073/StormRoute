
import React from "react";
import {
  Clock,
  MapPin,
  Wind,
  CloudRain,
  Snowflake,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

const RISK_STYLES = {
  low: "bg-green-500/10 text-green-600 border-green-500/20",
  moderate: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  high: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  severe: "bg-red-500/10 text-red-600 border-red-500/20",
  no_travel: "bg-red-500/10 text-red-600 border-red-500/20",
  unavailable: "bg-app-panel text-app-text-muted border-app-border",
};

function formatDate(value) {
  if (!value) return "Unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unavailable";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatValue(value, suffix) {
  if (value === null || value === undefined || value === "") {
    return "Unavailable";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return "Unavailable";

  return `${number.toFixed(2)} ${suffix}`;
}

function RiskBadge({ level }) {
  const normalized = (level || "unavailable").toLowerCase();

  const label = normalized.replaceAll("_", " ");

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
        RISK_STYLES[normalized] || RISK_STYLES.unavailable
      }`}
    >
      {label}
    </span>
  );
}

function WeatherMetric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-app-border bg-app-panel p-4">
      <div className="flex items-center gap-2 text-app-text-muted">
        <Icon size={17} />
        <span className="text-sm">{label}</span>
      </div>

      <p className="mt-3 text-lg font-semibold text-app-text">
        {value}
      </p>
    </div>
  );
}

function CheckpointDetails({ checkpoint, loadWeightLb }) {
  if (!checkpoint) {
    return (
      <section className="rounded-2xl border border-app-border bg-app-surface p-6">
        <h2 className="text-lg font-semibold text-app-text">
          Checkpoint details
        </h2>
        <p className="mt-2 text-sm text-app-text-muted">
          Select a checkpoint from the journey timeline to inspect its
          weather and risk report.
        </p>
      </section>
    );
  }

  const weather = checkpoint.weather;
  const risk = checkpoint.risk || {};
  const weatherRisks = risk.weather_risks || {};

  const forecastAvailable =
    checkpoint.forecast_available === true && weather != null;

  const overallRisk = risk.overall_risk || "unavailable";

  return (
    <section className="overflow-hidden rounded-2xl border border-app-border bg-app-surface">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-app-border p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-app-text-muted">
            Selected checkpoint
          </p>

          <h2 className="mt-1 text-xl font-semibold text-app-text">
            {checkpoint.location_name ||
              checkpoint.checkpoint_id ||
              "Checkpoint"}
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-app-text-muted">
            <span className="flex items-center gap-1">
              <MapPin size={15} />
              {Number.isFinite(
                Number(checkpoint.distance_from_origin_miles)
              )
                ? `${Number(
                    checkpoint.distance_from_origin_miles
                  ).toFixed(1)} miles from origin`
                : "Distance unavailable"}
            </span>

            <span className="flex items-center gap-1">
              <Clock size={15} />
              ETA: {formatDate(checkpoint.arrival_time)}
            </span>
          </div>
        </div>

        <RiskBadge level={overallRisk} />
      </div>

      <div className="space-y-6 p-5">
        {/* Weather */}
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-semibold text-app-text">
              Weather conditions
            </h3>

            {forecastAvailable ? (
              <span className="text-xs font-medium text-green-600">
                Forecast available
              </span>
            ) : (
              <span className="text-xs font-medium text-app-text-muted">
                Forecast unavailable
              </span>
            )}
          </div>

          {forecastAvailable ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <WeatherMetric
                  icon={Wind}
                  label="Wind speed"
                  value={formatValue(weather.wind_mph, "mph")}
                />

                <WeatherMetric
                  icon={CloudRain}
                  label="Rain intensity"
                  value={formatValue(
                    weather.rain_inches_per_hour,
                    "in/hr"
                  )}
                />

                <WeatherMetric
                  icon={Snowflake}
                  label="Snow intensity"
                  value={formatValue(
                    weather.snow_inches_per_hour,
                    "in/hr"
                  )}
                />
              </div>

              <p className="mt-3 text-xs text-app-text-muted">
                Forecast measurement time: {formatDate(weather.time)}
              </p>
            </>
          ) : (
            <div className="rounded-xl border border-app-border bg-app-panel p-4">
              <p className="text-sm text-app-text-muted">
                Weather forecast data is not available for this
                checkpoint. Its conditions should not be interpreted
                as safe.
              </p>
            </div>
          )}
        </div>

        {/* Individual risk */}
        <div>
          <h3 className="mb-3 font-semibold text-app-text">
            Weather risk breakdown
          </h3>

          <div className="space-y-3">
            {[
              {
                label: "Wind risk",
                level: weatherRisks.wind,
                icon: Wind,
              },
              {
                label: "Rain risk",
                level: weatherRisks.rain,
                icon: CloudRain,
              },
              {
                label: "Snow risk",
                level: weatherRisks.snow,
                icon: Snowflake,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-app-border p-3"
                >
                  <div className="flex items-center gap-2 text-sm text-app-text">
                    <Icon size={17} className="text-app-text-muted" />
                    {item.label}
                  </div>

                  <RiskBadge level={item.level} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Safety assessment */}
        <div
          className={`rounded-xl border p-4 ${
            risk.no_travel
              ? "border-red-500/30 bg-red-500/5"
              : "border-app-border bg-app-panel"
          }`}
        >
          <div className="flex items-start gap-3">
            {risk.no_travel ? (
              <ShieldAlert
                className="mt-0.5 shrink-0 text-red-500"
                size={21}
              />
            ) : overallRisk === "unavailable" ? (
              <AlertTriangle
                className="mt-0.5 shrink-0 text-app-text-muted"
                size={21}
              />
            ) : (
              <ShieldCheck
                className="mt-0.5 shrink-0 text-app-text-muted"
                size={21}
              />
            )}

            <div>
              <h3 className="font-semibold text-app-text">
                {risk.no_travel
                  ? "No travel recommended"
                  : overallRisk === "unavailable"
                    ? "Risk assessment unavailable"
                    : "Safety assessment"}
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-app-text-muted">
                {risk.reason ||
                  "No additional risk explanation is available."}
              </p>
            </div>
          </div>
        </div>

        {/* Load information */}
        {loadWeightLb !== undefined && loadWeightLb !== null && (
          <div className="flex items-center justify-between gap-3 border-t border-app-border pt-4">
            <span className="text-sm text-app-text-muted">
              Truck load weight
            </span>

            <span className="text-sm font-semibold text-app-text">
              {Number(loadWeightLb).toLocaleString()} lb
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

export default CheckpointDetails;
