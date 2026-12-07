
import { Route } from "lucide-react";

const intervals = ["10", "25", "50"];

function CheckpointSelector({ value, onChange }) {
  return (
    <fieldset>
      <legend className="flex items-center gap-2 text-sm font-medium">
        <Route size={16} className="text-app-text-muted" />
        Checkpoint interval
      </legend>

      <div className="mt-2 grid grid-cols-3 gap-2">
        {intervals.map((interval) => {
          const active = value === interval;

          return (
            <button
              key={interval}
              type="button"
              onClick={() => onChange("checkpointInterval", interval)}
              aria-pressed={active}
              className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                active
                  ? "border-app-accent bg-app-accent/15 text-app-text"
                  : "border-app-border bg-app-input-bg text-app-text-muted hover:border-app-accent/60"
              }`}
            >
              {interval} miles
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default CheckpointSelector;
