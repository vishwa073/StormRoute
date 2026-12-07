import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ShieldCheck, CloudOff } from "lucide-react";

import PageFlip from "./PageFlip";
import JournalCover from "./JournalCover";
import JournalIntroduction from "./JournalIntroduction";
import CheckpointJournalPage from "./CheckpointJournalPage";

const getPlaceName = (value) => {
  if (!value) return "Not available";
  if (typeof value === "string") return value;
  return (
    value.name || value.address || value.formatted_address || "Not available"
  );
};

const getRiskLabel = (value) => {
  if (!value) return "Unavailable";
  if (typeof value === "string") return value;
  return value.risk_level || value.label || "Unavailable";
};

function JournalSummaryPage({ checkpoints }) {
  const counts = {
    low: 0,
    moderate: 0,
    high: 0,
    severe: 0,
    noTravel: 0,
    unavailable: 0,
  };

  checkpoints.forEach((checkpoint) => {
    const risk = String(checkpoint.risk?.overall_risk || "").toLowerCase();

    if (risk === "low") counts.low++;
    else if (risk === "moderate") counts.moderate++;
    else if (risk === "high") counts.high++;
    else if (risk === "severe") counts.severe++;
    else if (risk === "no travel" || risk === "no_travel") counts.noTravel++;
    else counts.unavailable++;
  });

  const hasNoTravel = counts.noTravel > 0;
  const hasSevere = counts.severe > 0;

  return (
    <article
      className="flex min-h-[520px] w-full flex-col overflow-hidden px-7 py-9 sm:min-h-[600px] sm:px-12"
      style={{
        background: "linear-gradient(145deg, #202326, #191C1E 60%, #263D36)",
        color: "#F0EBDD",
      }}
    >
      <p className="text-[10px] font-semibold tracking-[0.25em] text-[#B8C8BB]">
        STORMROUTE JOURNAL
      </p>

      <div className="my-8">
        <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-[#D9B878]">
          FINAL FIELD REPORT
        </p>
        <h2 className="text-3xl font-semibold sm:text-4xl">Journey Summary</h2>
        <p className="mt-3 text-sm leading-6 text-[#C1C2BC]">
          A checkpoint-by-checkpoint overview of the forecast risks along this
          route.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          ["Low", counts.low, "#D3E0D5", "#174C50"],
          ["Moderate", counts.moderate, "#D9B878", "#393326"],
          ["High", counts.high, "#D98270", "#302321"],
          ["Severe", counts.severe, "#A94F46", "#FFFFFF"],
          ["No travel", counts.noTravel, "#722F35", "#FFFFFF"],
          ["Unavailable", counts.unavailable, "#B8B8B0", "#303638"],
        ].map(([label, count, background, color]) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-xl p-4"
            style={{ background, color }}
          >
            <span className="text-sm font-semibold">{label}</span>
            <span className="text-2xl font-bold tabular-nums">{count}</span>
          </div>
        ))}
      </div>

      <div className="mt-7 rounded-xl border border-[#52675C] bg-[#263D36] p-4">
        <div className="flex items-center gap-3">
          {hasNoTravel || hasSevere ? (
            <AlertTriangle className="shrink-0 text-[#D98270]" size={22} />
          ) : (
            <ShieldCheck className="shrink-0 text-[#83B49B]" size={22} />
          )}

          <div>
            <p className="text-sm font-semibold text-[#F0EBDD]">
              {hasNoTravel
                ? "No-travel conditions detected"
                : hasSevere
                  ? "Severe weather conditions detected"
                  : "Checkpoint review completed"}
            </p>
            <p className="mt-1 text-xs leading-5 text-[#C1C2BC]">
              {hasNoTravel
                ? "Review the affected checkpoints carefully before considering this journey."
                : hasSevere
                  ? "Review severe-risk checkpoints before departure."
                  : "Review individual checkpoint reports for the full weather picture."}
            </p>
          </div>
        </div>
      </div>

      {counts.unavailable > 0 && (
        <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#C1C2BC]">
          <CloudOff size={16} className="mt-0.5 shrink-0" />
          {counts.unavailable} checkpoint(s) have no overall risk
          classification. Missing forecasts are not assumed to be safe.
        </div>
      )}

      <div className="mt-auto border-t border-[#414448] pt-5 text-center text-[10px] tracking-[0.2em] text-[#A9ADB0]">
        END OF WEATHER FIELD NOTES
      </div>
    </article>
  );
}

