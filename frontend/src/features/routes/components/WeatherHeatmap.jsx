
import { useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import {
  CloudRain,
  Wind,
  Snowflake,
  Clock3,
  MapPin,
  AlertTriangle,
} from "lucide-react";

const RISK_LEVELS = [
  { label: "Low", color: "#16A36A", severity: 0 },
  { label: "Moderate", color: "#E9C341", severity: 1 },
  { label: "High", color: "#E58A35", severity: 2 },
  { label: "Severe", color: "#D94B4B", severity: 3 },
  { label: "No Travel", color: "#8F242C", severity: 4 },
];

const UNAVAILABLE_COLOR = "#9299A5";

function getWindRisk(value) {
  if (value == null) return null;
  if (value >= 55) return 4;
  if (value >= 45) return 3;
  if (value >= 35) return 2;
  if (value >= 25) return 1;
  return 0;
}

function getRainRisk(value) {
  if (value == null) return null;
  if (value > 1) return 4;
  if (value >= 0.5) return 3;
  if (value >= 0.25) return 2;
  if (value >= 0.1) return 1;
  return 0;
}

function getSnowRisk(value) {
  if (value == null) return null;
  if (value > 3) return 4;
  if (value >= 2) return 3;
  if (value >= 1) return 2;
  if (value >= 0.5) return 1;
  return 0;
}

function getWeatherRisk(forecast) {
  if (!forecast) return null;

  const risks = [
    getWindRisk(forecast.wind_mph),
    getRainRisk(forecast.rain_inches_per_hour),
    getSnowRisk(forecast.snow_inches_per_hour),
  ].filter((value) => value !== null);

  if (!risks.length) return null;

  return Math.max(...risks);
}

function getRiskInfo(severity) {
  if (severity === null || severity === undefined) {
    return {
      label: "Unavailable",
      color: UNAVAILABLE_COLOR,
    };
  }

  return RISK_LEVELS[severity];
}

function formatForecastTime(value) {
  if (!value) return "Forecast unavailable";

  return new Date(value).toLocaleString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatNumber(value, digits = 1) {
  return value === null || value === undefined
    ? "—"
    : Number(value).toFixed(digits);
}

function FitMapBounds({ points }) {
  const map = useMap();

  useMemo(() => {
    if (points.length < 2) return;

    const bounds = points.map((point) => [
      point.latitude,
      point.longitude,
    ]);

    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, points]);

  return null;
}

function WeatherMetric({ icon: Icon, label, value, unit }) {
  return (
    <div className="rounded-xl bg-app-panel p-3 min-w-0">
      <div className="flex items-center gap-2 text-app-text-muted mb-2">
        <Icon size={15} />
        <span className="text-xs">{label}</span>
      </div>
      <div className="text-lg font-semibold text-app-text tabular-nums">
        {value}
      </div>
      <div className="text-xs text-app-text-muted">{unit}</div>
    </div>
  );
}

export default function WeatherHeatmap({ route }) {
  const [selectedHour, setSelectedHour] = useState(0);
  const [selectedCheckpointId, setSelectedCheckpointId] = useState(null);

  const heatmapData = route?.heatmap_weather;
  const heatmapCheckpoints = heatmapData?.checkpoints || [];
  const routeCheckpoints = route?.checkpoints || [];
  const geometry = route?.geometry || [];

  const checkpointMetadata = useMemo(() => {
    return new Map(
      routeCheckpoints.map((checkpoint) => [
        checkpoint.checkpoint_id,
        checkpoint,
      ])
    );
  }, [routeCheckpoints]);

  const timestamps = useMemo(() => {
    const values = heatmapCheckpoints.flatMap((checkpoint) =>
      (checkpoint.hourly_forecasts || [])
        .map((forecast) => forecast.time)
        .filter(Boolean)
    );

    return [...new Set(values)].sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );
  }, [heatmapCheckpoints]);

  const selectedTime = useMemo(() => {
    if (!timestamps.length) return null;

    const index = Math.round(
      (selectedHour / 48) * (timestamps.length - 1)
    );

    return timestamps[index];
  }, [timestamps, selectedHour]);

  const selectedForecasts = useMemo(() => {
    if (!selectedTime) return [];

    return heatmapCheckpoints.map((checkpoint) => {
      const forecasts = checkpoint.hourly_forecasts || [];

      const forecast =
        forecasts.find((item) => item.time === selectedTime) || null;

      const metadata = checkpointMetadata.get(checkpoint.checkpoint_id);

      const severity = getWeatherRisk(forecast);

      return {
        ...checkpoint,
        locationName:
          metadata?.location_name ||
          metadata?.location?.name ||
          `Checkpoint ${checkpoint.checkpoint_id}`,
        distance: metadata?.distance_from_origin_miles,
        arrivalTime: metadata?.arrival_time,
        forecast,
        severity,
        risk: getRiskInfo(severity),
      };
    });
  }, [
    heatmapCheckpoints,
    selectedTime,
    checkpointMetadata,
  ]);

  const mapPoints = useMemo(() => {
    return selectedForecasts.filter(
      (point) =>
        Number.isFinite(point.latitude) &&
        Number.isFinite(point.longitude)
    );
  }, [selectedForecasts]);

  const geometryPoints = useMemo(() => {
    return geometry
      .filter(
        (point) =>
          Number.isFinite(point.latitude) &&
          Number.isFinite(point.longitude)
      )
      .map((point) => [point.latitude, point.longitude]);
  }, [geometry]);

  const mapCenter = mapPoints.length
    ? [mapPoints[0].latitude, mapPoints[0].longitude]
    : geometryPoints.length
      ? geometryPoints[0]
      : [20.5937, 78.9629];

  const selectedCheckpoint = selectedForecasts.find(
    (point) => point.checkpoint_id === selectedCheckpointId
  );

  const availableCount = selectedForecasts.filter(
    (point) => point.severity !== null
  ).length;

  if (!heatmapCheckpoints.length || !timestamps.length) {
    return (
      <section className="rounded-2xl border border-app-border bg-app-surface p-6">
        <div className="flex items-center gap-3 mb-3">
          <AlertTriangle className="text-app-text-muted" />
          <h2 className="text-lg font-semibold text-app-text">
            Weather Heatmap
          </h2>
        </div>
        <p className="text-sm text-app-text-muted">
          Hourly forecast data is not available for this route.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-8 w-8 rounded-lg bg-app-panel flex items-center justify-center">
              <CloudRain size={17} className="text-app-accent" />
            </div>
            <span className="text-sm font-medium text-app-text-muted">
              Weather intelligence
            </span>
          </div>

          <h2 className="text-2xl font-semibold text-app-text">
            Weather Risk Corridor
          </h2>

          <p className="text-sm text-app-text-muted mt-1">
            Explore changing weather conditions along your route.
          </p>
        </div>

        <div className="rounded-xl bg-app-panel px-4 py-3">
          <div className="text-xs text-app-text-muted">
            Forecast checkpoints available
          </div>
          <div className="text-xl font-semibold text-app-text tabular-nums">
            {availableCount} / {selectedForecasts.length}
          </div>
        </div>
      </div>

      {/* Forecast slider */}
      <div className="rounded-2xl border border-app-border bg-app-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock3 size={17} className="text-app-text-muted" />
            <span className="font-medium text-app-text">
              Forecast timeline
            </span>
          </div>

          <div className="text-sm font-semibold text-app-accent">
            {selectedHour === 0 ? "Current forecast" : `+${selectedHour} hours`}
          </div>
        </div>

        <input
          type="range"
          min="0"
          max="48"
          step="1"
          value={selectedHour}
          onChange={(event) => {
            setSelectedHour(Number(event.target.value));
            setSelectedCheckpointId(null);
          }}
          className="w-full h-2 rounded-full accent-app-accent cursor-pointer"
          aria-label="Weather forecast hours"
        />

        <div className="flex justify-between text-xs text-app-text-muted">
          <span>Now</span>
          <span>12 hours</span>
          <span>24 hours</span>
          <span>36 hours</span>
          <span>48 hours</span>
        </div>

        <div className="rounded-xl bg-app-panel px-4 py-3">
          <div className="text-xs text-app-text-muted mb-1">
            Selected forecast time
          </div>
          <div className="font-semibold text-app-text">
            {formatForecastTime(selectedTime)}
          </div>
        </div>
      </div>

      {/* Risk legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {RISK_LEVELS.map((risk) => (
          <div key={risk.label} className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: risk.color }}
            />
            <span className="text-xs text-app-text-muted">
              {risk.label}
            </span>
          </div>
        ))}

        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: UNAVAILABLE_COLOR }}
          />
          <span className="text-xs text-app-text-muted">
            Unavailable
          </span>
        </div>
      </div>

      {/* Map */}
      <div className="overflow-hidden rounded-2xl border border-app-border bg-app-surface">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-app-border">
          <div>
            <h3 className="font-semibold text-app-text">
              Route weather map
            </h3>
            <p className="text-xs text-app-text-muted mt-1">
              Select a checkpoint to inspect its forecast.
            </p>
          </div>
          <MapPin size={18} className="text-app-accent" />
        </div>

        <div className="h-[420px] sm:h-[520px] w-full">
          <MapContainer
            center={mapCenter}
            zoom={7}
            scrollWheelZoom
            className="h-full w-full z-0"
            key={route?.route_id || "weather-map"}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {geometryPoints.length > 1 && (
              <Polyline
                positions={geometryPoints}
                pathOptions={{
                  color: "#64748b",
                  weight: 5,
                  opacity: 0.45,
                }}
              />
            )}

            {mapPoints.slice(0, -1).map((point, index) => {
              const nextPoint = mapPoints[index + 1];

              return (
                <Polyline
                  key={`${point.checkpoint_id}-${nextPoint.checkpoint_id}`}
                  positions={[
                    [point.latitude, point.longitude],
                    [nextPoint.latitude, nextPoint.longitude],
                  ]}
                  pathOptions={{
                    color: point.severity === null
                      ? UNAVAILABLE_COLOR
                      : point.risk.color,
                    weight: 8,
                    opacity: 0.9,
                    lineCap: "round",
                    lineJoin: "round",
                  }}
                />
              );
            })}

            {mapPoints.map((point, index) => (
              <CircleMarker
                key={point.checkpoint_id}
                center={[point.latitude, point.longitude]}
                radius={selectedCheckpointId === point.checkpoint_id ? 10 : 7}
                pathOptions={{
                  color: "#ffffff",
                  weight: 2,
                  fillColor: point.risk.color,
                  fillOpacity: 1,
                }}
                eventHandlers={{
                  click: () =>
                    setSelectedCheckpointId(point.checkpoint_id),
                }}
              >
                <Popup>
                  <div className="min-w-[170px] space-y-1">
                    <strong>{point.locationName}</strong>
                    <div>
                      {point.distance !== undefined
                        ? `${Number(point.distance).toFixed(1)} miles`
                        : `Checkpoint ${index + 1}`}
                    </div>
                    <strong style={{ color: point.risk.color }}>
                      {point.risk.label}
                    </strong>
                    <div>
                      Wind: {formatNumber(point.forecast?.wind_mph)} mph
                    </div>
                    <div>
                      Rain:{" "}
                      {formatNumber(
                        point.forecast?.rain_inches_per_hour,
                        2
                      )}{" "}
                      in/hr
                    </div>
                    <div>
                      Snow:{" "}
                      {formatNumber(
                        point.forecast?.snow_inches_per_hour,
                        2
                      )}{" "}
                      in/hr
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

            {mapPoints.length > 1 && (
              <FitMapBounds points={mapPoints} />
            )}
          </MapContainer>
        </div>
      </div>

      {/* Selected checkpoint details */}
      {selectedCheckpoint && (
        <div className="rounded-2xl border border-app-border bg-app-surface p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-app-text-muted mb-1">
                Selected checkpoint
              </div>
              <h3 className="text-lg font-semibold text-app-text">
                {selectedCheckpoint.locationName}
              </h3>
              <p className="text-xs text-app-text-muted mt-1">
                {selectedCheckpoint.distance !== undefined
                  ? `${Number(selectedCheckpoint.distance).toFixed(1)} miles from origin`
                  : selectedCheckpoint.checkpoint_id}
              </p>
            </div>

            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                color: selectedCheckpoint.risk.color,
                backgroundColor: `${selectedCheckpoint.risk.color}18`,
              }}
            >
              {selectedCheckpoint.risk.label}
            </span>
          </div>

          {selectedCheckpoint.forecast ? (
            <div className="grid grid-cols-3 gap-3">
              <WeatherMetric
                icon={Wind}
                label="Wind"
                value={formatNumber(
                  selectedCheckpoint.forecast.wind_mph
                )}
                unit="mph"
              />
              <WeatherMetric
                icon={CloudRain}
                label="Rain"
                value={formatNumber(
                  selectedCheckpoint.forecast.rain_inches_per_hour,
                  2
                )}
                unit="in/hr"
              />
              <WeatherMetric
                icon={Snowflake}
                label="Snow"
                value={formatNumber(
                  selectedCheckpoint.forecast.snow_inches_per_hour,
                  2
                )}
                unit="in/hr"
              />
            </div>
          ) : (
            <p className="text-sm text-app-text-muted">
              Forecast data is unavailable for this checkpoint at the selected time.
            </p>
          )}
        </div>
      )}

      {/* Checkpoint forecast cards */}
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-app-text">
            Checkpoint forecasts
          </h3>
          <p className="text-sm text-app-text-muted mt-1">
            Weather conditions at the selected forecast time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {selectedForecasts.map((point, index) => (
            <button
              key={point.checkpoint_id}
              type="button"
              onClick={() =>
                setSelectedCheckpointId(point.checkpoint_id)
              }
              className={`text-left rounded-xl border p-4 transition-colors ${
                selectedCheckpointId === point.checkpoint_id
                  ? "border-app-accent bg-app-panel"
                  : "border-app-border bg-app-surface hover:bg-app-panel"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="h-9 w-9 shrink-0 rounded-lg flex items-center justify-center text-white text-sm font-semibold"
                    style={{ backgroundColor: point.risk.color }}
                  >
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm text-app-text truncate">
                      {point.locationName}
                    </h4>
                    <p className="text-xs text-app-text-muted mt-1">
                      {point.distance !== undefined
                        ? `${Number(point.distance).toFixed(1)} miles`
                        : point.checkpoint_id}
                    </p>
                  </div>
                </div>

                <span
                  className="text-xs font-semibold shrink-0"
                  style={{ color: point.risk.color }}
                >
                  {point.risk.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="text-xs text-app-text-muted">
                  <Wind size={14} className="mb-1" />
                  <strong className="block text-sm text-app-text">
                    {formatNumber(point.forecast?.wind_mph)}
                  </strong>
                  Wind
                </div>
                <div className="text-xs text-app-text-muted">
                  <CloudRain size={14} className="mb-1" />
                  <strong className="block text-sm text-app-text">
                    {formatNumber(
                      point.forecast?.rain_inches_per_hour,
                      2
                    )}
                  </strong>
                  Rain
                </div>
                <div className="text-xs text-app-text-muted">
                  <Snowflake size={14} className="mb-1" />
                  <strong className="block text-sm text-app-text">
                    {formatNumber(
                      point.forecast?.snow_inches_per_hour,
                      2
                    )}
                  </strong>
                  Snow
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-app-text-muted leading-relaxed">
        Risk corridor colours are estimated from the weather forecasts at
        route checkpoints. The connecting segments visualize risk between
        sampled points and do not represent continuous weather measurements.
      </p>
    </section>
  );
}
