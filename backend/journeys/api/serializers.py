
from decimal import Decimal

from rest_framework import serializers
from django.utils import timezone


class JourneyRequestSerializer(serializers.Serializer):

    origin = serializers.CharField(
        max_length=255,
        trim_whitespace=True
    )

    destination = serializers.CharField(
        max_length=255,
        trim_whitespace=True
    )

    departure_time = serializers.DateTimeField(
        input_formats=["iso-8601"]
    )

    load_weight_lb = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01")
    )

    checkpoint_interval_miles = serializers.ChoiceField(
        choices=[10, 25, 50],
        default=25
    )

    def validate_origin(self, value):
        if not value:
            raise serializers.ValidationError(
                "Origin cannot be empty."
            )
        return value

    def validate_destination(self, value):
        if not value:
            raise serializers.ValidationError(
                "Destination cannot be empty."
            )
        return value

    def validate_departure_time(self, value):
        if timezone.is_naive(value):
            raise serializers.ValidationError(
                "Departure time must include a timezone."
            )

        if value <= timezone.now():
            raise serializers.ValidationError(
                "Departure time must be in the future."
            )

        return value

    def validate(self, attrs):
        if (
            attrs["origin"].casefold()
            == attrs["destination"].casefold()
        ):
            raise serializers.ValidationError({
                "destination": "Origin and destination cannot be the same."
            })

        return attrs

class ReverseGeocodeRequestSerializer(serializers.Serializer):

    latitude = serializers.FloatField(
        min_value=-90,
        max_value=90
    )

    longitude = serializers.FloatField(
        min_value=-180,
        max_value=180
    )

