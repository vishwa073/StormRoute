import math
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from datetime import datetime
from django.conf import settings
from django.utils import timezone

class TomTomRoutingError(Exception):
    """Raised when TomTom routing requests fail."""


class TomTomRoutingClient:
    """
    Handles communication with the TomTom Routing API v1.
    """

    BASE_URL = "https://api.tomtom.com/routing/1/calculateRoute"

    DEFAULT_TIMEOUT = 30
    RETRY_TOTAL = 3
    RETRY_BACKOFF_FACTOR = 1
    RETRY_STATUS_CODES = (429, 500, 502, 503, 504)

    def __init__(self):
        self.api_key = settings.TOMTOM_API_KEY

        if not self.api_key:
            raise TomTomRoutingError("TomTom API key is not configured.")

        self.session = requests.Session()

        retry_strategy = Retry(
            total=self.RETRY_TOTAL,
            connect=self.RETRY_TOTAL,
            read=self.RETRY_TOTAL,
            status=self.RETRY_TOTAL,
            backoff_factor=self.RETRY_BACKOFF_FACTOR,
            status_forcelist=self.RETRY_STATUS_CODES,
            allowed_methods=frozenset(["GET"]),
            respect_retry_after_header=True,
            raise_on_status=False,
        )

        adapter = HTTPAdapter(max_retries=retry_strategy)

        self.session.mount("https://", adapter)
        self.session.mount("http://", adapter)

    @staticmethod
    def _validate_coordinates(coordinates, field_name):
        """Validate latitude and longitude coordinates."""

        if not isinstance(coordinates, dict):
            raise ValueError(f"{field_name} must be a dictionary.")

        latitude = coordinates.get("latitude")
        longitude = coordinates.get("longitude")

        if latitude is None or longitude is None:
            raise ValueError(f"{field_name} must contain latitude and longitude.")

        try:
            latitude = float(latitude)
            longitude = float(longitude)
        except (TypeError, ValueError):
            raise ValueError(f"{field_name} coordinates must be numeric.")

        if not -90 <= latitude <= 90:
            raise ValueError(f"{field_name} latitude must be between -90 and 90.")

        if not -180 <= longitude <= 180:
            raise ValueError(f"{field_name} longitude must be between -180 and 180.")

        return {
            "latitude": latitude,
            "longitude": longitude,
        }

    def calculate_routes(self, origin, destination, departure_time):
        """
        Calculate one primary route and up to two alternatives.

        Coordinates must be dictionaries containing latitude
        and longitude.
        """

        # Validate coordinates
        origin = self._validate_coordinates(origin, "Origin")
        destination = self._validate_coordinates(destination, "Destination")

        # Validate departure time
        if not isinstance(departure_time, datetime):
            raise ValueError("departure_time must be a datetime.")

        if (
            departure_time.tzinfo is None
            or departure_time.utcoffset() is None
            ):
            raise ValueError(
                "departure_time must include a valid timezone."
            )
            
        if departure_time <= timezone.now():
            raise ValueError(
                "departure_time must be in the future."
            )

        # Prevent identical origin and destination
        if (
            origin["latitude"] == destination["latitude"]
            and origin["longitude"] == destination["longitude"]
        ):
            raise ValueError("Origin and destination coordinates cannot be identical.")

        # Construct route coordinates
        origin_coordinates = f"{origin['latitude']},{origin['longitude']}"

        destination_coordinates = (
            f"{destination['latitude']},{destination['longitude']}"
        )

        locations = f"{origin_coordinates}:{destination_coordinates}"

        url = f"{self.BASE_URL}/{locations}/json"

        # TomTom API parameters
        params = {
            "key": self.api_key,
            "travelMode": "truck",
            "routeType": "fastest",
            "maxAlternatives": 2,
            "routeRepresentation": "polyline",
            "sectionType": "travelMode",
            "departAt": departure_time.isoformat(),
        }

        # Send routing request
        try:
            response = self.session.get(
                url, params=params, timeout=self.DEFAULT_TIMEOUT
            )

            if response.status_code == 401:
                raise TomTomRoutingError(
                    "TomTom authentication failed. Check the API key."
                )

            if response.status_code == 403:
                raise TomTomRoutingError(
                    "TomTom access forbidden. Check API permissions."
                )

            if response.status_code == 429:
                raise TomTomRoutingError(
                    "TomTom API rate limit exceeded. Try again later."
                )

            response.raise_for_status()

        except requests.Timeout as exc:
            raise TomTomRoutingError("TomTom routing request timed out.") from exc

        except requests.RequestException as exc:
            status_code = exc.response.status_code if exc.response is not None else None

            raise TomTomRoutingError(
                f"TomTom request failed. HTTP status: {status_code}"
            ) from exc

        # Parse API response
        try:
            response_data = response.json()
        except ValueError as exc:
            raise TomTomRoutingError(
                "TomTom returned an invalid JSON response."
            ) from exc

        if not isinstance(response_data, dict):
            raise TomTomRoutingError("TomTom returned an unexpected response format.")

        routes = response_data.get("routes")

        if not isinstance(routes, list) or not routes:
            raise TomTomRoutingError("TomTom did not return any routes.")

        if len(routes) > 3:
            raise TomTomRoutingError("TomTom returned more routes than requested.")

        return self._normalize_routes(routes)

    @staticmethod
    def _normalize_routes(routes):
        """
        Convert TomTom route responses into a consistent
        internal application format.
        """

        normalized_routes = []

        for index, route in enumerate(routes, start=1):
            if not isinstance(route, dict):
                raise TomTomRoutingError(
                    f"Route {index} has an invalid response structure."
                )

            summary = route.get("summary")

            if not isinstance(summary, dict):
                raise TomTomRoutingError(f"Route {index} has an invalid summary.")

            distance = summary.get("lengthInMeters")
            duration = summary.get("travelTimeInSeconds")

            if (
                not isinstance(distance, (int, float))
                or isinstance(distance, bool)
                or not math.isfinite(distance)
                or distance <= 0
            ):
                raise TomTomRoutingError(f"Route {index} has an invalid distance.")

            if (
                not isinstance(duration, (int, float))
                or isinstance(duration, bool)
                or not math.isfinite(duration)
                or duration <= 0
            ):
                raise TomTomRoutingError(
                    f"Route {index} has an invalid travel duration."
                )

            geometry = []

            legs = route.get("legs")

            if not isinstance(legs, list) or not legs:
                raise TomTomRoutingError(f"Route {index} has invalid or missing legs.")

            for leg in legs:

                if not isinstance(leg, dict):
                    raise TomTomRoutingError(f"Route {index} contains an invalid leg.")

                points = leg.get("points")

                if not isinstance(points, list) or not points:
                    raise TomTomRoutingError(
                        f"Route {index} contains a leg with invalid points."
                    )

                for point in points:

                    if not isinstance(point, dict):
                        raise TomTomRoutingError(
                            f"Route {index} contains an invalid geometry point."
                        )

                    latitude = point.get("latitude")
                    longitude = point.get("longitude")

                    if latitude is None or longitude is None:
                        continue

                    try:
                        latitude = float(latitude)
                        longitude = float(longitude)
                    except (TypeError, ValueError):
                        continue
                    if not math.isfinite(latitude) or not math.isfinite(longitude):
                        continue
                    if not -90 <= latitude <= 90:
                        continue

                    if not -180 <= longitude <= 180:
                        continue

                    geometry.append(
                        {
                            "latitude": latitude,
                            "longitude": longitude,
                        }
                    )

            if len(geometry) < 2:
                raise TomTomRoutingError(
                    f"Route {index}has insufficient valid geometry points."
                )

            normalized_routes.append(
                {
                    "route_id": f"tomtom-{index}",
                    "distance_meters": distance,
                    "duration_seconds": duration,
                    "geometry": geometry,
                }
            )

        return normalized_routes
