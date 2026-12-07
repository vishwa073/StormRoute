import logging
from optimization.services import RouteOptimizationService
from integrations.routing.geocoding_client import (
    TomTomGeocodingClient,
    TomTomGeocodingError,
)
from integrations.routing.tomtom_client import (
    TomTomRoutingClient,
    TomTomRoutingError,
)
from integrations.weather.services import (
    WeatherService,
)
from integrations.weather.client import OpenMeteoError

from risk_engine.services import CheckpointRiskService

from .checkpoint_service import CheckpointService
from .arrival_time_service import ArrivalTimeService
from .checkpoint_location_service import CheckpointLocationService

logger = logging.getLogger(__name__)


class JourneyAnalysisService:
    """Orchestrates geocoding, routing, checkpoints, weather and risk."""

    METERS_PER_MILE = 1609.344

    def __init__(
        self,
        geocoding_client=None,
        routing_client=None,
        weather_service=None,
        checkpoint_service=None,
        risk_service=None,
        checkpoint_location_service=None,
    ):
        self.geocoding_client = geocoding_client or TomTomGeocodingClient()
        self.optimizer = RouteOptimizationService()
        self.routing_client = routing_client or TomTomRoutingClient()
        self.weather_service = weather_service or WeatherService()
        self.checkpoint_service = checkpoint_service or CheckpointService()
        self.risk_service = risk_service or CheckpointRiskService()

        self.checkpoint_location_service = (
            checkpoint_location_service
            or CheckpointLocationService(geocoding_client=self.geocoding_client)
        )

    def analyze(self, journey_data):
        """Analyze every route returned by the routing provider."""

        origin = self.geocoding_client.geocode(journey_data["origin"])
        destination = self.geocoding_client.geocode(journey_data["destination"])

        departure_time = journey_data["departure_time"]
        load_weight_lb = journey_data["load_weight_lb"]
        interval_miles = journey_data["checkpoint_interval_miles"]

        routes = self.routing_client.calculate_routes(
            origin,
            destination,
            departure_time,
        )

        if not routes:
            raise TomTomRoutingError("The routing provider returned no routes.")

        analyzed_routes = []

        for route in routes:
            analyzed_routes.append(
                self._analyze_route(
                    route=route,
                    departure_time=departure_time,
                    load_weight_lb=load_weight_lb,
                    interval_miles=interval_miles,
                )
            )

        optimization_result = self.optimizer.optimize_routes(analyzed_routes)

        return {
            "origin": origin,
            "destination": destination,
            "departure_time": departure_time,
            "load_weight_lb": load_weight_lb,
            "checkpoint_interval_miles": interval_miles,
            "route_count": len(analyzed_routes),
            **optimization_result,
        }

    def _analyze_route(
        self,
        route,
        departure_time,
        load_weight_lb,
        interval_miles,
    ):
        route_id = route["route_id"]

        route_distance_miles = route["distance_meters"] / self.METERS_PER_MILE

        checkpoints = self.checkpoint_service.generate_checkpoints(
            route["geometry"],
            interval_miles,
            total_distance_miles=route_distance_miles,
        )

        checkpoints = ArrivalTimeService.calculate_arrival_times(
            checkpoints,
            departure_time,
            route["duration_seconds"],
        )

        # Enrich checkpoints with readable location information.
        checkpoints = self.checkpoint_location_service.enrich_checkpoints(checkpoints)

        route_weather = self.weather_service.get_route_weather(
            checkpoints,
            forecast_start_time=departure_time,
        )
        weather_results = route_weather["checkpoint_weather"]
        heatmap_weather = route_weather["heatmap_weather"]
        heatmap_checkpoints = heatmap_weather.get("checkpoints", [])

        checkpoint_ids = {checkpoint["checkpoint_id"] for checkpoint in checkpoints}

        heatmap_checkpoint_ids = {
            checkpoint["checkpoint_id"] for checkpoint in heatmap_checkpoints
        }

        if checkpoint_ids != heatmap_checkpoint_ids:
            raise OpenMeteoError("Heatmap checkpoints do not match route checkpoints.")

        if len(weather_results) != len(checkpoints):
            raise OpenMeteoError(
                "Weather results do not match the requested checkpoints."
            )

        analyzed_checkpoints = []

        for checkpoint, weather_result in zip(checkpoints, weather_results):
            weather = weather_result.get("weather")

            risk = (
                self.risk_service.calculate_checkpoint_risk(
                    weather,
                    load_weight_lb,
                )
                if weather is not None
                else {
                    "overall_risk": "unavailable",
                    "weather_risks": {
                        "wind": "unavailable",
                        "rain": "unavailable",
                        "snow": "unavailable",
                    },
                    "no_travel": False,
                    "reason": "Weather forecast is unavailable.",
                }
            )

            analyzed_checkpoints.append(
                {
                    **checkpoint,
                    "weather": weather,
                    "forecast_available": weather_result["forecast_available"],
                    "risk": risk,
                }
            )

        return {
            "route_id": route_id,
            "distance_miles": round(route_distance_miles, 2),
            "duration_seconds": route["duration_seconds"],
            "duration_hours": round(route["duration_seconds"] / 3600, 2),
            "geometry": route["geometry"],
            "checkpoints": analyzed_checkpoints,
            "heatmap_weather": heatmap_weather,
        }