export default function CheckpointForecastList({
  checkpoints = [],
  selectedCheckpointId,
  onCheckpointSelect,
  route,
  journey,
}) {
  const [currentPage, setCurrentPage] = useState(0);

  const journalCheckpoints = useMemo(
    () =>
      checkpoints.map((checkpoint) => {
        const originalRisk = checkpoint.risk || {};
        const originalWeatherRisks = originalRisk.weather_risks || {};

        return {
          ...checkpoint,
          locationName:
            checkpoint.locationName ||
            checkpoint.location_name ||
            checkpoint.location?.name ||
            `Checkpoint ${checkpoint.checkpoint_id}`,
          distanceFromOriginMiles:
            checkpoint.distanceFromOriginMiles ??
            checkpoint.distance_from_origin_miles,
          arrivalTime: checkpoint.arrivalTime || checkpoint.arrival_time,
          forecastAvailable:
            checkpoint.forecastAvailable ??
            checkpoint.forecast_available ??
            false,
          risk: {
            ...originalRisk,
            weather_risks: {
              wind: getRiskLabel(originalWeatherRisks.wind),
              rain: getRiskLabel(originalWeatherRisks.rain),
              snow: getRiskLabel(originalWeatherRisks.snow),
            },
          },
        };
      }),
    [checkpoints],
  );

  const origin = getPlaceName(journey?.origin);
  const destination = getPlaceName(journey?.destination);

  const pages = useMemo(() => {
    const cover = (
      <JournalCover
        routeNumber={route?.route_number || 1}
        routeName={route?.name || "Weather Journey"}
        origin={origin}
        destination={destination}
      />
    );

    const introduction = (
      <JournalIntroduction
        origin={origin}
        destination={destination}
        departureTime={journey?.departure_time}
        distanceMiles={route?.distance_miles ?? route?.distance}
        durationMinutes={
          route?.duration_seconds != null ? route.duration_seconds / 60 : null
        }
        loadWeight={journey?.load_weight_lb}
        checkpointCount={journalCheckpoints.length}
      />
    );

    const checkpointPages = journalCheckpoints.map((checkpoint, index) => (
      <CheckpointJournalPage
        key={checkpoint.checkpoint_id ?? index}
        checkpoint={checkpoint}
        pageNumber={index + 1}
        totalCheckpoints={journalCheckpoints.length}
      />
    ));

    const summary = <JournalSummaryPage checkpoints={journalCheckpoints} />;

    return [cover, introduction, ...checkpointPages, summary];
  }, [origin, destination, route, journey, journalCheckpoints]);

  useEffect(() => {
    setCurrentPage(0);
  }, [route]);

  useEffect(() => {
    if (selectedCheckpointId === null || selectedCheckpointId === undefined) {
      return;
    }

    const index = journalCheckpoints.findIndex(
      (checkpoint) => checkpoint.checkpoint_id === selectedCheckpointId,
    );

    if (index !== -1) {
      setCurrentPage(index + 2);
    }
  }, [selectedCheckpointId, journalCheckpoints]);

  const handlePageChange = (nextPage) => {
    setCurrentPage(nextPage);

    const checkpointIndex = nextPage - 2;

    if (checkpointIndex >= 0 && checkpointIndex < journalCheckpoints.length) {
      onCheckpointSelect?.(journalCheckpoints[checkpointIndex].checkpoint_id);
    }
  };

  if (!route || !journalCheckpoints.length) {
    return (
      <div className="rounded-2xl border border-app-border bg-app-surface p-8 text-center">
        <CloudOff className="mx-auto mb-3 text-app-text-muted" size={28} />
        <p className="font-semibold text-app-text">
          No checkpoint journal available
        </p>
        <p className="mt-2 text-sm text-app-text-muted">
          Checkpoint arrival-weather information is not available for this
          route.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-app-accent">
          ROUTE FIELD JOURNAL
        </p>
        <h2 className="mt-2 text-xl font-semibold text-app-text">
          Explore your weather journey
        </h2>
        <p className="mt-1 text-sm text-app-text-muted">
          Turn through the journal to review each checkpoint's arrival forecast.
        </p>
      </div>

      <PageFlip
        pages={pages}
        currentPage={currentPage}
        onPageChange={handlePageChange}
      />
    </section>
  );
}
