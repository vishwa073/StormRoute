
import {
  LocateFixed,
  LocateOff,
  MapPin,
  Radio,
  RefreshCw,
} from "lucide-react";

function LiveTracking({
  position,
  status,
  error,
  accuracy,
  lastUpdated,
  locationName,
  formattedAddress,
  isResolvingLocation,
  locationLookupError,
  onStart,
  onStop,
}) {
  const isActive = status === "active";
  const isRequesting = status === "requesting";

  return (
    <section className="mt-6 rounded-2xl border border-app-border bg-app-surface p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio
              size={17}
              className={isActive ? "text-green-500" : "text-app-text-muted"}
            />
            <p className="text-sm text-app-text-muted">GPS navigation</p>
            <sakuga-tooltip
              label="Live GPS"
              text="Uses your device GPS to display your actual position and identify your current location."
            />
          </div>

          <h2 className="mt-2 text-xl font-semibold">
            Live truck tracking
          </h2>

          <p className="mt-1 text-sm text-app-text-muted">
            Track your current position using your device GPS.
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            isActive
              ? "bg-green-500/10 text-green-600"
              : status === "error"
                ? "bg-red-500/10 text-red-500"
                : "bg-app-panel text-app-text-muted"
          }`}
        >
          {isActive
            ? "GPS active"
            : isRequesting
              ? "Requesting location"
              : status === "error"
                ? "Location error"
                : status === "stopped"
                  ? "Tracking stopped"
                  : "GPS inactive"}
        </span>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {position && (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-app-panel p-4 sm:col-span-2">
            <div className="flex items-center gap-2 text-app-text-muted">
              <MapPin size={15} />
              <p className="text-xs">Current location</p>
            </div>

            <p className="mt-2 text-lg font-semibold">
              {locationName ||
                (isResolvingLocation
                  ? "Identifying your location..."
                  : "Location unavailable")}
            </p>

            {formattedAddress && (
              <p className="mt-1 text-sm text-app-text-muted">
                {formattedAddress}
              </p>
            )}

            {isResolvingLocation && locationName && (
              <p className="mt-2 text-xs text-app-text-muted">
                Updating location...
              </p>
            )}

            {locationLookupError && (
              <p className="mt-2 text-xs text-red-500">
                {locationLookupError}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-app-panel p-4">
            <p className="text-xs text-app-text-muted">GPS accuracy</p>
            <p className="mt-2 font-semibold">
              {accuracy !== null
                ? `±${Math.round(accuracy)} metres`
                : "Unavailable"}
            </p>
          </div>

          <div className="rounded-xl bg-app-panel p-4">
            <p className="text-xs text-app-text-muted">
              Last location update
            </p>
            <p className="mt-2 font-semibold">
              {lastUpdated
                ? lastUpdated.toLocaleTimeString()
                : "Waiting for update"}
            </p>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {!isActive ? (
          <button
            type="button"
            onClick={onStart}
            disabled={isRequesting}
            className="inline-flex items-center gap-2 rounded-xl bg-app-accent px-5 py-3 font-semibold text-[#252A35] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "error" ? (
              <RefreshCw size={17} />
            ) : (
              <LocateFixed size={17} />
            )}
            {isRequesting
              ? "Getting location..."
              : status === "error"
                ? "Try again"
                : "Enable live tracking"}
          </button>
        ) : (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex items-center gap-2 rounded-xl border border-app-border px-5 py-3 font-semibold transition-colors hover:bg-app-panel"
          >
            <LocateOff size={17} />
            Stop tracking
          </button>
        )}
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs text-app-text-muted">
        <MapPin size={14} className="mt-0.5 shrink-0" />
        Your GPS coordinates are used to update the map. Location names are
        retrieved through the StormRoute backend.
      </p>
    </section>
  );
}

export default LiveTracking;
