
import { ArrowRight, LoaderCircle } from "lucide-react";

import LocationInput from "./LocationInput";
import DepartureFields from "./DepartureFields";
import LoadWeightInput from "./LoadWeightInput";
import CheckpointSelector from "./CheckpointSelector";

function JourneyForm({
  form,
  updateField,
  handleSubmit,
  isSubmitting,
  error,
}) {
  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-app-border bg-app-surface p-5 shadow-sm md:p-6"
    >
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Journey details</h2>
        <p className="mt-1 text-sm text-app-text-muted">
          Enter your trip information to explore suitable routes.
        </p>
      </div>

      <div className="space-y-5">
        <LocationInput
          label="Starting location"
          name="origin"
          value={form.origin}
          onChange={updateField}
          placeholder="Enter origin"
        />

        <LocationInput
          label="Destination"
          name="destination"
          value={form.destination}
          onChange={updateField}
          placeholder="Enter destination"
        />

        <DepartureFields form={form} updateField={updateField} />

        <LoadWeightInput
          value={form.loadWeight}
          onChange={updateField}
        />

        <CheckpointSelector
          value={form.checkpointInterval}
          onChange={updateField}
        />
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-app-accent px-5 py-3.5 text-sm font-semibold text-[#252a35] transition hover:bg-app-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Analyzing routes...
          </>
        ) : (
          <>
            Analyze routes
            <ArrowRight size={18} />
          </>
        )}
      </button>
    </form>
  );
}

export default JourneyForm;
