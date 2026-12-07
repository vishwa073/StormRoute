
import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import { divIcon } from "leaflet";
import { LocateFixed, LocateOff } from "lucide-react";

const truckIcon = divIcon({
  className: "",
  html: `<div style="width:38px;height:38px;display:flex;align-items:center;justify-content:center;background:#2563EB;border:3px solid white;border-radius:50%;font-size:21px;box-shadow:0 2px 10px rgba(0,0,0,.3)">🚚</div>`,
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

const riskColors = {
  low: "#16A34A",
  moderate: "#EAB308",
  high: "#EA580C",
  severe: "#DC2626",
  unavailable: "#64748B",
};

function getCoordinates(point) {
  return Array.isArray(point)
    ? [point[0], point[1]]
    : [point.latitude, point.longitude];
}

function NavigationController({ truckPosition, followTruck }) {
  const map = useMap();
  const hasCentered = useRef(false);

  useEffect(() => {
    if (!truckPosition || !followTruck) {
      hasCentered.current = false;
      return;
    }

    const position = [truckPosition.latitude, truckPosition.longitude];

    if (!hasCentered.current) {
      map.flyTo(position, 15, { duration: 1 });
      hasCentered.current = true;
    } else {
      map.panTo(position, { animate: true, duration: 0.5 });
    }
  }, [truckPosition, followTruck, map]);

  return null;
}

function RouteDetailsMap({
  route,
  truckPosition,
  livePosition = null,
  liveTrackingActive = false,
  arrival,
  dismissArrival,
  reachedCheckpoint,
}) {
  const [followTruck, setFollowTruck] = useState(true);

  if (!route) return null;

  // Use actual GPS position only while live tracking is active.
  // Otherwise preserve the existing demo truck position.
  const displayedTruckPosition = liveTrackingActive
    ? livePosition
    : truckPosition;

  const geometry = (route.geometry || []).map(getCoordinates);

  const initialCenter = displayedTruckPosition
    ? [
        displayedTruckPosition.latitude,
        displayedTruckPosition.longitude,
      ]
    : geometry[0] || [20, 78];

  const checkpoints = route.checkpoints || [];

  return (
    <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Route navigation</h2>
          <p className="mt-1 text-sm text-app-text-muted">
            Follow your truck and monitor route checkpoints.
          </p>
        </div>

        <button
          onClick={() => setFollowTruck((current) => !current)}
          className="inline-flex items-center gap-2 rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium transition-colors hover:bg-app-panel"
        >
          {followTruck ? <LocateFixed size={17} /> : <LocateOff size={17} />}
          {followTruck ? "Following truck" : "Follow truck"}
        </button>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-app-border bg-app-surface">
        <MapContainer
          center={initialCenter}
          zoom={displayedTruckPosition ? 15 : 7}
          scrollWheelZoom
          className="h-[420px] w-full md:h-[600px]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <NavigationController
            truckPosition={displayedTruckPosition}
            followTruck={followTruck}
          />

          <Polyline
            positions={geometry}
            pathOptions={{
              color: "#2563EB",
              weight: 6,
              opacity: 0.95,
            }}
          />

          {checkpoints.map((checkpoint) => {
            const risk = checkpoint.risk?.overall_risk || "unavailable";

            return (
              <CircleMarker
                key={checkpoint.checkpoint_id}
                center={[checkpoint.latitude, checkpoint.longitude]}
                radius={6}
                pathOptions={{
                  color: "#FFFFFF",
                  weight: 2,
                  fillColor: riskColors[risk] || riskColors.unavailable,
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  <strong>
                    {checkpoint.location_name || checkpoint.checkpoint_id}
                  </strong>
                  <p>Risk: {risk.toUpperCase()}</p>
                  {checkpoint.risk?.reason && <p>{checkpoint.risk.reason}</p>}
                </Popup>
              </CircleMarker>
            );
          })}

          {displayedTruckPosition && (
            <Marker
              position={[
                displayedTruckPosition.latitude,
                displayedTruckPosition.longitude,
              ]}
              icon={truckIcon}
              zIndexOffset={1000}
            >
              <Popup>
                {liveTrackingActive
                  ? "Live GPS truck position"
                  : "Demo truck position"}
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {arrival && !liveTrackingActive && (
        <section className="mt-4 rounded-2xl border border-app-border bg-app-panel p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-app-accent">
                CHECKPOINT REACHED
              </p>

              <h3 className="mt-1 text-lg font-semibold">
                {arrival.location_name || arrival.checkpoint_id}
              </h3>

              <p className="mt-2 text-sm text-app-text-muted">
                Risk level:{" "}
                <span className="font-semibold">
                  {(arrival.risk?.overall_risk || "unavailable").toUpperCase()}
                </span>
              </p>

              {arrival.risk?.reason && (
                <p className="mt-2 text-sm text-app-text-muted">
                  {arrival.risk.reason}
                </p>
              )}
            </div>

            <button
              onClick={dismissArrival}
              className="rounded-lg border border-app-border px-3 py-2 text-sm"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}
    </section>
  );
}

export default RouteDetailsMap;
