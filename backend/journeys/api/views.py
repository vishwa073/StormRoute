
import logging

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from drf_spectacular.utils import extend_schema, OpenApiResponse
from .serializers import JourneyRequestSerializer

from journeys.services.journey_service import JourneyAnalysisService

from integrations.routing.geocoding_client import TomTomGeocodingError
from integrations.routing.tomtom_client import TomTomRoutingError
from integrations.weather.client import OpenMeteoError
from .serializers import ReverseGeocodeRequestSerializer
from journeys.services.live_location_service import LiveLocationService

logger = logging.getLogger(__name__)


class HealthCheckView(APIView):
    permission_classes = [AllowAny]
    @extend_schema(
    summary="API Health Check",
    description="Checks whether the StormRoute API is operational.",
    responses={
        200: OpenApiResponse(
            description="API is healthy."
        ),
    },
)

    def get(self, request):
        return Response(
            {
                "success": True,
                "service": "StormRoute API",
                "status": "healthy",
            },
            status=status.HTTP_200_OK,
        )


class JourneyAnalyzeView(APIView):
    permission_classes = [AllowAny]
    @extend_schema(
    summary="Analyze Truck Journey",
    description=(
        "Generates alternative truck routes, evaluates checkpoint "
        "weather risks, and recommends the safest available route."
    ),
    request=JourneyRequestSerializer,
    responses={
        200: OpenApiResponse(
            description="Journey analysis completed successfully."
        ),
        400: OpenApiResponse(
        description="Invalid journey details. Returns VALIDATION_ERROR with field-level details."
        ),
        502: OpenApiResponse(
            description="An external service failed."
        ),
        500: OpenApiResponse(
            description="An unexpected server error occurred."
        ),
    },
)
    

    def post(self, request):
        serializer = JourneyRequestSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "VALIDATION_ERROR",
                        "message": "Invalid journey details.",
                        "details": serializer.errors,
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            journey_service = JourneyAnalysisService()

            result = journey_service.analyze(
                serializer.validated_data
            )

            return Response(
                {
                    "success": True,
                    "message": "Journey analysis completed successfully.",
                    "data": result,
                },
                status=status.HTTP_200_OK,
            )

        except (
            TomTomGeocodingError,
            TomTomRoutingError,
            OpenMeteoError,
        ):
            logger.exception("Journey analysis failed due to an external API error.")

            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "EXTERNAL_SERVICE_ERROR",
                        "message": (
                            "Journey analysis could not be completed "
                            "because an external service failed."
                        ),
                    },
                },
                status=status.HTTP_502_BAD_GATEWAY,
)

        except Exception:
            logger.exception("Unexpected error during journey analysis.")

            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "INTERNAL_SERVER_ERROR",
                        "message": (
                            "An unexpected error occurred during journey analysis."
                        ),
                    },
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class LiveLocationView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        summary="Resolve Live GPS Location",
        description=(
            "Converts the truck's current GPS coordinates "
            "into readable location information."
        ),
        request=ReverseGeocodeRequestSerializer,
        responses={
            200: OpenApiResponse(
                description="Location resolved successfully."
            ),
            400: OpenApiResponse(
                description="Invalid GPS coordinates."
            ),
            502: OpenApiResponse(
                description="Location service unavailable."
            ),
            500: OpenApiResponse(
                description="Unexpected server error."
            ),
        },
    )
    def post(self, request):
        serializer = ReverseGeocodeRequestSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "VALIDATION_ERROR",
                        "message": "Invalid GPS coordinates.",
                        "details": serializer.errors,
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            service = LiveLocationService()

            location = service.resolve(
                latitude=serializer.validated_data["latitude"],
                longitude=serializer.validated_data["longitude"],
            )

            return Response(
                {
                    "success": True,
                    "data": location,
                },
                status=status.HTTP_200_OK,
            )

        except TomTomGeocodingError:
            logger.exception("Live location lookup failed.")

            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "EXTERNAL_SERVICE_ERROR",
                        "message": "Unable to resolve the current location.",
                    },
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        except Exception:
            logger.exception("Unexpected live location error.")

            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "INTERNAL_SERVER_ERROR",
                        "message": "An unexpected error occurred.",
                    },
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
