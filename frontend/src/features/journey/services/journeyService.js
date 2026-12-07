
import { apiRequest } from "../../../services/apiClient";

const POUNDS_PER_TONNE = 2204.62262;

function buildJourneyPayload(form) {
  const departureDateTime = new Date(
    `${form.departureDate}T${form.departureTime}`
  );

  if (Number.isNaN(departureDateTime.getTime())) {
    throw new Error("Please enter a valid departure date and time.");
  }

  if (departureDateTime <= new Date()) {
    throw new Error("Departure time must be in the future.");
  }

  const weightInTonnes = Number(form.loadWeight);

  if (!Number.isFinite(weightInTonnes) || weightInTonnes <= 0) {
    throw new Error("Load weight must be greater than zero.");
  }

  return {
    origin: form.origin.trim(),
    destination: form.destination.trim(),
    departure_time: departureDateTime.toISOString(),
    load_weight_lb: (
      weightInTonnes * POUNDS_PER_TONNE
    ).toFixed(2),
    checkpoint_interval_miles: Number(form.checkpointInterval),
  };
}

export async function analyzeJourney(form) {
  const payload = buildJourneyPayload(form);

  return apiRequest("/journeys/analyze/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
