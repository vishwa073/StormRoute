import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  Marker,
  useMap,
} from "react-leaflet";
import { Fragment, useEffect } from "react";
import { divIcon } from "leaflet";
const ROUTE_COLORS = ["#2563EB", "#F09199", "#0F766E"];

const RISK_COLORS = {
  low: "#16A34A",
  moderate: "#EAB308",
  high: "#EA580C",
  severe: "#DC2626",
  unavailable: "#64748B",
};
const truckIcon = divIcon({
  className: "",
  html: `
    <div style="
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #2563EB;
      border: 3px solid white;
      border-radius: 50%;
      font-size: 21px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    ">🚚</div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

function getCoordinates(point) {
  if (Array.isArray(point)) {
    return [point[0], point[1]];
  }

  return [point.latitude, point.longitude];
}

function MapBounds({ routes }) {
  const map = useMap();

  useEffect(() => {
    const coordinates = routes.flatMap((route) =>
      (route.geometry || [])
        .map(getCoordinates)
        .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng)),
    );

    if (coordinates.length > 0) {
      map.fitBounds(coordinates, { padding: [35, 35] });
    }
  }, [routes, map]);

  return null;
}

function RouteMap({ routes, recommendedRouteId, truckPosition }) {
  const firstPoint = routes[0]?.geometry?.[0];
  const initialCenter = firstPoint ? getCoordinates(firstPoint) : [20, 78];

  return (
    <MapContainer
      center={initialCenter}
      zoom={7}
      scrollWheelZoom
      className="h-[420px] w-full rounded-b-2xl md:h-[600px]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapBounds routes={routes} />

      {routes.map((route, index) => {
        const isRecommended = route.route_id === recommendedRouteId;

        const routeColor = isRecommended
          ? "#2563EB"
          : ROUTE_COLORS[index % ROUTE_COLORS.length];

        const positions = (route.geometry || [])
          .map(getCoordinates)
          .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));

        return (
          <Fragment key={route.route_id}>
            <Polyline
              positions={positions}
              pathOptions={{
                color: routeColor,
                weight: isRecommended ? 6 : 4,
                opacity: isRecommended ? 0.95 : 0.65,
              }}
            />

            {(route.checkpoints || []).map((checkpoint) => {
              const riskLevel = checkpoint.risk?.overall_risk || "unavailable";

              const markerColor =
                RISK_COLORS[riskLevel] || RISK_COLORS.unavailable;

              return (
                <CircleMarker
                  key={`${route.route_id}-${checkpoint.checkpoint_id}`}
                  center={[checkpoint.latitude, checkpoint.longitude]}
                  radius={isRecommended ? 7 : 5}
                  pathOptions={{
                    color: "#FFFFFF",
                    weight: 2,
                    fillColor: markerColor,
                    fillOpacity: 1,
                  }}
                >
                  <Popup>
                    <div className="min-w-[180px] space-y-2">
                      <strong>
                        {checkpoint.location_name || checkpoint.checkpoint_id}
                      </strong>

                      <p>
                        {[
                          checkpoint.locality,
                          checkpoint.city || checkpoint.municipality,
                          checkpoint.state,
                          checkpoint.country,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>

                      <p>Checkpoint: {checkpoint.checkpoint_id}</p>

                      <p>Risk: {riskLevel.toUpperCase()}</p>

                      {checkpoint.arrival_time && (
                        <p>Arrival: {checkpoint.arrival_time}</p>
                      )}

                      {checkpoint.risk?.reason && (
                        <p>{checkpoint.risk.reason}</p>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </Fragment>
        );
      })}
      {truckPosition && (
        <Marker
          position={[truckPosition.latitude, truckPosition.longitude]}
          icon={truckIcon}
          zIndexOffset={1000}
        >
          <Popup>
            <strong>Demo truck</strong>
            <p>Simulated current position</p>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}

export default RouteMap;
