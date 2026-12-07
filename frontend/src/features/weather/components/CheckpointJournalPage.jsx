import {
  MapPin,
  Clock3,
  Wind,
  CloudRain,
  Snowflake,
  Navigation,
  AlertTriangle,
  ShieldCheck,
  CloudOff,
} from "lucide-react";

const COLORS = {
  paper: "#E8DFC9",
  ink: "#174C50",
  muted: "#566C63",
  teal: "#244B40",
  sage: "#D3E0D5",
  gold: "#D9B878",
  coral: "#C98270",
  charcoal: "#202326",
};

const RISK_STYLES = {
  low: { background: "#D3E0D5", color: "#174C50" },
  moderate: { background: "#D9B878", color: "#393326" },
  high: { background: "#D98270", color: "#302321" },
  severe: { background: "#A94F46", color: "#FFFFFF" },
  "no travel": { background: "#722F35", color: "#FFFFFF" },
  unavailable: { background: "#B8B8B0", color: "#303638" },
};

function getRiskStyle(value) {
  const key = String(value || "unavailable")
    .toLowerCase()
    .replaceAll("_", " ");

  return RISK_STYLES[key] || RISK_STYLES.unavailable;
}

function formatValue(value, unit) {
  if (value === null || value === undefined || value === "") {
    return "Unavailable";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return "Unavailable";

  return `${number.toFixed(2).replace(/\.?0+$/, "")} ${unit}`;
}

function formatArrival(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function WeatherMetric({ icon: Icon, label, value, unit, risk }) {
  const style = getRiskStyle(risk);

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: COLORS.sage,
        color: COLORS.ink,
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon size={17} strokeWidth={1.7} />
          <span className="text-xs font-semibold tracking-wide">{label}</span>
        </div>

        <span
          className="rounded-full px-2 py-1 text-[9px] font-bold uppercase"
          style={{
            background: style.background,
            color: style.color,
          }}
        >
          {risk || "Unavailable"}
        </span>
      </div>

      <p className="text-2xl font-semibold tracking-tight">
        {formatValue(value, unit)}
      </p>
    </div>
  );
}

export default function CheckpointJournalPage({
  checkpoint,
  pageNumber,
  totalCheckpoints,
}) {
  if (!checkpoint) return null;

  const weather = checkpoint.weather || {};
  const risk = checkpoint.risk || {};
  const weatherRisks = risk.weather_risks || {};

  const overallRisk = (risk.overall_risk || "Unavailable")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
  const overallStyle = getRiskStyle(overallRisk);

  const forecastAvailable =
    checkpoint.forecastAvailable ?? checkpoint.forecast_available ?? false;

  const wind = weather.wind_mph ?? weather.wind_speed_mph;
  const rain = weather.rain_inches_per_hour ?? weather.rain_in_per_hour;
  const snow = weather.snow_inches_per_hour ?? weather.snow_in_per_hour;

  const noTravel = risk.no_travel === true;

  return (
    <article
      className="relative flex min-h-[520px] w-full flex-col overflow-hidden px-6 py-7 sm:min-h-[600px] sm:px-10 sm:py-9"
      style={{
        background:
          "linear-gradient(145deg, #EDE3CE 0%, #E4D8C0 55%, #DCD1B9 100%)",
        color: COLORS.ink,
      }}
    >
      {/* Editorial header */}
      <div className="mb-7 flex items-center justify-between border-b border-[#B9AD96] pb-4">
        <span className="text-[10px] font-bold tracking-[0.22em]">
          STORMROUTE JOURNAL
        </span>

        <span
          className="text-[10px] tracking-[0.18em]"
          style={{ color: COLORS.muted }}
        >
          FIELD REPORT
        </span>
      </div>

      {/* Checkpoint heading */}
      <div className="mb-6">
        <p
          className="mb-2 text-[10px] font-bold tracking-[0.25em]"
          style={{ color: COLORS.muted }}
        >
          CHECKPOINT {String(pageNumber).padStart(2, "0")}
        </p>

        <h2 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">
          {checkpoint.locationName ||
            checkpoint.location_name ||
            `Checkpoint ${pageNumber}`}
        </h2>

        <div
          className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs"
          style={{ color: COLORS.muted }}
        >
          <span className="flex items-center gap-1.5">
            <Navigation size={14} />
            {checkpoint.distanceFromOriginMiles ??
              checkpoint.distance_from_origin_miles ??
              "—"}{" "}
            miles from origin
          </span>

          <span className="flex items-center gap-1.5">
            <Clock3 size={14} />
            ETA:{" "}
            {formatArrival(checkpoint.arrivalTime || checkpoint.arrival_time)}
          </span>
        </div>
      </div>

      {/* Overall risk */}
      <div
        className="mb-6 rounded-xl p-4"
        style={{
          background: COLORS.teal,
          color: "#F2EBDD",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-semibold tracking-[0.2em] text-[#B9CEC0]">
              OVERALL WEATHER RISK
            </p>

            <p className="text-xl font-semibold">{overallRisk}</p>
          </div>

          <div
            className="flex h-11 w-11 items-center justify-center rounded-full"
            style={{
              background: overallStyle.background,
              color: overallStyle.color,
            }}
          >
            {noTravel ? <AlertTriangle size={21} /> : <ShieldCheck size={21} />}
          </div>
        </div>

        {noTravel && (
          <p className="mt-3 border-t border-white/20 pt-3 text-xs leading-5 text-[#F4D8D0]">
            No-travel condition identified at this checkpoint.
          </p>
        )}

        {risk.reason && (
          <p className="mt-3 text-xs leading-5 text-[#D6E1D8]">{risk.reason}</p>
        )}
      </div>

      {/* Weather conditions */}
      <div className="mb-5">
        <p
          className="mb-3 text-[10px] font-bold tracking-[0.22em]"
          style={{ color: COLORS.muted }}
        >
          WEATHER CONDITIONS
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <WeatherMetric
            icon={Wind}
            label="WIND"
            value={wind}
            unit="mph"
            risk={weatherRisks.wind}
          />

          <WeatherMetric
            icon={CloudRain}
            label="RAIN"
            value={rain}
            unit="in/hr"
            risk={weatherRisks.rain}
          />

          <WeatherMetric
            icon={Snowflake}
            label="SNOW"
            value={snow}
            unit="in/hr"
            risk={weatherRisks.snow}
          />
        </div>
      </div>

      {/* Forecast status */}
      <div
        className="mt-auto rounded-lg border p-3"
        style={{
          borderColor: "#B9AD96",
          background: "#DDD3BD",
        }}
      >
        <div className="flex items-start gap-3">
          {forecastAvailable ? (
            <ShieldCheck size={19} className="mt-0.5 shrink-0" />
          ) : (
            <CloudOff size={19} className="mt-0.5 shrink-0" />
          )}

          <div>
            <p className="text-xs font-semibold">
              {forecastAvailable
                ? "Forecast available"
                : "Forecast unavailable"}
            </p>

            <p
              className="mt-1 text-[11px] leading-5"
              style={{ color: COLORS.muted }}
            >
              {forecastAvailable
                ? "Weather forecast data is available for this checkpoint."
                : "No matching forecast data is available. Weather conditions are not assumed."}
            </p>
          </div>
        </div>
      </div>

      {/* Page footer */}
      <div
        className="mt-5 flex items-center justify-between text-[10px] tracking-widest"
        style={{ color: COLORS.muted }}
      >
        <span>WEATHER FIELD NOTES</span>
        <span>
          {pageNumber} / {totalCheckpoints}
        </span>
      </div>
    </article>
  );
}
