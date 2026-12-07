
import hashlib
import logging

from django.core.cache import cache

from integrations.routing.geocoding_client import (
    TomTomGeocodingClient,
    TomTomGeocodingError,
)

logger = logging.getLogger(__name__)


class LiveLocationService:
    """Resolves live GPS coordinates into readable locations."""

    CACHE_TIMEOUT = 60 * 60 * 24 * 30
    FAILURE_CACHE_TIMEOUT = 60 * 5
    CACHE_PREFIX = "live-location"

    def __init__(self, geocoding_client=None):
        self.geocoding_client = (
            geocoding_client or TomTomGeocodingClient()
        )

    @staticmethod
    def _cache_key(latitude, longitude):
        coordinate_key = f"{latitude:.5f},{longitude:.5f}"

        digest = hashlib.sha256(
            coordinate_key.encode("utf-8")
        ).hexdigest()

        return f"{LiveLocationService.CACHE_PREFIX}:{digest}"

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

    def resolve(self, latitude, longitude):
        """Return a cached or newly resolved readable location."""

        cache_key = self._cache_key(latitude, longitude)

        location = cache.get(cache_key)

        if location is not None:
            return location

        try:
            location = self.geocoding_client.reverse_geocode(
                latitude,
                longitude,
            )

        except TomTomGeocodingError:
            logger.warning(
                "Live location reverse geocoding failed.",
                exc_info=True,
            )

            location = self._fallback_location()

            cache.set(
                cache_key,
                location,
                self.FAILURE_CACHE_TIMEOUT,
            )

            return location

        if location is None:
            location = self._fallback_location()
            cache.set(
                cache_key,
                location,
                self.FAILURE_CACHE_TIMEOUT,
            )
        else:
            cache.set(
                cache_key,
                location,
                self.CACHE_TIMEOUT,
            )

        return location
