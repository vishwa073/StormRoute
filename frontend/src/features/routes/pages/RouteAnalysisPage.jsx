import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Route as RouteIcon } from "lucide-react";

import RiskAnalysis from "../components/RiskAnalysis";
import RouteSelector from "../components/RouteSelector";

import WeatherHeatmap from "../../weather/components/WeatherHeatmap";
import ThemeToggle from "../../../components/shared/ThemeToggle";

export default function RouteAnalysisPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const route = location.state?.route;
  const analysis = location.state?.analysis;

  const journey = analysis?.data ?? analysis;
  const routes = journey?.routes || [];

  const recommendedRouteId = journey?.recommended_route_id;

  const [selectedRouteId, setSelectedRouteId] = useState(
    route?.route_id || recommendedRouteId || routes[0]?.route_id || null,
  );

  const selectedRoute =
    routes.find((item) => item.route_id === selectedRouteId) ||
    routes.find((item) => item.route_id === recommendedRouteId) ||
    route ||
    routes[0];

  if (!route || !analysis || !selectedRoute) {
    return (
      <main className="min-h-screen bg-app-bg px-4 py-12 text-app-text">
        <div className="mx-auto max-w-2xl rounded-2xl border border-app-border bg-app-surface p-8 text-center">
          <RouteIcon size={36} className="mx-auto text-app-text-muted" />

          <h1 className="mt-4 text-xl font-bold">Route analysis unavailable</h1>

          <p className="mt-2 text-sm text-app-text-muted">
            Please generate a journey first to view its route analysis.
          </p>

          <button
            type="button"
            onClick={() => navigate("/journey")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-app-accent px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <ArrowLeft size={16} />
            Back to Journey
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-app-bg text-app-text">
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Page Header */}
        <header>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-app-text-muted transition hover:text-app-text"
          >
            <ArrowLeft size={17} />
            Back to Route Details
          </button>

          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-app-panel p-3">
                <RouteIcon size={24} className="text-app-accent" />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
                  StormRoute Intelligence
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                  Route Analysis
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-app-text-muted">
                  Compare alternative routes and explore their weather
                  conditions, risk levels and forecast changes.
                </p>
              </div>
            </div>

            <ThemeToggle />
          </div>
        </header>

        {/* Route Selection */}
        <RouteSelector
          routes={routes}
          selectedRouteId={selectedRoute.route_id}
          recommendedRouteId={recommendedRouteId}
          onRouteSelect={setSelectedRouteId}
        />

        {/* Selected Route Information */}
        <div className="rounded-xl border border-app-border bg-app-panel p-4">
          <p className="text-xs text-app-text-muted">Currently analysing</p>

          <p className="mt-1 font-semibold">{selectedRoute.route_id}</p>

          {selectedRoute.route_id === recommendedRouteId && (
            <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Backend recommended route
            </p>
          )}
        </div>

        {/* Route Risk Analysis */}
        <section id="risk-analysis" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">Route Risk Assessment</h2>

            <p className="mt-1 text-sm text-app-text-muted">
              Weather risk evaluation for {selectedRoute.route_id}.
            </p>
          </div>

          <RiskAnalysis route={selectedRoute} />
        </section>

        {/* Weather Heatmap */}
        <section id="weather-heatmap" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">Weather Heatmap</h2>

            <p className="mt-1 text-sm text-app-text-muted">
              Explore checkpoint-level weather forecasts along the selected
              route using the interactive 48-hour timeline.
            </p>
          </div>

          <WeatherHeatmap route={selectedRoute} journey={journey} />
        </section>
      </div>
    </main>
  );
}
