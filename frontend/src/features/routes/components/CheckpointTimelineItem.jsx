
import {
  CheckCircle2,
  Circle,
  MapPin,
  ChevronRight,
} from "lucide-react";

function CheckpointTimelineItem({
  checkpoint,
  isReached,
  isActive,
  isSelected,
  onSelect,
}) {
  const risk = (checkpoint.risk?.overall_risk || "unavailable")
    .replace("_", " ");

  return (
    <button
      type="button"
      onClick={() => onSelect(checkpoint)}
      className={`group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
        isSelected
          ? "border-app-accent bg-app-panel"
          : "border-app-border hover:bg-app-panel"
      }`}
    >
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
          isReached
            ? "bg-green-500/10 text-green-500"
            : isActive
              ? "bg-app-accent/10 text-app-accent"
              : "bg-app-panel text-app-text-muted"
        }`}
      >
        {isReached ? (
          <CheckCircle2 size={19} />
        ) : isActive ? (
          <MapPin size={19} />
        ) : (
          <Circle size={19} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-app-text">
            {checkpoint.location_name || checkpoint.checkpoint_id}
          </span>

          {isReached && (
            <span className="text-[10px] font-semibold text-green-500">
              Reached
            </span>
          )}

          {!isReached && isActive && (
            <span className="text-[10px] font-semibold text-app-accent">
              Upcoming
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-app-text-muted">
          {checkpoint.checkpoint_id} ·{" "}
          {Number(checkpoint.distance_from_origin_miles).toFixed(1)} mi
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="text-[10px] font-semibold uppercase text-app-text-muted">
          {risk}
        </span>
        <ChevronRight
          size={16}
          className="text-app-text-muted transition-transform group-hover:translate-x-1"
        />
      </div>
    </button>
  );
}

export default CheckpointTimelineItem;
