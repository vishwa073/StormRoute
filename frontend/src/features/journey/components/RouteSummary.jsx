import { Ticket } from "../../../components/neo/ticket";
import { RotateCcw } from "lucide-react";
function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return "Unavailable";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);

  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function RouteSummary({
  analysis,
  selectedRouteId,
  isJourneyStarted = false,
  onSelectRoute,
  onStartJourney,
}) {
  const routes = analysis?.routes ?? [];

  if (!routes.length) return null;

  const selectedRoute = routes.find(
    (route) => route.route_id === selectedRouteId,
  );

  const origin =
    analysis.origin?.formatted_address ||
    analysis.origin?.location_name ||
    analysis.origin ||
    "Origin";

  const destination =
    analysis.destination?.formatted_address ||
    analysis.destination?.location_name ||
    analysis.destination ||
    "Destination";

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Available routes</h2>
        <p className="mt-1 text-sm text-app-text-muted">
          Compare your route options and select the journey you want to take.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {routes.map((route, index) => {
          const isSelected = route.route_id === selectedRouteId;
          const risk = route.risk_summary ?? {};

          return (
            <div
              key={route.route_id}
              className={`flex w-full min-w-0 flex-col items-center gap-3 ${
                index === 2 ? "lg:col-span-2 lg:mx-auto lg:max-w-[560px]" : ""
              }`}
            >
              {route.route_id === analysis.recommended_route_id && (
                <span className="inline-flex rounded-full bg-app-panel px-3 py-1 text-xs font-medium text-app-text">
                  Recommended route
                </span>
              )}

              <Ticket
                kind="boarding"
                look="plain"
                accent="#F09199"
                code={route.route_id}
                shortCode={`R-${index + 1}`}
                from={{ code: "FROM", name: String(origin) }}
                to={{ code: "TO", name: String(destination) }}
                rows={[
                  {
                    label: "Distance",
                    value: `${Number(route.distance_miles).toFixed(1)} mi`,
                  },
                  {
                    label: "Duration",
                    value: formatDuration(route.duration_seconds),
                  },
                  {
                    label: "Avg risk",
                    value: Number.isFinite(risk.average_risk_score)
                      ? `${risk.average_risk_score.toFixed(1)} / 5`
                      : "Unavailable",
                  },
                ]}
                stubRows={[
                  {
                    label: "Severe risk",
                    value:
                      risk.severe_risk_miles != null &&
                      Number.isFinite(Number(risk.severe_risk_miles))
                        ? `${Number(risk.severe_risk_miles).toFixed(1)} mi`
                        : "Unavailable",
                  },
                  {
                    label: "High risk",
                    value:
                      risk.high_risk_miles != null &&
                      Number.isFinite(Number(risk.high_risk_miles))
                        ? `${Number(risk.high_risk_miles).toFixed(1)} mi`
                        : "Unavailable",
                  },
                ]}
                stamp="SELECTED"
                torn={isSelected}
                tearable={!isJourneyStarted}
                onTornChange={(torn) => {
                  if (isJourneyStarted) return;

                  if (torn) {
                    onSelectRoute(route.route_id);
                  } else if (isSelected) {
                    onSelectRoute(null);
                  }
                }}
              />
              {isSelected && isJourneyStarted && (
                <span className="text-sm font-medium text-app-text-muted">
                  Journey confirmed
                </span>
              )}
              {isSelected && !isJourneyStarted && (
                <button
                  type="button"
                  onClick={() => onSelectRoute(null)}
                  className="inline-flex items-center gap-2 rounded-md
               border border-app-border bg-app-surface
               px-4 py-2 text-sm text-app-text
               transition-colors hover:bg-app-panel"
                >
                  <RotateCcw size={16} />
                  Restore Ticket
                </button>
              )}
            </div>
          );
        })}
      </div>

      {selectedRoute && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onStartJourney(selectedRoute)}
            className="rounded-xl bg-app-accent px-6 py-3 font-semibold text-[#252A35] transition-opacity hover:opacity-90"
          >
            {isJourneyStarted ? "Continue Journey" : "Start Journey"}
          </button>
        </div>
      )}
    </section>
  );
}

export default RouteSummary;
