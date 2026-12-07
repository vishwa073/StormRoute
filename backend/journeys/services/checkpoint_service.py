
import math


class CheckpointService:
    """
    Generates geographic checkpoints along a route
    using the requested distance interval.
    """

    SUPPORTED_INTERVALS = (10, 25, 50)
    EARTH_RADIUS_MILES = 3958.7613

    @staticmethod
    def _calculate_distance(point_a, point_b):
        """Calculate distance between two coordinates using Haversine."""

        lat1 = math.radians(point_a["latitude"])
        lon1 = math.radians(point_a["longitude"])
        lat2 = math.radians(point_b["latitude"])
        lon2 = math.radians(point_b["longitude"])

        delta_lat = lat2 - lat1
        delta_lon = lon2 - lon1

        a = (
            math.sin(delta_lat / 2) ** 2
            + math.cos(lat1)
            * math.cos(lat2)
            * math.sin(delta_lon / 2) ** 2
        )

        a = min(1.0, max(0.0, a))
        central_angle = 2 * math.atan2(
            math.sqrt(a),
            math.sqrt(1 - a),
        )

        return CheckpointService.EARTH_RADIUS_MILES * central_angle

    @staticmethod
    def _interpolate_coordinate(point_a, point_b, fraction):
        """Interpolate a coordinate between two route points."""

        latitude = (
            point_a["latitude"]
            + fraction * (
                point_b["latitude"] - point_a["latitude"]
            )
        )

        longitude_delta = (
            (point_b["longitude"] - point_a["longitude"] + 180)
            % 360
        ) - 180

        longitude = (
            point_a["longitude"] + fraction * longitude_delta + 180
        ) % 360 - 180

        return {
            "latitude": latitude,
            "longitude": longitude,
        }

    def generate_checkpoints(
    self,
    route_geometry,
    interval_miles,
    total_distance_miles=None,
    ):
        """
        Generate checkpoints at the requested distance interval.

        Always includes the origin and destination.
        """

        if (
            isinstance(interval_miles, bool)
            or not isinstance(interval_miles, int)
            or interval_miles not in self.SUPPORTED_INTERVALS
        ):
            raise ValueError(
                f"Interval must be one of {self.SUPPORTED_INTERVALS} miles."
            )

        if not isinstance(route_geometry, list) or len(route_geometry) < 2:
            raise ValueError(
                "Route geometry must contain at least two coordinates."
            )

        geometry = []

        for point in route_geometry:
            if not isinstance(point, dict):
                raise ValueError("Each route coordinate must be a dictionary.")

            try:
                latitude = float(point["latitude"])
                longitude = float(point["longitude"])
            except (KeyError, TypeError, ValueError):
                raise ValueError("Route contains invalid coordinates.")

            if (
                not math.isfinite(latitude)
                or not math.isfinite(longitude)
                or not -90 <= latitude <= 90
                or not -180 <= longitude <= 180
            ):
                raise ValueError("Route contains out-of-range coordinates.")

            geometry.append({
                "latitude": latitude,
                "longitude": longitude,
            })

        # Calculate cumulative distance along the route.
        cumulative_distances = [0.0]

        for index in range(1, len(geometry)):
            segment_distance = self._calculate_distance(
                geometry[index - 1],
                geometry[index],
            )

            cumulative_distances.append(
                cumulative_distances[-1] + segment_distance
            )

        total_distance = cumulative_distances[-1]

        if total_distance <= 0:
            raise ValueError("Route must have a positive distance.")
        
        if total_distance_miles is not None:
            if (
                isinstance(total_distance_miles, bool)
                or not isinstance(total_distance_miles, (int, float))
                or not math.isfinite(total_distance_miles)
                or total_distance_miles <= 0
            ):
                raise ValueError(
                    "Total route distance must be a positive finite number."
                )

        # Generate interval targets and always include destination.
        target_distances = [0.0]
        current_distance = float(interval_miles)

        while current_distance < total_distance:
            target_distances.append(current_distance)
            current_distance += interval_miles

        if not math.isclose(
            target_distances[-1],
            total_distance,
            rel_tol=1e-9,
            abs_tol=1e-7,
        ):
            target_distances.append(total_distance)
        else:
            target_distances[-1] = total_distance

        checkpoints = []
        segment_index = 0

        for checkpoint_index, target_distance in enumerate(
            target_distances,
            start=1,
        ):
            # Origin and destination use exact route coordinates.
            if checkpoint_index == 1:
                coordinate = geometry[0]

            elif math.isclose(
                target_distance,
                total_distance,
                abs_tol=1e-7,
            ):
                coordinate = geometry[-1]

            else:
                while (
                    segment_index < len(cumulative_distances) - 2
                    and cumulative_distances[segment_index + 1]
                    < target_distance
                ):
                    segment_index += 1

                segment_start = cumulative_distances[segment_index]
                segment_end = cumulative_distances[segment_index + 1]

                if segment_end <= segment_start:
                    coordinate = geometry[segment_index + 1]
                else:
                    fraction = (
                        (target_distance - segment_start)
                        / (segment_end - segment_start)
                    )

                    coordinate = self._interpolate_coordinate(
                        geometry[segment_index],
                        geometry[segment_index + 1],
                        fraction,
                    )

            checkpoints.append({
                "checkpoint_id": f"CP-{checkpoint_index:02d}",
                "latitude": coordinate["latitude"],
                "longitude": coordinate["longitude"],
                "distance_from_origin_miles": round(
                    target_distance, 3
                ),
            })
                # Align checkpoint distances with the routing provider's distance.
        if total_distance_miles is not None:
            scale_factor = total_distance_miles / total_distance

            for checkpoint in checkpoints:
                checkpoint["distance_from_origin_miles"] = round(
                    checkpoint["distance_from_origin_miles"] * scale_factor,
                    3,
                )

            # Ensure the destination matches the official route distance.
            checkpoints[-1]["distance_from_origin_miles"] = round(
                total_distance_miles, 3
            )

        return checkpoints
