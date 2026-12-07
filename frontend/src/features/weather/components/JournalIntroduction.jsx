import { Clock3, MapPin, Package, Route, CloudSun } from "lucide-react";

function formatDuration(minutes) {
  if (minutes == null || !Number.isFinite(Number(minutes))) {
    return "Not available";
  }

  const totalMinutes = Math.round(Number(minutes));
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
}
function formatDepartureTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#414448] py-4 last:border-b-0">
      <span className="text-sm text-[#A9ADB0]">{label}</span>
      <span className="max-w-[65%] break-words text-right text-sm font-medium text-[#F0EBDD]">
        {value ?? "Not available"}
      </span>
    </div>
  );
}

export default function JournalIntroduction({
  origin = "Not available",
  destination = "Not available",
  departureTime,
  distanceMiles,
  durationMinutes,
  loadWeight,
  checkpointCount = 0,
}) {
  return (
    <article
      className="relative flex min-h-[520px] w-full flex-col overflow-hidden px-8 py-9 sm:min-h-[600px] sm:px-12 sm:py-10"
      style={{
        background:
          "linear-gradient(145deg, #202326 0%, #191C1E 55%, #24282A 100%)",
        color: "#F0EBDD",
      }}
    >
      {/* Page header */}
      <div className="mb-9 flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-[0.25em] text-[#A9BFAF]">
          STORMROUTE JOURNAL
        </span>

        <span className="text-[10px] tracking-[0.2em] text-[#C5A96F]">
          JOURNEY NOTES
        </span>
      </div>

      {/* Introduction */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2">
          <CloudSun size={17} className="text-[#D9B878]" />
          <span className="text-[10px] font-semibold tracking-[0.22em] text-[#B8C8BB]">
            BEFORE YOU BEGIN
          </span>
        </div>

        <h2 className="mb-4 text-3xl font-semibold tracking-tight text-[#F0EBDD] sm:text-4xl">
          Your Journey
        </h2>

        <p className="max-w-lg text-sm leading-7 text-[#C1C2BC] sm:text-base">
          Every checkpoint tells a part of your journey. Explore the weather
          conditions along your selected route, review the arrival forecasts and
          understand the risks before you travel.
        </p>
      </div>

      {/* Journey endpoints */}
      <div className="mb-7 rounded-lg border border-[#52675C] bg-[#263D36] p-4">
        <div className="mb-4 flex items-center gap-2">
          <Route size={16} className="text-[#D9B878]" />
          <span className="text-[10px] font-semibold tracking-[0.2em] text-[#C6D5C9]">
            SELECTED ROUTE
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <MapPin size={17} className="mt-0.5 shrink-0 text-[#83B49B]" />
            <div>
              <p className="text-[10px] tracking-wider text-[#A9BFAF]">
                ORIGIN
              </p>
              <p className="break-words text-sm font-medium text-[#F0EBDD]">
                {origin}
              </p>
            </div>
          </div>

          <div className="ml-2 h-4 border-l border-dashed border-[#83A99B]" />

          <div className="flex items-start gap-3">
            <MapPin size={17} className="mt-0.5 shrink-0 text-[#D98270]" />
            <div>
              <p className="text-[10px] tracking-wider text-[#A9BFAF]">
                DESTINATION
              </p>
              <p className="break-words text-sm font-medium text-[#F0EBDD]">
                {destination}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Journey details */}
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#C5A96F]">
          JOURNEY DETAILS
        </p>

        <DetailRow
          label="Departure"
          value={formatDepartureTime(departureTime)}
        />

        <DetailRow
          label="Total distance"
          value={
            distanceMiles != null
              ? `${Number(distanceMiles).toFixed(1)} miles`
              : "Not available"
          }
        />

        <DetailRow
          label="Estimated duration"
          value={formatDuration(durationMinutes)}
        />

        <DetailRow
          label="Load weight"
          value={
            loadWeight != null
              ? `${Number(loadWeight).toLocaleString("en-US")} lb`
              : "Not available"
          }
        />
      </div>

      {/* Checkpoint count */}
      <div className="mt-auto flex items-center justify-between gap-4 border-t border-[#414448] pt-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#344B40]">
            <Package size={18} className="text-[#D9B878]" />
          </div>

          <div>
            <p className="text-sm font-medium text-[#F0EBDD]">
              Checkpoint reports
            </p>
            <p className="text-xs text-[#A9ADB0]">Weather along your route</p>
          </div>
        </div>

        <span className="text-2xl font-semibold tabular-nums text-[#D9B878]">
          {checkpointCount}
        </span>
      </div>

      {/* Page number */}
      <div className="mt-6 text-center text-xs tracking-widest text-[#858C8C]">
        JOURNEY INTRODUCTION
      </div>
    </article>
  );
}
