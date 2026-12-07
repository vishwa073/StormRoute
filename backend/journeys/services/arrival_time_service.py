
import math
from datetime import datetime, timedelta


class ArrivalTimeService:
    """Estimates arrival times at route checkpoints."""

    @staticmethod
    def calculate_arrival_times(
        checkpoints,
        departure_time,
        route_duration_seconds,
    ):
        if not isinstance(checkpoints, list) or not checkpoints:
            raise ValueError("Checkpoints must be a non-empty list.")

        if (
            not isinstance(departure_time, datetime)
            or departure_time.tzinfo is None
            or departure_time.utcoffset() is None
        ):
            raise ValueError("Departure time must be timezone-aware.")

        if (
            isinstance(route_duration_seconds, bool)
            or not isinstance(route_duration_seconds, (int, float))
            or not math.isfinite(route_duration_seconds)
            or route_duration_seconds <= 0
        ):
            raise ValueError("Route duration must be positive and finite.")

        total_distance = checkpoints[-1].get(
            "distance_from_origin_miles"
        )

        if (
            isinstance(total_distance, bool)
            or not isinstance(total_distance, (int, float))
            or not math.isfinite(total_distance)
            or total_distance <= 0
        ):
            raise ValueError("Total route distance must be positive.")

        results = []
        previous_distance = -1

        for checkpoint in checkpoints:
            distance = checkpoint.get("distance_from_origin_miles")

            if (
                isinstance(distance, bool)
                or not isinstance(distance, (int, float))
                or not math.isfinite(distance)
                or distance < 0
                or distance > total_distance
                or distance < previous_distance
            ):
                raise ValueError("Invalid checkpoint distance.")

            elapsed_seconds = (
                distance / total_distance
            ) * route_duration_seconds

            enriched_checkpoint = checkpoint.copy()
            enriched_checkpoint["arrival_time"] = (
                departure_time + timedelta(seconds=elapsed_seconds)
            )

            results.append(enriched_checkpoint)
            previous_distance = distance

        return results
