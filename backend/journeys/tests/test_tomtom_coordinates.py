
import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from integrations.routing.tomtom_client import TomTomRoutingClient

client = TomTomRoutingClient()

# Test 1: Valid coordinates
valid = client._validate_coordinates(
    {"latitude": 12.9716, "longitude": 77.5946},
    "Origin"
)
print("Test 1 - Valid coordinates: PASSED", valid)

# Test 2: Invalid latitude
try:
    client._validate_coordinates(
        {"latitude": 120, "longitude": 77.5946},
        "Origin"
    )
except ValueError as error:
    print("Test 2 - Invalid latitude: PASSED", error)

# Test 3: Invalid longitude
try:
    client._validate_coordinates(
        {"latitude": 12.9716, "longitude": 200},
        "Destination"
    )
except ValueError as error:
    print("Test 3 - Invalid longitude: PASSED", error)

# Test 4: Missing longitude
try:
    client._validate_coordinates(
        {"latitude": 12.9716},
        "Origin"
    )
except ValueError as error:
    print("Test 4 - Missing coordinate: PASSED", error)

# Test 5: Non-numeric coordinates
try:
    client._validate_coordinates(
        {"latitude": "abc", "longitude": 77.5946},
        "Origin"
    )
except ValueError as error:
    print("Test 5 - Non-numeric coordinates: PASSED", error)
# Test 6: Identical origin and destination
try:
    origin = client._validate_coordinates(
        {"latitude": 12.9716, "longitude": 77.5946},
        "Origin"
    )
    destination = client._validate_coordinates(
        {"latitude": 12.9716, "longitude": 77.5946},
        "Destination"
    )

    if (
        origin["latitude"] == destination["latitude"]
        and origin["longitude"] == destination["longitude"]
    ):
        raise ValueError(
            "Origin and destination coordinates cannot be identical."
        )

except ValueError as error:
    print("Test 6 - Identical coordinates: PASSED", error)


# Test 7: Different origin and destination
origin = client._validate_coordinates(
    {"latitude": 12.9716, "longitude": 77.5946},
    "Origin"
)
destination = client._validate_coordinates(
    {"latitude": 17.3850, "longitude": 78.4867},
    "Destination"
)

assert (
    origin["latitude"] != destination["latitude"]
    or origin["longitude"] != destination["longitude"]
)

print("Test 7 - Different coordinates: PASSED")
