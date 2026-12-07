
import math
from urllib.parse import quote

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from django.conf import settings


class TomTomGeocodingError(Exception):
    """Raised when TomTom geocoding fails."""


class TomTomGeocodingClient:
    """Converts addresses and place names into geographic coordinates."""

    BASE_URL = "https://api.tomtom.com/search/2/geocode"
    DEFAULT_TIMEOUT = 30

    def __init__(self):
        self.api_key = settings.TOMTOM_API_KEY

        if not self.api_key:
            raise TomTomGeocodingError(
                "TomTom API key is not configured."
            )

        self.session = requests.Session()

        retry_strategy = Retry(
            total=3,
            connect=3,
            read=3,
            status=3,
            backoff_factor=1,
            status_forcelist=(429, 500, 502, 503, 504),
            allowed_methods=frozenset(["GET"]),
            respect_retry_after_header=True,
            raise_on_status=False,
        )

        adapter = HTTPAdapter(max_retries=retry_strategy)
        self.session.mount("https://", adapter)

    def geocode(self, address):
        """Resolve an address into coordinates and a formatted address."""

        if not isinstance(address, str) or not address.strip():
            raise ValueError("Address must be a non-empty string.")

        encoded_address = quote(address.strip(), safe="")
        url = f"{self.BASE_URL}/{encoded_address}.json"

        try:
            response = self.session.get(
                url,
                params={
                    "key": self.api_key,
                    "limit": 1,
                },
                timeout=self.DEFAULT_TIMEOUT,
            )

            if response.status_code in (401, 403):
                raise TomTomGeocodingError(
                    "TomTom rejected the API key or Geocoding API access."
                )

            if response.status_code == 429:
                raise TomTomGeocodingError(
                    "TomTom geocoding rate limit exceeded."
                )

            response.raise_for_status()

        except requests.Timeout as exc:
            raise TomTomGeocodingError(
                "TomTom geocoding request timed out."
            ) from exc

        except requests.RequestException as exc:
            raise TomTomGeocodingError(
                f"TomTom geocoding request failed: {exc}"
            ) from exc

        try:
            data = response.json()
        except ValueError as exc:
            raise TomTomGeocodingError(
                "TomTom returned an invalid JSON response."
            ) from exc

        results = data.get("results") if isinstance(data, dict) else None

        if not isinstance(results, list):
            raise TomTomGeocodingError(
                "TomTom returned an unexpected geocoding response."
            )

        if not results:
            raise TomTomGeocodingError(
                f"No location found for: {address}"
            )

        result = results[0]
        position = result.get("position")

        if not isinstance(position, dict):
            raise TomTomGeocodingError(
                "Geocoding result has no valid position."
            )

        latitude = position.get("lat")
        longitude = position.get("lon")

        if (
            isinstance(latitude, bool)
            or isinstance(longitude, bool)
            or not isinstance(latitude, (int, float))
            or not isinstance(longitude, (int, float))
            or not math.isfinite(latitude)
            or not math.isfinite(longitude)
            or not -90 <= latitude <= 90
            or not -180 <= longitude <= 180
        ):
            raise TomTomGeocodingError(
                "TomTom returned invalid coordinates."
            )

        address_data = result.get("address", {})

        return {
            "latitude": float(latitude),
            "longitude": float(longitude),
            "formatted_address": address_data.get(
                "freeformAddress", address.strip()
            ),
        }

    def reverse_geocode(self, latitude, longitude):
        """Resolve coordinates into readable location information."""

        if (
            isinstance(latitude, bool)
            or isinstance(longitude, bool)
            or not isinstance(latitude, (int, float))
            or not isinstance(longitude, (int, float))
            or not math.isfinite(latitude)
            or not math.isfinite(longitude)
            or not -90 <= latitude <= 90
            or not -180 <= longitude <= 180
        ):
            raise ValueError("Invalid latitude or longitude.")

        url = (
            "https://api.tomtom.com/search/2/reverseGeocode/"
            f"{latitude},{longitude}.json"
        )

        try:
            response = self.session.get(
                url,
                params={
                    "key": self.api_key,
                    "returnSpeedLimit": False,
                },
                timeout=self.DEFAULT_TIMEOUT,
            )

            if response.status_code in (401, 403):
                raise TomTomGeocodingError(
                    "TomTom rejected the API key or Reverse Geocoding access."
                )

            if response.status_code == 429:
                raise TomTomGeocodingError(
                    "TomTom reverse geocoding rate limit exceeded."
                )

            response.raise_for_status()

        except requests.Timeout as exc:
            raise TomTomGeocodingError(
                "TomTom reverse geocoding request timed out."
            ) from exc

        except requests.RequestException as exc:
            raise TomTomGeocodingError(
                f"TomTom reverse geocoding request failed: {exc}"
            ) from exc

        try:
            data = response.json()
        except ValueError as exc:
            raise TomTomGeocodingError(
                "TomTom returned invalid reverse geocoding JSON."
            ) from exc

        addresses = data.get("addresses") if isinstance(data, dict) else None

        if not isinstance(addresses, list):
            raise TomTomGeocodingError(
                "TomTom returned an unexpected reverse geocoding response."
            )

        if not addresses:
            return None

        address_data = addresses[0].get("address", {})

        if not isinstance(address_data, dict):
            return None

        street = address_data.get("streetName")
        locality = address_data.get("municipalitySubdivision")
        municipality = address_data.get("municipality")
        country = address_data.get("country")
        country_code = address_data.get("countryCode")
        formatted_address = address_data.get("freeformAddress")

        location_name = (
            street
            or locality
            or municipality
            or formatted_address
        )

        return {
            "location_name": location_name,
            "street": street,
            "locality": locality,
            "municipality": municipality,
            "country": country,
            "country_code": country_code,
            "formatted_address": formatted_address,
        }
