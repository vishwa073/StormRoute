import math


class RouteOptimizationService:
    """Ranks routes using safety-first, distance-weighted risk metrics."""

    RISK_SCORES = {
        "low": 1,
        "moderate": 2,
        "high": 3,
        "severe": 4,
        "no_travel": 5,
    }

    def calculate_route_metrics(self, route):
        checkpoints = route.get("checkpoints", [])
        duration = route.get("duration_seconds")

        if (
            isinstance(duration, bool)
            or not isinstance(duration, (int, float))
            or not math.isfinite(duration)
            or duration <= 0
        ):
            raise ValueError("Route duration must be a positive finite number.")

        if not isinstance(checkpoints, list) or len(checkpoints) < 2:
            raise ValueError("A route must have at least two checkpoints.")

        metrics = {
            "low_risk_miles": 0.0,
            "moderate_risk_miles": 0.0,
            "high_risk_miles": 0.0,
            "severe_risk_miles": 0.0,
            "no_travel_miles": 0.0,
            "unavailable_miles": 0.0,
        }

        weighted_risk = 0.0
        # total_distance = 0.0

        for index in range(len(checkpoints) - 1):
            checkpoint = checkpoints[index]
            next_checkpoint = checkpoints[index + 1]

            start = checkpoint.get("distance_from_origin_miles")
            end = next_checkpoint.get("distance_from_origin_miles")

            if (
                isinstance(start, bool)
                or isinstance(end, bool)
                or not isinstance(start, (int, float))
                or not isinstance(end, (int, float))
                or not math.isfinite(start)
                or not math.isfinite(end)
                or end <= start
            ):
                raise ValueError("Invalid checkpoint distances.")

            segment_miles = end - start
            risk = checkpoint.get("risk", {}).get("overall_risk")

            if risk == "unavailable":
                metrics["unavailable_miles"] += segment_miles
                continue

            if risk not in self.RISK_SCORES:
                raise ValueError(f"Unsupported risk level: {risk}")

            metric_key = (
                "no_travel_miles" if risk == "no_travel" else f"{risk}_risk_miles"
            )

            metrics[metric_key] += segment_miles

            weighted_risk += self.RISK_SCORES[risk] * segment_miles
            # total_distance += segment_miles

        # total_distance = (
        #     sum(metrics.values())
        # )

        final_checkpoint_risk = checkpoints[-1].get("risk", {}).get("overall_risk")

        forecast_complete = (
            math.isclose(
                metrics["unavailable_miles"],
                0.0,
                abs_tol=1e-6,
            )
            and final_checkpoint_risk in self.RISK_SCORES
        )

        available_miles = sum(metrics.values()) - metrics["unavailable_miles"]

        average_risk = weighted_risk / available_miles if available_miles > 0 else None

        no_travel_miles = metrics["no_travel_miles"]

        return {
            **{key: round(value, 2) for key, value in metrics.items()},
            "average_risk_score": (
                round(average_risk, 2) if average_risk is not None else None
            ),
            "forecast_complete": forecast_complete,
            "safe_to_recommend": (
                forecast_complete
                and no_travel_miles == 0
                and final_checkpoint_risk != "no_travel"
            ),
        }

    def optimize_routes(self, routes):
        if not isinstance(routes, list) or not routes:
            raise ValueError("At least one route is required.")

        analyzed_routes = []

        for route in routes:
            metrics = self.calculate_route_metrics(route)

            analyzed_routes.append(
                {
                    **route,
                    "risk_summary": metrics,
                }
            )

        safe_routes = [
            route
            for route in analyzed_routes
            if route["risk_summary"]["safe_to_recommend"]
        ]

        safe_routes.sort(
            key=lambda route: (
                route["risk_summary"]["severe_risk_miles"],
                route["risk_summary"]["high_risk_miles"],
                route["risk_summary"]["average_risk_score"],
                route["duration_seconds"],
            )
        )

        if safe_routes:
            recommended_route_id = safe_routes[0]["route_id"]
            status = "safe_route_available"

            recommendation_reason = (
                "Selected the highest-ranked route using the safety-first "
                "criteria: severe-risk miles, high-risk miles, average risk "
                "and travel time. Routes with No Travel segments or incomplete "
                "forecasts are excluded."
            )

        elif all(
            route["risk_summary"]["forecast_complete"] for route in analyzed_routes
        ):
            recommended_route_id = None
            status = "no_safe_route_available"

            recommendation_reason = (
                "No safe route is available. Every route has complete "
                "forecast data, but each contains one or more No Travel conditions."
            )

        else:
            recommended_route_id = None
            status = "insufficient_forecast_data"

            recommendation_reason = (
                "No route can currently be recommended because sufficient "
                "forecast data is unavailable for the remaining routes."
            )

        return {
            "recommendation_status": status,
            "recommended_route_id": recommended_route_id,
            "recommendation_reason": recommendation_reason,
            "routes": analyzed_routes,
        }
