
import { Map, MapPin, Navigation } from "lucide-react";
import RouteMap from "./RouteMap";
function MapPreview({ analysis }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-app-border bg-app-surface shadow-sm">
      <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
        <div>
          <h2 className="font-semibold">Route preview</h2>
          <p className="mt-1 text-xs text-app-text-muted">
            Your journey will appear here
          </p>
        </div>

        <span className="flex items-center gap-2 rounded-full bg-app-panel px-3 py-1.5 text-xs font-medium text-app-text-muted">
          <Map size={14} />
          Map view
        </span>
      </div>

      {analysis?.routes?.length > 0 ? (
  <RouteMap
    routes={analysis.routes}
    recommendedRouteId={analysis.recommended_route_id}
  />
) : (
  <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-app-panel p-6 md:min-h-[600px]">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(var(--app-border) 1px, transparent 1px), linear-gradient(90deg, var(--app-border) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 max-w-xs text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl border border-app-border bg-app-surface shadow-sm">
            <Navigation size={27} className="text-app-accent" />
          </div>

          <h3 className="text-lg font-semibold">Your route starts here</h3>

          <p className="mt-2 text-sm leading-6 text-app-text-muted">
            Enter your origin and destination to prepare your route analysis
            and weather checkpoints.
          </p>

          <div className="mt-6 flex items-center justify-center gap-3 text-xs text-app-text-muted">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-app-accent" />
              Origin
            </span>
            <span className="h-px w-8 bg-app-border" />
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-app-accent" />
              Destination
            </span>
          </div>
        </div>
        </div>)}
    </section>
  );
}

export default MapPreview;
