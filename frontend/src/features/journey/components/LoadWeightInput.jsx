
import { Weight } from "lucide-react";

function LoadWeightInput({ value, onChange }) {
  return (
    <div>
      <label
        htmlFor="loadWeight"
        className="flex items-center gap-2 text-sm font-medium"
      >
        <Weight size={16} className="text-app-text-muted" />
        Truck load weight
      </label>

      <div className="relative">
        <input
          id="loadWeight"
          type="number"
          min="0.1"
          step="0.1"
          value={value}
          onChange={(event) => onChange("loadWeight", event.target.value)}
          placeholder="Enter load weight"
          required
          className="mt-2 w-full rounded-xl border border-app-border bg-app-input-bg px-4 py-3 pr-20 text-sm text-app-text outline-none transition focus:border-app-accent"
        />

        <span className="absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-sm text-app-text-muted">
          tonnes
        </span>
      </div>
    </div>
  );
}

export default LoadWeightInput;
