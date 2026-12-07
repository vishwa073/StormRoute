
from django.urls import path

from .views import (
    HealthCheckView,
    JourneyAnalyzeView,
    LiveLocationView,
)

urlpatterns = [
    path(
        "health/",
        HealthCheckView.as_view(),
        name="health-check",
    ),
    path(
        "journeys/analyze/",
        JourneyAnalyzeView.as_view(),
        name="journey-analyze",
    ),
    path(
        "locations/reverse-geocode/",
        LiveLocationView.as_view(),
        name="live-location",
    ),
]
