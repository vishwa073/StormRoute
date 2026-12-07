
import math

from .thresholds import (
    WIND_THRESHOLDS,
    RAIN_THRESHOLDS,
    SNOW_THRESHOLDS,
)


class RiskCalculator:
    """Classifies individual weather measurements into risk levels."""


    @staticmethod
    def _classify(value, thresholds, inclusive_severe_max=False):
        if value is None:
            return "unavailable"

        if (
            isinstance(value, bool)
            or not isinstance(value, (int, float))
            or not math.isfinite(value)
            or value < 0
        ):
            raise ValueError(
                "Weather measurements must be finite, non-negative numbers."
            )

        for risk_level, (minimum, maximum) in thresholds.items():
            if (
                risk_level == "severe"
                and inclusive_severe_max
                and minimum <= value <= maximum
            ):
                return risk_level

            if minimum <= value < maximum:
                return risk_level

        return "unavailable"



    def classify_wind(self, wind_mph):
        return self._classify(wind_mph, WIND_THRESHOLDS)

    def classify_rain(self, rain_inches_per_hour):
        return self._classify(
            rain_inches_per_hour,
            RAIN_THRESHOLDS,
            inclusive_severe_max=True,
        )

    def classify_snow(self, snow_inches_per_hour):
        return self._classify(
            snow_inches_per_hour,
            SNOW_THRESHOLDS,
            inclusive_severe_max=True,
        )


    def classify_weather(self, weather):
        """Classify all available weather measurements."""

        if not isinstance(weather, dict):
            raise ValueError("Weather data must be a dictionary.")

        return {
            "wind": self.classify_wind(weather.get("wind_mph")),
            "rain": self.classify_rain(
                weather.get("rain_inches_per_hour")
            ),
            "snow": self.classify_snow(
                weather.get("snow_inches_per_hour")
            ),
        }
