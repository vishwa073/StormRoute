
from .thresholds import LOAD_THRESHOLDS, RISK_SEVERITY
from .calculator import RiskCalculator
import math
from decimal import Decimal

class CheckpointRiskService:
    """Evaluates weather risk with truck load considerations."""

    def __init__(self, calculator=None):
        self.calculator = calculator or RiskCalculator()

    def calculate_checkpoint_risk(self, weather, load_weight_lb):
        if (
            isinstance(load_weight_lb, bool)
            or not isinstance(load_weight_lb, (int, float,Decimal))
            or not math.isfinite(load_weight_lb)
            or load_weight_lb < 0
        ):
            raise ValueError("Load weight must be a non-negative number.")

        weather_risks = self.calculator.classify_weather(weather)

        wind = weather.get("wind_mph")
        rain = weather.get("rain_inches_per_hour")
        snow = weather.get("snow_inches_per_hour")

        # Missing weather data must not be treated as safe.
        if "unavailable" in weather_risks.values():
            return {
                "overall_risk": "unavailable",
                "weather_risks": weather_risks,
                "no_travel": False,
                "reason": "One or more weather measurements are unavailable.",
            }

        # Apply absolute wind safety rule.
        if wind >= LOAD_THRESHOLDS["no_travel_wind_mph"]:
            return {
                "overall_risk": "no_travel",
                "weather_risks": weather_risks,
                "no_travel": True,
                "reason": "Wind speed reaches the absolute no-travel threshold.",
            }

        # Heavy-load wind restriction.
        if (
            wind >= LOAD_THRESHOLDS["heavy_load_no_travel_wind_mph"]
            and load_weight_lb > LOAD_THRESHOLDS[
                "heavy_load_no_travel_weight_lb"
            ]
        ):
            return {
                "overall_risk": "no_travel",
                "weather_risks": weather_risks,
                "no_travel": True,
                "reason": "Wind speed is unsafe for this truck's load weight.",
            }

        # Severe risk for heavy loads in high wind.
        if (
            LOAD_THRESHOLDS["severe_wind_mph"] <= wind
            < LOAD_THRESHOLDS["severe_wind_max_mph"]
            and load_weight_lb > LOAD_THRESHOLDS["severe_load_weight_lb"]
        ):
            weather_risks["wind"] = "severe"

        # Overall risk is the highest individual weather risk.
        overall_risk = max(
            weather_risks.values(),
            key=lambda risk: RISK_SEVERITY[risk],
        )

        return {
            "overall_risk": overall_risk,
            "weather_risks": weather_risks,
            "no_travel": overall_risk == "no_travel",
            "reason": "Risk determined from weather conditions and truck load.",
        }
