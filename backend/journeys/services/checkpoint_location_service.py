
import hashlib
import logging

from django.core.cache import cache

from integrations.routing.geocoding_client import (
    TomTomGeocodingClient,
    TomTomGeocodingError,
)

logger = logging.getLogger(__name__)


class CheckpointLocationService:
    """Enriches route checkpoints with readable location information."""

    CACHE_TIMEOUT = 60 * 60 * 24 * 30
    CACHE_PREFIX = "checkpoint-location"

    def __init__(self, geocoding_client=None):
        self.geocoding_client = (
            geocoding_client or TomTomGeocodingClient()
        )

    @staticmethod
    def _cache_key(latitude, longitude):
        """Create a stable cache key for rounded coordinates."""

        coordinate_key = f"{latitude:.5f},{longitude:.5f}"

        digest = hashlib.sha256(
            coordinate_key.encode("utf-8")
        ).hexdigest()

        return f"{CheckpointLocationService.CACHE_PREFIX}:{digest}"

    @staticmethod
    def _fallback_location():
        return {
            "location_name": "Location unavailable",
            "street": None,
            "locality": None,
            "municipality": None,
            "country": None,
            "country_code": None,
            "formatted_address": None,
        }

    def enrich_checkpoints(self, checkpoints):
        """
        Add readable location details to each checkpoint.

        Cached results are reused to reduce external API requests.
        """

        if not isinstance(checkpoints, list):
            raise ValueError("Checkpoints must be provided as a list.")

        enriched_checkpoints = []
        location_cache = {}

        for checkpoint in checkpoints:
            if not isinstance(checkpoint, dict):
                raise ValueError(
                    "Each checkpoint must be a dictionary."
                )

            latitude = checkpoint.get("latitude")
            longitude = checkpoint.get("longitude")

            if latitude is None or longitude is None:
                enriched_checkpoints.append({
                    **checkpoint,
                    **self._fallback_location(),
                })
                continue

            cache_key = self._cache_key(latitude, longitude)

            # Reuse a result if the same coordinates occur in this batch.
            if cache_key in location_cache:
                location = location_cache[cache_key]

            else:
                location = cache.get(cache_key)

                if location is None:
                    try:
                        location = self.geocoding_client.reverse_geocode(
                            latitude,
                            longitude,
                        )

                    except TomTomGeocodingError:
                        logger.warning(
                            "Reverse geocoding failed for checkpoint %s.",
                            checkpoint.get("checkpoint_id"),
                            exc_info=True,
                        )
                        location = self._fallback_location()

                    
                if location is None:
                    try:
                        location = self.geocoding_client.reverse_geocode(
                            latitude,
                            longitude,
                        )

                    except TomTomGeocodingError:
                        logger.warning(
                            "Reverse geocoding failed for checkpoint %s.",
                            checkpoint.get("checkpoint_id"),
                            exc_info=True,
                        )

                        location = self._fallback_location()

                        # Short cooldown for temporary failures.
                        cache.set(cache_key, location, 60 * 5)

                    if location is None:
                        location = self._fallback_location()
                        cache.set(cache_key, location, 60 * 5)
                    else:
                        cache.set(
                            cache_key,
                            location,
                            self.CACHE_TIMEOUT,
                        )

                location_cache[cache_key] = location


            enriched_checkpoints.append({
                **checkpoint,
                **location,
            })

        return enriched_checkpoints
