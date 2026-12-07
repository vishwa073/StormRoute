
import {
  MapPin,
  Clock3,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

function formatDuration(hours) {
  if (hours == null || !Number.isFinite(Number(hours))) {
    return "Unavailable";
  }

  const minutes = Math.round(Number(hours) * 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;

  return h ? `${h} hr ${m} min` : `${m} min`;
}

function getRouteRisk(summary = {}) {
  if (summary.forecast_complete === false) return "Incomplete forecast";
  if (Number(summary.no_travel_miles) > 0) return "No Travel";
  if (Number(summary.severe_risk_miles) > 0) return "Severe";
  if (Number(summary.high_risk_miles) > 0) return "High";
  if (Number(summary.moderate_risk_miles) > 0) return "Moderate";
  if (Number(summary.low_risk_miles) > 0) return "Low";

  return "Unavailable";
}

export default function RouteSelector({
  routes = [],
  selectedRouteId,
  recommendedRouteId,
  onRouteSelect,
}) {
  if (!routes.length) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-app-text">
          Choose your route
        </h2>
        <p className="mt-1 text-sm text-app-text-muted">
          Compare available routes and select one for detailed weather
          and safety analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {routes.map((route, index) => {
          const selected = route.route_id === selectedRouteId;
          const recommended =
            route.route_id === recommendedRouteId;

          return (
            <button
              key={route.route_id}
              type="button"
              onClick={() => onRouteSelect(route.route_id)}
              aria-pressed={selected}
              className={`relative rounded-2xl border p-5 text-left transition-all duration-200 ${
                selected
                  ? "border-app-accent bg-app-panel shadow-md ring-1 ring-app-accent/30"
                  : "border-app-border bg-app-surface hover:border-app-accent/50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-app-text-muted">
                    Alternative {index + 1}
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-app-text">
                    Route {index + 1}
                  </h3>
                </div>

                {selected && (
                  <CheckCircle2
                    size={21}
                    className="text-app-accent"
                  />
                )}
              </div>

              {recommended && (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck size={14} />
                  Recommended
                </span>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-app-text-muted">
                    <MapPin size={14} />
                    Distance
                  </div>

                  <p className="mt-1 font-semibold text-app-text">
                    {route.distance_miles != null
                      ? `${Number(route.distance_miles).toFixed(1)} mi`
                      : "Unavailable"}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs text-app-text-muted">
                    <Clock3 size={14} />
                    Duration
                  </div>

                  <p className="mt-1 font-semibold text-app-text">
                    {formatDuration(route.duration_hours)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-app-border pt-3">
                <span className="text-xs text-app-text-muted">
                  Route risk
                </span>

                <span className="text-sm font-semibold text-app-text">
                  {getRouteRisk(route.risk_summary)}
                </span>
              </div>

              <p className="mt-3 text-xs font-medium text-app-accent">
                {selected ? "Currently selected" : "Select this route"}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
