
import { CloudSun, FlaskConical } from "lucide-react";

export default function DemoScenarioToggle({
  isDemoMode,
  onModeChange,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-app-border bg-app-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-app-text">
          Weather display mode
        </p>
        <p className="mt-1 text-xs text-app-text-muted">
          Switch between actual weather and a simulated demonstration.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onModeChange(false)}
          aria-pressed={!isDemoMode}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            !isDemoMode
              ? "bg-app-accent text-white"
              : "border border-app-border bg-app-panel text-app-text-muted hover:text-app-text"
          }`}
        >
          <CloudSun size={16} />
          Live
        </button>

        <button
          type="button"
          onClick={() => onModeChange(true)}
          aria-pressed={isDemoMode}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            isDemoMode
              ? "bg-app-accent text-white"
              : "border border-app-border bg-app-panel text-app-text-muted hover:text-app-text"
          }`}
        >
          <FlaskConical size={16} />
          Demo
        </button>
      </div>
    </div>
  );
}
