
from datetime import datetime, timezone, timedelta

from .client import OpenMeteoClient, OpenMeteoError


class WeatherService:
    """Fetches hourly forecasts for route checkpoints."""

    HEATMAP_FORECAST_HOURS = 48

    def __init__(self, client=None):
        self.client = client or OpenMeteoClient()

    @staticmethod
    def _validate_arrival_time(arrival_time):
        if not isinstance(arrival_time, datetime):
            raise ValueError("Checkpoint arrival time must be a datetime.")

        if arrival_time.tzinfo is None or arrival_time.utcoffset() is None:
            raise ValueError(
                "Checkpoint arrival time must include a timezone."
            )

        return arrival_time.astimezone(timezone.utc)

    @staticmethod
    def _match_forecast(hourly_forecasts, arrival_time):
        available_forecasts = [
            forecast
            for forecast in hourly_forecasts
            if forecast["time"] <= arrival_time
        ]

        if not available_forecasts:
            return None

        matched_forecast = max(
            available_forecasts,
            key=lambda forecast: forecast["time"],
        )

        if arrival_time - matched_forecast["time"] >= timedelta(hours=1):
            return None

        return matched_forecast

    def get_route_weather(self, checkpoints, forecast_start_time=None):
        """
        Fetch weather once and return:
        1. Weather matched to each truck checkpoint's arrival time.
        2. Hourly forecast data for the next 48 hours at each checkpoint.
        """
        if not isinstance(checkpoints, list) or not checkpoints:
            raise ValueError("Checkpoints must be a non-empty list.")

        coordinates = []
        arrival_times = []

        for index, checkpoint in enumerate(checkpoints, start=1):
            if not isinstance(checkpoint, dict):
                raise ValueError(
                    f"Checkpoint {index} must be a dictionary."
                )

            if "latitude" not in checkpoint or "longitude" not in checkpoint:
                raise ValueError(
                    f"Checkpoint {index} must contain coordinates."
                )

            arrival_time = self._validate_arrival_time(
                checkpoint.get("arrival_time")
            )

            coordinates.append({
                "latitude": checkpoint["latitude"],
                "longitude": checkpoint["longitude"],
            })

            arrival_times.append(arrival_time)

        if forecast_start_time is None:
            forecast_start_time = datetime.now(timezone.utc)
        else:
            forecast_start_time = self._validate_arrival_time(
                forecast_start_time
            )

        forecast_end_time = forecast_start_time + timedelta(
            hours=self.HEATMAP_FORECAST_HOURS
        )

        forecasts = self.client.get_forecasts(coordinates)

        if len(forecasts) != len(checkpoints):
            raise OpenMeteoError(
                "Forecast count does not match checkpoint count."
            )

        checkpoint_results = []
        heatmap_results = []

        for checkpoint, arrival_time, forecast_data in zip(
            checkpoints,
            arrival_times,
            forecasts,
        ):
            hourly_forecasts = forecast_data["hourly"]

            matched_forecast = self._match_forecast(
                hourly_forecasts,
                arrival_time,
            )

            checkpoint_results.append({
                "checkpoint_id": checkpoint.get("checkpoint_id"),
                "latitude": forecast_data["latitude"],
                "longitude": forecast_data["longitude"],
                "arrival_time": arrival_time,
                "weather": matched_forecast,
                "forecast_available": matched_forecast is not None,
            })

            heatmap_hours = [
                forecast
                for forecast in hourly_forecasts
                if (
                    forecast_start_time - timedelta(minutes=30)
                    <= forecast["time"]
                    <= forecast_end_time + timedelta(minutes=30)
                )
            ]

            heatmap_results.append({
                "checkpoint_id": checkpoint.get("checkpoint_id"),
                "latitude": forecast_data["latitude"],
                "longitude": forecast_data["longitude"],
                "hourly_forecasts": heatmap_hours,
            })

        return {
            "checkpoint_weather": checkpoint_results,
            "heatmap_weather": {
                "forecast_start_time": forecast_start_time,
                "forecast_end_time": forecast_end_time,
                "forecast_hours": self.HEATMAP_FORECAST_HOURS,
                "checkpoints": heatmap_results,
            },
        }

    def get_checkpoint_weather(self, checkpoints):
        """
        Backward-compatible method for existing journey analysis.
        """
        result = self.get_route_weather(checkpoints)

        return result["checkpoint_weather"]
