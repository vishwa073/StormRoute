import { useEffect } from "react";
import { MapContainer, TileLayer, Polyline, useMap } from "react-leaflet";
import { getCheckpointIndexes } from "../utils/routeSegments";
import WeatherCheckpointMarker from "./WeatherCheckpointMarker";
import { WEATHER_MAP_CONFIG } from "../constants/weatherConstants";

function MapBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length < 2) return;

    map.fitBounds(points, {
      padding: [40, 40],
      maxZoom: 12,
    });
  }, [map, points]);

  return null;
}

export default function WeatherMap({
  geometry = [],
  checkpoints = [],
  selectedCheckpointId = null,
  onCheckpointSelect,
}) {
  const validCheckpoints = checkpoints.filter(
    (checkpoint) =>
      Number.isFinite(checkpoint.latitude) &&
      Number.isFinite(checkpoint.longitude),
  );

  const routePositions = geometry
    .filter(
      (point) =>
        Number.isFinite(point.latitude) && Number.isFinite(point.longitude),
    )
    .map((point) => [point.latitude, point.longitude]);
  const checkpointIndexes = getCheckpointIndexes(
    routePositions,
    validCheckpoints,
  );

  const checkpointPositions = validCheckpoints.map((checkpoint) => [
    checkpoint.latitude,
    checkpoint.longitude,
  ]);

  const mapCenter = checkpointPositions[0] ||
    routePositions[0] || [20.5937, 78.9629];

  return (
    <section className="overflow-hidden rounded-2xl border border-app-border bg-app-surface">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-app-border">
        <div>
          <h3 className="font-semibold text-app-text">Weather Risk Corridor</h3>
          <p className="text-xs text-app-text-muted mt-1">
            Weather conditions along your selected route
          </p>
        </div>

        <span className="text-xs text-app-text-muted">
          {validCheckpoints.length} checkpoints
        </span>
      </div>

      <div className="h-[420px] sm:h-[520px] w-full">
        <MapContainer
          center={mapCenter}
          zoom={WEATHER_MAP_CONFIG.defaultZoom}
          scrollWheelZoom
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Original route geometry */}
          {routePositions.length > 1 && (
            <Polyline
              positions={routePositions}
              pathOptions={{
                color: "#64748b",
                weight: 5,
                opacity: 0.4,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          )}

          {/* Weather risk segments between checkpoints */}
          {/* Weather risk segments along actual road geometry */}
          {validCheckpoints.slice(0, -1).map((checkpoint, index) => {
            const nextCheckpoint = validCheckpoints[index + 1];

            const positions = routePositions.slice(
              checkpointIndexes[index],
              checkpointIndexes[index + 1] + 1,
            );

            if (positions.length < 2) return null;

            return (
              <Polyline
                key={`${checkpoint.checkpointId}-${nextCheckpoint.checkpointId}`}
                positions={positions}
                pathOptions={{
                  color: checkpoint.risk?.color || "#9299A5",
                  weight: WEATHER_MAP_CONFIG.routeWeight,
                  opacity: WEATHER_MAP_CONFIG.routeOpacity,
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />
            );
          })}

          {/* Weather checkpoint markers */}
          {validCheckpoints.map((checkpoint) => (
            <WeatherCheckpointMarker
              key={checkpoint.checkpointId}
              checkpoint={checkpoint}
              isSelected={selectedCheckpointId === checkpoint.checkpointId}
              onSelect={onCheckpointSelect}
            />
          ))}

          <MapBounds
            points={
              checkpointPositions.length > 1
                ? checkpointPositions
                : routePositions
            }
          />
        </MapContainer>
      </div>
    </section>
  );
}
