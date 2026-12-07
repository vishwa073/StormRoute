import { useLocation, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Route, ShieldCheck } from "lucide-react";
import { useState } from "react";

import ThemeToggle from "../../../components/shared/ThemeToggle";
import RouteOverview from "../components/RouteOverview";
import RouteDetailsMap from "../components/RouteDetailsMap";
import CheckpointTimeline from "../components/CheckpointTimeline";
import CheckpointDetails from "../components/CheckpointDetails";
import LiveTracking from "../components/LiveTracking";

import useDemoTracking from "../hooks/useDemoTracking";
import useCheckpointArrival from "../hooks/useCheckpointArrival";
import useLiveTracking from "../hooks/useLiveTracking";

function RouteDetailsPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const route = state?.route;
  const analysis = state?.analysis;

  // Existing demo tracking - unchanged
  const {
    currentPosition,
    progressPercent,
    distanceTravelledMiles,
    remainingMiles,
    activeCheckpoint,
    status,
    start,
    pause,
    reset,
  } = useDemoTracking(route);

  const {
    position: livePosition,
    status: liveStatus,
    error: liveError,
    accuracy,
    lastUpdated,
    locationName,
    formattedAddress,
    isResolvingLocation,
    locationLookupError,
    start: startLiveTracking,
    stop: stopLiveTracking,
  } = useLiveTracking();

  const isLiveMode = liveStatus === "active" || liveStatus === "requesting";

  const handleStartLiveTracking = () => {
    if (status === "running") {
      pause();
    }

    startLiveTracking();
  };

  const handleStopLiveTracking = () => {
    stopLiveTracking();
  };

  const checkpoints = route?.checkpoints || [];

  // Existing checkpoint arrival detection - unchanged
  const { arrival, reachedCheckpoint, dismissArrival } = useCheckpointArrival(
    currentPosition,
    checkpoints,
    route?.route_id,
  );

  const [selectedCheckpoint, setSelectedCheckpoint] = useState(null);

  const displayedCheckpoint =
    selectedCheckpoint ||
    reachedCheckpoint ||
    activeCheckpoint ||
    checkpoints[0] ||
    null;

  if (!route || !analysis) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-app-bg px-5 text-app-text">
        <Route size={40} className="mb-4 text-app-text-muted" />
        <h1 className="text-2xl font-semibold">No journey selected</h1>
        <p className="mt-2 text-sm text-app-text-muted">
          Please select a route from the journey planner first.
        </p>
        <button
          onClick={() => navigate("/journey")}
          className="mt-6 rounded-xl bg-app-accent px-5 py-3 font-semibold text-[#252A35]"
        >
          Back to Journey Planner
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-app-bg text-app-text">
      <header className="sticky top-0 z-30 border-b border-app-border bg-app-surface/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 md:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-app-accent text-[#252A35]">
              <Route size={20} />
            </span>
            <span className="text-xl font-semibold tracking-tight">
              StormRoute
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-app-text-muted sm:block">
              Route details
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-5 py-7 md:px-8 md:py-9">
        <button
          onClick={() => navigate("/journey")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-app-text-muted transition-colors hover:text-app-text"
        >
          <ArrowLeft size={16} />
          Back to journey planner
        </button>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-app-accent">
            <ShieldCheck size={16} />
            Selected journey
          </div>

          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Route details
          </h1>

          <p className="mt-2 text-sm text-app-text-muted md:text-base">
            Detailed weather and safety analysis for your selected route.
          </p>
        </div>

        <RouteOverview route={route} />
        <div className="mt-2 mb-6 flex justify-end">
          <button
            onClick={() =>
              navigate("/route-analysis", {
                state: { route, analysis },
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-app-accent px-5 py-3 font-semibold text-[#252A35] transition hover:opacity-90"
          >
            <ShieldCheck size={17} />
            View Route Analysis
          </button>
        </div>


        <RouteDetailsMap
          route={route}
          truckPosition={currentPosition}
          livePosition={livePosition}
          liveTrackingActive={liveStatus === "active" && !!livePosition}
          arrival={arrival}
          dismissArrival={dismissArrival}
          reachedCheckpoint={reachedCheckpoint}
        />

        {/* New independent live GPS component */}
        <LiveTracking
          position={livePosition}
          status={liveStatus}
          error={liveError}
          accuracy={accuracy}
          lastUpdated={lastUpdated}
          locationName={locationName}
          formattedAddress={formattedAddress}
          isResolvingLocation={isResolvingLocation}
          locationLookupError={locationLookupError}
          onStart={handleStartLiveTracking}
          onStop={handleStopLiveTracking}
        />

        <CheckpointTimeline
          checkpoints={checkpoints}
          reachedCheckpoint={reachedCheckpoint}
          activeCheckpoint={activeCheckpoint}
          selectedCheckpointId={selectedCheckpoint?.checkpoint_id}
          onSelectCheckpoint={setSelectedCheckpoint}
        />

        <CheckpointDetails
          checkpoint={displayedCheckpoint}
          loadWeightLb={analysis?.load_weight_lb}
        />

        {/* Existing demo tracking */}
        <section className="mt-6 rounded-2xl border border-app-border bg-app-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-app-text-muted">Demo tracking</p>
              <h2 className="mt-1 text-lg font-semibold">
                {status === "running"
                  ? "Truck is moving"
                  : status === "paused"
                    ? "Journey paused"
                    : status === "completed"
                      ? "Journey completed"
                      : "Ready to start"}
              </h2>
            </div>

            <div className="flex gap-2">
              {status !== "running" && status !== "completed" && (
                <button
                  onClick={start}
                  disabled={isLiveMode}
                  className="rounded-xl bg-app-accent px-4 py-2 font-semibold text-[#252A35] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {status === "paused" ? "Resume" : "Start"}
                </button>
              )}

              {status === "running" && (
                <button
                  onClick={pause}
                  disabled={isLiveMode}
                  className="rounded-xl border border-app-border px-4 py-2 disabled:opacity-40"
                >
                  Pause
                </button>
              )}

              <button
                onClick={reset}
                disabled={isLiveMode}
                className="rounded-xl border border-app-border px-4 py-2 disabled:opacity-40"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm">
              <span>Journey progress</span>
              <span className="font-semibold">{progressPercent}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-app-border">
              <div
                className="h-full rounded-full bg-app-accent transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
            <div>
              <p className="text-xs text-app-text-muted">Travelled</p>
              <p className="mt-1 font-semibold">
                {distanceTravelledMiles.toFixed(1)} mi
              </p>
            </div>

            <div>
              <p className="text-xs text-app-text-muted">Remaining</p>
              <p className="mt-1 font-semibold">
                {remainingMiles.toFixed(1)} mi
              </p>
            </div>

            <div className="col-span-2 md:col-span-1">
              <p className="text-xs text-app-text-muted">Next checkpoint</p>
              <p className="mt-1 font-semibold">
                {activeCheckpoint?.location_name ||
                  activeCheckpoint?.checkpoint_id ||
                  "Destination reached"}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-app-text-muted">
            Demo simulation — truck position is simulated along the selected
            route.
          </p>
        </section>
      </div>
    </main>
  );
}

export default RouteDetailsPage;
