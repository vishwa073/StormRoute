from django.test import SimpleTestCase
from django.test import override_settings

from integrations.routing.tomtom_client import (
    TomTomRoutingClient,
    TomTomRoutingError,
)
from unittest.mock import patch, Mock
from datetime import timedelta
from django.utils import timezone
import requests
@override_settings(TOMTOM_API_KEY="test-api-key")
class TomTomRoutingClientTests(SimpleTestCase):

    def test_client_initializes_successfully(self):
        client = TomTomRoutingClient()

        self.assertIsNotNone(client.session)
        self.assertEqual(client.api_key, "test-api-key")
        

    @override_settings(TOMTOM_API_KEY="")
    def test_client_fails_without_api_key(self):
        with self.assertRaises(TomTomRoutingError):
            TomTomRoutingClient()
            
    
    
    
    def test_valid_coordinates(self):
        coordinates = {
            "latitude": 12.9716,
            "longitude": 77.5946,
        }

        result = TomTomRoutingClient._validate_coordinates(
            coordinates,
            "Origin",
        )

        self.assertEqual(result["latitude"], 12.9716)
        self.assertEqual(result["longitude"], 77.5946)
        
    def get_mock_tomtom_response(self):
        mock_response = Mock()

        mock_response.status_code = 200

        mock_response.json.return_value = {
            "routes": [
                {
                    "summary": {
                        "lengthInMeters": 150000,
                        "travelTimeInSeconds": 7200,
                    },
                    "legs": [
                        {
                            "points": [
                                {
                                    "latitude": 12.9716,
                                    "longitude": 77.5946,
                                },
                                {
                                    "latitude": 13.0827,
                                    "longitude": 80.2707,
                                },
                            ]
                        }
                    ],
                }
            ]
        }

        mock_response.raise_for_status.return_value = None

        return mock_response

    @patch("integrations.routing.tomtom_client.requests.Session.get")
    def test_calculate_routes_successfully(self, mock_get):
        mock_get.return_value = self.get_mock_tomtom_response()

        client = TomTomRoutingClient()

        origin = {
            "latitude": 12.9716,
            "longitude": 77.5946,
        }

        destination = {
            "latitude": 13.0827,
            "longitude": 80.2707,
        }

        departure_time = timezone.now() + timedelta(hours=2)

        routes = client.calculate_routes(
            origin,
            destination,
            departure_time,
        )

        self.assertEqual(len(routes), 1)
        self.assertEqual(routes[0]["route_id"], "tomtom-1")
        self.assertEqual(routes[0]["distance_meters"], 150000)
        self.assertEqual(routes[0]["duration_seconds"], 7200)
        self.assertEqual(len(routes[0]["geometry"]), 2)

        mock_get.assert_called_once()
        request_kwargs = mock_get.call_args.kwargs

        self.assertEqual(
            request_kwargs["params"]["travelMode"],
            "truck",
        )

        self.assertEqual(
            request_kwargs["params"]["routeType"],
            "fastest",
        )

        self.assertEqual(
            request_kwargs["params"]["maxAlternatives"],
            2,
        )

        self.assertEqual(
            request_kwargs["params"]["routeRepresentation"],
            "polyline",
        )

        self.assertEqual(
            request_kwargs["params"]["sectionType"],
            "travelMode",
        )

        self.assertEqual(
            request_kwargs["params"]["key"],
            "test-api-key",
        )

        self.assertEqual(
            request_kwargs["params"]["departAt"],
            departure_time.isoformat(),
        )
    @patch("integrations.routing.tomtom_client.requests.Session.get")
    def test_routing_authentication_failure(self, mock_get):
            mock_response = Mock()
            mock_response.status_code = 401

            mock_get.return_value = mock_response

            client = TomTomRoutingClient()

            departure_time = timezone.now() + timedelta(hours=2)

            with self.assertRaisesMessage(
                TomTomRoutingError,
                "TomTom authentication failed. Check the API key."
            ):
                client.calculate_routes(
                    {"latitude": 12.9716, "longitude": 77.5946},
                    {"latitude": 13.0827, "longitude": 80.2707},
                    departure_time,
                )
    @patch("integrations.routing.tomtom_client.requests.Session.get")
    def test_routing_access_forbidden(self, mock_get):
        mock_response = Mock()
        mock_response.status_code = 403

        mock_get.return_value = mock_response

        client = TomTomRoutingClient()

        departure_time = timezone.now() + timedelta(hours=2)

        with self.assertRaisesMessage(
            TomTomRoutingError,
            "TomTom access forbidden. Check API permissions."
        ):
            client.calculate_routes(
                {"latitude": 12.9716, "longitude": 77.5946},
                {"latitude": 13.0827, "longitude": 80.2707},
                departure_time,
            )
    
    @patch("integrations.routing.tomtom_client.requests.Session.get")
    def test_routing_http_errors(self, mock_get):
        client = TomTomRoutingClient()

        origin = {"latitude": 12.9716, "longitude": 77.5946}
        destination = {"latitude": 13.0827, "longitude": 80.2707}
        departure_time = timezone.now() + timedelta(hours=2)

        error_cases = [
            (403, "TomTom access forbidden. Check API permissions."),
            (429, "TomTom API rate limit exceeded. Try again later."),
            (500, "TomTom request failed. HTTP status: 500"),
        ]

        for status_code, expected_message in error_cases:
            with self.subTest(status_code=status_code):
                mock_response = Mock()
                mock_response.status_code = status_code

                if status_code == 500:
                    mock_response.raise_for_status.side_effect = (
                        requests.HTTPError(
                            "Server error",
                            response=mock_response,
                        )
                    )

                mock_get.return_value = mock_response

                with self.assertRaisesMessage(
                    TomTomRoutingError,
                    expected_message,
                ):
                    client.calculate_routes(
                        origin,
                        destination,
                        departure_time,
                    )

    @patch("integrations.routing.tomtom_client.requests.Session.get")
    def test_routing_network_failures(self, mock_get):
        client = TomTomRoutingClient()

        origin = {"latitude": 12.9716, "longitude": 77.5946}
        destination = {"latitude": 13.0827, "longitude": 80.2707}
        departure_time = timezone.now() + timedelta(hours=2)

        error_cases = [
            (
                requests.Timeout,
                "TomTom routing request timed out.",
            ),
            (
                requests.ConnectionError,
                "TomTom request failed. HTTP status: None",
            ),
        ]

        for error_type, expected_message in error_cases:
            with self.subTest(error_type=error_type.__name__):
                mock_get.side_effect = error_type("Network failure")

                with self.assertRaisesMessage(
                    TomTomRoutingError,
                    expected_message,
                ):
                    client.calculate_routes(
                        origin,
                        destination,
                        departure_time,
                    )

    @patch("integrations.routing.tomtom_client.requests.Session.get")
    def test_invalid_tomtom_responses(self, mock_get):
        client = TomTomRoutingClient()

        origin = {"latitude": 12.9716, "longitude": 77.5946}
        destination = {"latitude": 13.0827, "longitude": 80.2707}
        departure_time = timezone.now() + timedelta(hours=2)

        error_cases = [
            (
                "invalid_json",
                Mock(
                    status_code=200,
                    json=Mock(side_effect=ValueError("Invalid JSON")),
                ),
                "TomTom returned an invalid JSON response.",
            ),
            (
                "missing_routes",
                Mock(
                    status_code=200,
                    json=Mock(return_value={}),
                ),
                "TomTom did not return any routes.",
            ),
            (
                "invalid_geometry",
                Mock(
                    status_code=200,
                    json=Mock(return_value={
                        "routes": [{
                            "summary": {
                                "lengthInMeters": 150000,
                                "travelTimeInSeconds": 7200,
                            },
                            "legs": [],
                        }]
                    }),
                ),
                "Route 1 has invalid or missing legs.",
            ),
        ]

        for case_name, mock_response, expected_message in error_cases:
            with self.subTest(case=case_name):
                mock_get.return_value = mock_response

                with self.assertRaisesMessage(
                    TomTomRoutingError,
                    expected_message,
                ):
                    client.calculate_routes(
                        origin,
                        destination,
                        departure_time,
                    )
