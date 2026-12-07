import { ArrowLeft, Route, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import RouteSummary from "../components/RouteSummary";
import ThemeToggle from "../../../components/shared/ThemeToggle";
import JourneyForm from "../components/JourneyForm";
import MapPreview from "../components/MapPreview";
import useJourneyForm from "../hooks/useJourneyForm";
import { getJourneyState, updateJourneyState } from "../store/journeyStore";
function JourneyPage() {
  const navigate = useNavigate();
  const [selectedRouteId, setSelectedRouteId] = useState(
    () => getJourneyState().selectedRouteId,
  );

  const [isJourneyStarted, setIsJourneyStarted] = useState(
    () => getJourneyState().isJourneyStarted,
  );
  const { form, updateField, handleSubmit, isSubmitting, error, analysis } =
    useJourneyForm();
  const handleSelectRoute = (routeId) => {
    if (isJourneyStarted) return;

    setSelectedRouteId(routeId);

    updateJourneyState({
      selectedRouteId: routeId,
    });
  };

  const handleStartJourney = (route) => {
    if (route.route_id !== selectedRouteId) return;

    setIsJourneyStarted(true);

    updateJourneyState({
      selectedRouteId: route.route_id,
      isJourneyStarted: true,
    });

    navigate("/route-details", {
      state: {
        route,
        analysis,
      },
    });
  };

  const handleNewAnalysis = (event) => {
    setSelectedRouteId(null);
    setIsJourneyStarted(false);

    return handleSubmit(event);
  };
  return (
    <main className="min-h-screen bg-app-bg text-app-text">
      <header className="sticky top-0 z-30 border-b border-app-border bg-app-surface/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 md:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-app-accent text-[#252a35]">
              <Route size={20} />
            </span>
            <span className="text-xl font-semibold tracking-tight">
              StormRoute
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-app-text-muted sm:block">
              Journey planner
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-5 py-7 md:px-8 md:py-9">
        <div className="mb-7">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-2 text-sm text-app-text-muted transition-colors hover:text-app-text"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-app-accent">
            <ShieldCheck size={16} />
            Weather-aware truck routing
          </div>

          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Plan your journey
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-app-text-muted md:text-base">
            Configure your trip and discover safer routes using weather
            conditions, load weight and estimated travel time.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(340px,0.82fr)_minmax(0,1.45fr)]">
          <JourneyForm
            form={form}
            updateField={updateField}
            handleSubmit={handleNewAnalysis}
            isSubmitting={isSubmitting}
            error={error}
          />

          <div className="space-y-6">
            <MapPreview analysis={analysis} />

            {/* Route tickets will be added here */}
          </div>
        </div>
        <div className="mt-8">
          <RouteSummary
            analysis={analysis}
            selectedRouteId={selectedRouteId}
            isJourneyStarted={isJourneyStarted}
            onSelectRoute={handleSelectRoute}
            onStartJourney={handleStartJourney}
          />
        </div>
      </div>
    </main>
  );
}

export default JourneyPage;
