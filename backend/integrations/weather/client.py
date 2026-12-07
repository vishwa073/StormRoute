
import math
from datetime import datetime, timezone as dt_timezone

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry


class OpenMeteoError(Exception):
    """Raised when Open-Meteo requests or responses fail."""


class OpenMeteoClient:
    BASE_URL = "https://api.open-meteo.com/v1/forecast"

    DEFAULT_TIMEOUT = 30
    MAX_LOCATIONS_PER_REQUEST = 50
    FORECAST_DAYS = 7

    HOURLY_VARIABLES = (
        "wind_speed_10m",
        "rain",
        "showers",
        "snowfall",
    )

    EXPECTED_UNITS = {
        "wind_speed_10m": ("mph", "mp/h"),
        "rain": ("inch",),
        "showers": ("inch",),
        "snowfall": ("inch",),
    }

    def __init__(self):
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

    @staticmethod
    def _validate_coordinate(coordinate, index):
        if not isinstance(coordinate, dict):
            raise ValueError(
                f"Checkpoint {index} must be a dictionary."
            )

        latitude = coordinate.get("latitude")
        longitude = coordinate.get("longitude")

        if latitude is None or longitude is None:
            raise ValueError(
                f"Checkpoint {index} must contain latitude and longitude."
            )

        try:
            latitude = float(latitude)
            longitude = float(longitude)
        except (TypeError, ValueError):
            raise ValueError(
                f"Checkpoint {index} coordinates must be numeric."
            )

        if not math.isfinite(latitude) or not -90 <= latitude <= 90:
            raise ValueError(
                f"Checkpoint {index} has an invalid latitude."
            )

        if not math.isfinite(longitude) or not -180 <= longitude <= 180:
            raise ValueError(
                f"Checkpoint {index} has an invalid longitude."
            )

        return {
            "latitude": latitude,
            "longitude": longitude,
        }

    @staticmethod
    def _parse_timestamp(value):
        try:
            timestamp = datetime.fromisoformat(value)
        except (TypeError, ValueError):
            raise OpenMeteoError(
                "Open-Meteo returned an invalid forecast timestamp."
            )

        if timestamp.tzinfo is None:
            timestamp = timestamp.replace(tzinfo=dt_timezone.utc)

        return timestamp

    @staticmethod
    def _validate_weather_value(value, field_name):
        if value is None:
            return None

        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise OpenMeteoError(
                f"Open-Meteo returned an invalid value for {field_name}."
            )

        if not math.isfinite(value):
            raise OpenMeteoError(
                f"Open-Meteo returned a non-finite value for {field_name}."
            )

        if value < 0:
            raise OpenMeteoError(
                f"Open-Meteo returned a negative value for {field_name}."
            )

        return float(value)

    def _fetch_batch(self, coordinates):
        params = {
            "latitude": ",".join(
                str(point["latitude"]) for point in coordinates
            ),
            "longitude": ",".join(
                str(point["longitude"]) for point in coordinates
            ),
            "hourly": ",".join(self.HOURLY_VARIABLES),
            "wind_speed_unit": "mph",
            "precipitation_unit": "inch",
            "timezone": "GMT",
            "forecast_days": self.FORECAST_DAYS,
        }

        try:
            response = self.session.get(
                self.BASE_URL,
                params=params,
                timeout=self.DEFAULT_TIMEOUT,
            )
            response.raise_for_status()

        except requests.Timeout as exc:
            raise OpenMeteoError(
                "Open-Meteo weather request timed out."
            ) from exc

        except requests.RequestException as exc:
            status_code = (
                exc.response.status_code if exc.response else None
            )
            raise OpenMeteoError(
                f"Open-Meteo request failed. HTTP status: {status_code}"
            ) from exc

        try:
            response_data = response.json()
        except ValueError as exc:
            raise OpenMeteoError(
                "Open-Meteo returned invalid JSON."
            ) from exc

        if isinstance(response_data, dict) and response_data.get("error"):
            raise OpenMeteoError(
                response_data.get(
                    "reason",
                    "Open-Meteo returned an API error.",
                )
            )

        if len(coordinates) == 1 and isinstance(response_data, dict):
            response_data = [response_data]

        if not isinstance(response_data, list):
            raise OpenMeteoError(
                "Open-Meteo returned an unexpected response structure."
            )

        if len(response_data) != len(coordinates):
            raise OpenMeteoError(
                "Open-Meteo returned an unexpected number of locations."
            )

        return [
            self._normalize_forecast(data, coordinate)
            for data, coordinate in zip(response_data, coordinates)
        ]

    def _normalize_forecast(self, response_data, coordinate):
        if not isinstance(response_data, dict):
            raise OpenMeteoError(
                "Open-Meteo returned an invalid location response."
            )

        hourly = response_data.get("hourly")
        units = response_data.get("hourly_units")

        if not isinstance(hourly, dict) or not isinstance(units, dict):
            raise OpenMeteoError(
                "Open-Meteo response is missing hourly data or units."
            )

        times = hourly.get("time")

        if not isinstance(times, list) or not times:
            raise OpenMeteoError(
                "Open-Meteo returned no hourly forecast timestamps."
            )

        for field, accepted_units in self.EXPECTED_UNITS.items():
            values = hourly.get(field)

            if not isinstance(values, list) or len(values) != len(times):
                raise OpenMeteoError(
                    f"Open-Meteo returned invalid hourly data for {field}."
                )

            if units.get(field) not in accepted_units:
                raise OpenMeteoError(
                    f"Unexpected unit for {field}: {units.get(field)}"
                )

        hourly_forecasts = []

        for index, time_value in enumerate(times):
            wind = self._validate_weather_value(
                hourly["wind_speed_10m"][index],
                "wind_speed_10m",
            )

            rain = self._validate_weather_value(
                hourly["rain"][index],
                "rain",
            )

            showers = self._validate_weather_value(
                hourly["showers"][index],
                "showers",
            )

            snowfall = self._validate_weather_value(
                hourly["snowfall"][index],
                "snowfall",
            )

            rain_total = (
                rain + showers
                if rain is not None and showers is not None
                else None
            )

            hourly_forecasts.append({
                "time": self._parse_timestamp(time_value),
                "wind_mph": wind,
                "rain_inches_per_hour": rain_total,
                "snow_inches_per_hour": snowfall,
            })

        return {
            "latitude": coordinate["latitude"],
            "longitude": coordinate["longitude"],
            "hourly": hourly_forecasts,
        }

    def get_forecasts(self, coordinates):
        if not isinstance(coordinates, list) or not coordinates:
            raise ValueError(
                "coordinates must be a non-empty list."
            )

        validated_coordinates = [
            self._validate_coordinate(coordinate, index)
            for index, coordinate in enumerate(coordinates, start=1)
        ]

        results = []

        for start in range(
            0,
            len(validated_coordinates),
            self.MAX_LOCATIONS_PER_REQUEST,
        ):
            batch = validated_coordinates[
                start:start + self.MAX_LOCATIONS_PER_REQUEST
            ]

            results.extend(self._fetch_batch(batch))

        return results
