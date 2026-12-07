
import unittest

from optimization.services import RouteOptimizationService


def make_route(route_id, risks, duration):
    checkpoints = []

    for index, risk in enumerate(risks):
        checkpoints.append({
            "distance_from_origin_miles": index * 50,
            "risk": {"overall_risk": risk},
        })

    checkpoints.append({
        "distance_from_origin_miles": len(risks) * 50,
        "risk": {"overall_risk": "low"},
    })

    return {
        "route_id": route_id,
        "duration_seconds": duration,
        "checkpoints": checkpoints,
    }


class RouteOptimizationTests(unittest.TestCase):

    def setUp(self):
        self.optimizer = RouteOptimizationService()

    def test_best_safe_route_selection(self):
        result = self.optimizer.optimize_routes([
            make_route("route-A", ["low", "high"], 3600),
            make_route("route-B", ["low", "moderate"], 5000),
        ])

        self.assertEqual(result["recommended_route_id"], "route-B")
        self.assertEqual(
            result["recommendation_status"],
            "safe_route_available",
        )

    def test_no_safe_route_available(self):
        result = self.optimizer.optimize_routes([
            make_route("route-C", ["no_travel", "low"], 3600),
            make_route("route-D", ["no_travel", "moderate"], 5000),
        ])

        self.assertEqual(
            result["recommendation_status"],
            "no_safe_route_available",
        )
        self.assertIsNone(result["recommended_route_id"])

    def test_insufficient_forecast_data(self):
        result = self.optimizer.optimize_routes([
            make_route("route-E", ["unavailable", "low"], 3600),
            make_route("route-F", ["no_travel", "low"], 5000),
        ])

        self.assertEqual(
            result["recommendation_status"],
            "insufficient_forecast_data",
        )
        self.assertIsNone(result["recommended_route_id"])

    def test_invalid_route_duration(self):
        route = make_route("route-G", ["low", "low"], 3600)
        route["duration_seconds"] = 0

        with self.assertRaises(ValueError):
            self.optimizer.calculate_route_metrics(route)

    def test_incomplete_forecast_route_is_excluded(self):
        result = self.optimizer.optimize_routes([
            make_route("route-H", ["unavailable", "low"], 3600),
            make_route("route-I", ["low", "moderate"], 5000),
        ])

        self.assertEqual(
            result["recommended_route_id"],
            "route-I",
        )

    def test_no_travel_route_is_excluded_when_safe_route_exists(self):
        result = self.optimizer.optimize_routes([
            make_route("route-J", ["no_travel", "low"], 3000),
            make_route("route-K", ["low", "moderate"], 5000),
        ])

        self.assertEqual(
            result["recommended_route_id"],
            "route-K",
        )

    def test_fewer_high_risk_miles_wins_when_severe_miles_tie(self):
        result = self.optimizer.optimize_routes([
            make_route("route-L", ["severe", "high"], 3600),
            make_route("route-M", ["severe", "moderate"], 5000),
        ])

        self.assertEqual(
            result["recommended_route_id"],
            "route-M",
        )
if __name__ == "__main__":
    unittest.main()
