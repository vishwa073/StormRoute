
import { CircleMarker, Popup } from "react-leaflet";
import {
  Wind,
  CloudRain,
  Snowflake,
  MapPin,
} from "lucide-react";

import { formatWeatherValue } from "../utils/weatherFormatters";

export default function WeatherCheckpointMarker({
  checkpoint,
  isSelected = false,
  onSelect,
}) {
  if (
    !checkpoint ||
    !Number.isFinite(checkpoint.latitude) ||
    !Number.isFinite(checkpoint.longitude)
  ) {
    return null;
  }

  const {
    locationName,
    distanceFromOrigin,
    forecast,
    forecastAvailable,
    risk,
  } = checkpoint;

  const markerColor = risk?.color || "#9299A5";

  return (
    <CircleMarker
      center={[checkpoint.latitude, checkpoint.longitude]}
      radius={isSelected ? 10 : 7}
      pathOptions={{
        color: "#ffffff",
        weight: 2,
        fillColor: markerColor,
        fillOpacity: 1,
      }}
      eventHandlers={{
        click: () => onSelect?.(checkpoint.checkpointId),
      }}
    >
      <Popup>
        <div className="min-w-[190px] space-y-3">
          <div className="flex items-start gap-2">
            <MapPin size={16} className="shrink-0 mt-0.5" />

            <div>
              <p className="font-semibold">
                {locationName || "Route checkpoint"}
              </p>

              {distanceFromOrigin !== null && (
                <p className="text-xs text-gray-500">
                  {Number(distanceFromOrigin).toFixed(1)} miles from origin
                </p>
              )}
            </div>
          </div>

          <div>
            <span
              className="inline-block rounded-full px-2 py-1 text-xs font-semibold"
              style={{
                color: markerColor,
                backgroundColor: `${markerColor}20`,
              }}
            >
              {risk?.label || "Unavailable"}
            </span>
          </div>

          {forecastAvailable && forecast ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center gap-3">
                <span className="flex items-center gap-2">
                  <Wind size={14} />
                  Wind
                </span>
                <strong>
                  {formatWeatherValue(forecast.wind_mph)} mph
                </strong>
              </div>

              <div className="flex justify-between items-center gap-3">
                <span className="flex items-center gap-2">
                  <CloudRain size={14} />
                  Rain
                </span>
                <strong>
                  {formatWeatherValue(
                    forecast.rain_inches_per_hour,
                    2
                  )} in/hr
                </strong>
              </div>

              <div className="flex justify-between items-center gap-3">
                <span className="flex items-center gap-2">
                  <Snowflake size={14} />
                  Snow
                </span>
                <strong>
                  {formatWeatherValue(
                    forecast.snow_inches_per_hour,
                    2
                  )} in/hr
                </strong>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-500">
              Forecast unavailable for this checkpoint.
            </p>
          )}
        </div>
      </Popup>
    </CircleMarker>
  );
}
