
import { apiRequest } from "./apiClient";

export async function reverseGeocodeLocation(latitude, longitude) {
  return apiRequest("/locations/reverse-geocode/", {
    method: "POST",
    body: JSON.stringify({
      latitude,
      longitude,
    }),
  });
}
