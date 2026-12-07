# StormRoute — Backend API

StormRoute is a Django REST API designed to support weather-aware truck route planning through checkpoint-based weather forecasts, load-dependent safety rules, and deterministic route recommendations.

The backend integrates TomTom routing and geocoding services with Open-Meteo weather forecasts to evaluate alternative routes and identify suitable travel options based on weather-related risks and estimated travel duration.

The API powers the StormRoute React frontend, including journey planning, interactive route maps, checkpoint visualization, journey tracking, weather heatmaps, and route analysis.

## Features

- Address geocoding using TomTom Geocoding API.
- Truck-mode routing using TomTom Routing API.
- Generation of up to three alternative route options, subject to provider availability.
- Configurable checkpoint intervals of 10, 25, and 50 miles.
- Origin and destination checkpoint inclusion.
- Estimated arrival-time calculation for each checkpoint.
- Hourly weather forecast retrieval using Open-Meteo.
- Wind, rainfall, and snowfall risk assessment.
- Truck load-dependent wind safety restrictions.
- Distance-weighted route risk calculations.
- Safety-first route recommendation.
- Destination checkpoint safety validation.
- Departure-aligned 48-hour weather forecast visualization data.
- Explicit handling of unavailable weather information.
- Versioned REST API endpoints.
- OpenAPI schema and interactive API documentation.
- Environment-based configuration and secret management.
- Automated backend testing.

## Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Python |
| Backend Framework | Django |
| REST API | Django REST Framework |
| API Documentation | drf-spectacular |
| Routing | TomTom Routing API |
| Geocoding | TomTom Geocoding API |
| Weather Forecasts | Open-Meteo Forecast API |
| HTTP Client | Requests |
| Environment Configuration | python-dotenv |
| Database | SQLite |
| Production Server | Gunicorn |
| Frontend Integration | React |

## Backend Architecture

The backend follows a modular service-based architecture that separates API handling, business logic, external integrations, risk assessment, and route optimization.

```text
backend/
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
│
├── journeys/
│   ├── api/
│   │   ├── views.py
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── services/
│   │   ├── journey_service.py
│   │   ├── checkpoint_service.py
│   │   └── arrival_time_service.py
│   ├── tests/
│   └── models.py
│
├── integrations/
│   ├── routing/
│   │   ├── geocoding_client.py
│   │   └── tomtom_client.py
│   └── weather/
│       ├── client.py
│       └── services.py
│
├── risk_engine/
│   ├── thresholds.py
│   ├── calculator.py
│   └── services.py
│
├── optimization/
│   ├── services.py
│   └── tests/
│
├── manage.py
├── requirements.txt
├── schema.yml
├── .env.example
├── .gitignore
└── README.md
```

The directory structure above highlights the principal backend modules.

### Module Responsibilities

| Module | Responsibility |
|---|---|
| `config/` | Django settings, URL configuration, and application entry points |
| `journeys/api/` | Request validation, API views, and endpoint configuration |
| `journeys/services/` | Journey orchestration, checkpoint generation, and ETA calculation |
| `integrations/routing/` | External routing and geocoding communication |
| `integrations/weather/` | Weather retrieval, normalization, and forecast matching |
| `risk_engine/` | Weather thresholds and load-aware risk calculations |
| `optimization/` | Route risk aggregation and recommendation |
| `tests/` | Automated validation of backend behavior |

External API communication is separated from API views to improve maintainability, testability, and separation of concerns.

## System Processing Flow

```text
React Frontend
       |
       | HTTP Request
       v
Django REST API
       |
       v
Request Validation
       |
       v
Journey Analysis Service
       |
       +--> Geocoding
       |
       +--> Alternative Route Generation
       |
       +--> Checkpoint Generation
       |
       +--> Arrival Time Estimation
       |
       +--> Weather Forecast Retrieval
       |
       +--> Checkpoint Risk Assessment
       |
       +--> Route Risk Aggregation
       |
       +--> Route Recommendation
       |
       v
Structured JSON Response
       |
       v
React Route Planning and Visualization
```

## External API Integrations

### TomTom Geocoding API

TomTom Geocoding API converts user-provided origin and destination addresses into geographical coordinates.

These coordinates are used by the routing service to calculate possible truck routes.

### TomTom Routing API

The routing integration requests truck-mode routes and alternative route geometries.

The routing request uses `maxAlternatives=2`, allowing the provider to return a primary route and up to two alternative routes.

Each route provides information used for further processing, including:

- Route geometry.
- Total route distance.
- Estimated travel duration.
- Geographical coordinates.

The number of returned routes depends on provider availability and geographical coverage.

Truck-mode routing does not guarantee complete coverage of every local truck restriction. Actual road restrictions must be independently verified before real-world use.

### Open-Meteo Forecast API

Open-Meteo provides hourly weather forecasts for checkpoint coordinates.

The backend retrieves the following weather parameters:

- `wind_speed_10m`
- `rain`
- `showers`
- `snowfall`

Wind speed is represented in miles per hour.

Rain and showers are combined to calculate the rainfall input used by the risk engine. Snowfall is evaluated separately.

Weather measurements are normalized into the units required by the assessment rules.

The generic total-precipitation field is not treated as rainfall.

The standard forecast endpoint used by this project does not require an API key.

## Prerequisites

Before running the backend, ensure that the following requirements are available:

- Python 3.12 or a compatible supported version.
- pip package manager.
- Git.
- TomTom developer API key.
- Internet connectivity.

The TomTom API key must support the routing and geocoding services used by the application.

## Local Development Setup

Run the following commands from the backend directory.

### 1. Create a Virtual Environment

```bash
python -m venv venv
```

### 2. Activate the Virtual Environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Linux or macOS:

```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the backend directory using `.env.example` as a reference.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux or macOS:

```bash
cp .env.example .env
```

Update the environment variables with the appropriate local configuration.

### 5. Apply Database Migrations

```bash
python manage.py migrate
```

The backend uses Django's default SQLite database configuration.

The current journey analysis workflow does not require custom persistent journey database tables.

### 6. Run Django System Checks

```bash
python manage.py check
```

### 7. Start the Development Server

```bash
python manage.py runserver
```

The development server is available at:

```text
http://127.0.0.1:8000/
```

## Environment Configuration

The backend uses environment variables to manage sensitive credentials and deployment-specific settings.

Example `.env` configuration:

```dotenv
TOMTOM_API_KEY=your_tomtom_api_key
DJANGO_SECRET_KEY=your_django_secret_key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### Environment Variables

| Variable | Description |
|---|---|
| `TOMTOM_API_KEY` | Authenticates TomTom routing and geocoding requests |
| `DJANGO_SECRET_KEY` | Django application secret key |
| `DJANGO_DEBUG` | Enables or disables Django debug mode |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated list of permitted backend hostnames |
| `CORS_ALLOWED_ORIGINS` | Comma-separated list of permitted frontend origins |

A new Django secret key can be generated using:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Never commit actual API keys or secret keys to version control.

The `.env.example` file contains configuration placeholders and can be included in the repository.

## API Reference

Application endpoints are versioned under `/api/v1/`.

### Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health/` | Backend health check |
| POST | `/api/v1/journeys/analyze/` | Generate and analyze truck route alternatives |
| — | `/api/v1/locations/reverse-geocode/` | Reverse-geocoding service |

Refer to the generated OpenAPI documentation for complete endpoint definitions and request parameters.

### Health Check

**GET** `/api/v1/health/`

Example PowerShell request:

```powershell
Invoke-RestMethod `
    -Uri "http://127.0.0.1:8000/api/v1/health/" `
    -Method Get
```

Example response:

```json
{
  "success": true,
  "service": "StormRoute API",
  "status": "healthy"
}
```

### Journey Analysis

**POST** `/api/v1/journeys/analyze/`

Content type:

```text
application/json
```

#### Request Parameters

| Field | Type | Required | Description |
|---|---|---|---|
| `origin` | String | Yes | Starting location |
| `destination` | String | Yes | Destination location |
| `departure_time` | ISO 8601 datetime | Yes | Future departure time with timezone |
| `load_weight_lb` | Decimal | Yes | Truck load weight in pounds |
| `checkpoint_interval_miles` | Integer | No | Checkpoint spacing of 10, 25, or 50 miles |

The default checkpoint interval is 25 miles.

The load weight must be greater than zero.

The departure time must include timezone information and satisfy the request validation requirements.

#### Example Request

```json
{
  "origin": "Bengaluru, Karnataka",
  "destination": "Mysuru, Karnataka",
  "departure_time": "2026-12-08T08:00:00+05:30",
  "load_weight_lb": 42000,
  "checkpoint_interval_miles": 25
}
```

Replace the example departure time with a valid future datetime within the supported forecast period before submitting the request.

#### PowerShell API Testing

The following example generates a future departure time dynamically:

```powershell
$body = @{
    origin = "Bengaluru, Karnataka"
    destination = "Mysuru, Karnataka"
    departure_time = (Get-Date).AddHours(1).ToString("o")
    load_weight_lb = 42000
    checkpoint_interval_miles = 25
} | ConvertTo-Json

$result = Invoke-RestMethod `
    -Uri "http://127.0.0.1:8000/api/v1/journeys/analyze/" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body

$result
```

#### Response Structure

A successful journey analysis returns a structured JSON response.

Illustrative top-level structure:

```json
{
  "success": true,
  "message": "Journey analysis completed successfully.",
  "data": {
    "origin": {},
    "destination": {},
    "departure_time": "...",
    "load_weight_lb": "...",
    "checkpoint_interval_miles": 25,
    "route_count": 3,
    "recommendation_status": "...",
    "recommended_route_id": "...",
    "recommendation_reason": "...",
    "routes": []
  }
}
```

Each route contains information used by the frontend, including:

- Route identifier.
- Route distance and estimated duration.
- Route geometry.
- Checkpoint coordinates and distances.
- Estimated checkpoint arrival times.
- Checkpoint weather information.
- Checkpoint risk classifications.
- Route risk summary.
- Hourly heatmap forecast information.

The example response is illustrative. Actual values and nested structures depend on the journey request and provider responses.

### Recommendation Status

The API communicates whether a route can be recommended based on forecast completeness and weather safety conditions.

Possible outcomes include:

- A route recommendation when an eligible route is available.
- `no_safe_route_available` when complete route forecasts contain disqualifying No Travel conditions and no eligible route remains.
- `insufficient_forecast_data` when incomplete weather information prevents a suitable recommendation.

The application does not assume that missing weather information represents safe travel conditions.

## Interactive API Documentation

The backend uses drf-spectacular to generate OpenAPI documentation.

| Documentation | Endpoint |
|---|---|
| OpenAPI Schema | `/api/schema/` |
| Swagger UI | `/api/docs/` |
| ReDoc | `/api/redoc/` |

Local Swagger UI:

```text
http://127.0.0.1:8000/api/docs/
```

Generate and validate the OpenAPI schema:

```bash
python manage.py spectacular --file schema.yml --validate
```

Swagger UI is the previously verified interactive documentation interface.

The ReDoc endpoint is configured, but its browser rendering has previously encountered a third-party JavaScript bundle issue.

## Checkpoint Generation

Checkpoints are generated along each route using the selected distance interval.

Supported intervals:

- 10 miles.
- 25 miles.
- 50 miles.

The origin and destination are included in the checkpoint sequence.

Checkpoint distances are aligned with the total route distance returned by the routing provider, subject to rounding.

This ensures that the final checkpoint represents the destination and total journey distance.

Checkpoint-based sampling reduces the number of weather requests while providing geographical coverage along the route.

## Estimated Arrival-Time Calculation

Each checkpoint's estimated arrival time is calculated using its relative position along the route and the route's estimated total travel duration.

```text
Checkpoint elapsed time =
    (Checkpoint distance / Total route distance)
    × Total route duration
```

```text
Checkpoint arrival time =
    Journey departure time + Checkpoint elapsed time
```

This approach provides proportional ETA estimates for intermediate checkpoints.

The current ETA model does not independently account for:

- Driver breaks.
- Fuel stops.
- Future traffic changes.
- Weather-related speed reductions.
- Unexpected road closures.

## Weather Forecast Processing

Weather forecasts are retrieved for checkpoint coordinates using the Open-Meteo integration.

The backend processes hourly weather observations and matches them to the estimated arrival time at each checkpoint.

The matching service selects the latest available hourly forecast at or before the checkpoint arrival time.

A forecast that is one hour old or older relative to the requested arrival time is treated as unavailable.

Missing required weather values are not replaced with zero or classified as safe.

### Heatmap Forecast Window

The backend prepares a separate hourly weather forecast payload for interactive frontend visualization.

The forecast window is aligned with the selected journey departure time.

```text
Forecast start = Journey departure time

Forecast end = Journey departure time + 48 hours
```

The heatmap payload contains checkpoint-level hourly weather forecasts within the supported forecast window, including neighboring hourly samples where needed for timestamp matching.

The frontend uses this information to provide an interactive 0–48-hour weather timeline.

The weather integration may retrieve a longer provider forecast horizon for checkpoint ETA matching, subject to forecast availability.

The heatmap represents sampled checkpoint weather conditions rather than a continuous meteorological raster.

## Weather Risk Assessment

The risk engine evaluates weather conditions using the thresholds specified by the assessment.

### Measurement Units

| Parameter | Unit |
|---|---|
| Wind Speed | Miles per hour (mph) |
| Rainfall | Inches per hour (in/hr) |
| Snowfall | Inches per hour (in/hr) |
| Truck Load | Pounds (lb) |
| Route Distance | Miles |

### Risk Categories

| Risk Level | Description |
|---|---|
| Low | Weather conditions fall within the lowest configured risk range |
| Moderate | Increased weather-related risk |
| High | Significant weather-related risk |
| Severe | Serious weather-related risk |
| No Travel | Conditions exceed configured travel safety limits |
| Unavailable | Required weather information is missing or cannot be matched |

### Wind Risk Thresholds

| Wind Speed | Risk Level |
|---|---|
| Below 25 mph | Low |
| 25 to below 35 mph | Moderate |
| 35 to below 45 mph | High |
| 45 to below 55 mph | Severe |
| 55 mph and above | No Travel |

### Rainfall Risk Thresholds

| Rainfall Rate | Risk Level |
|---|---|
| Below 0.10 in/hr | Low |
| 0.10 to below 0.25 in/hr | Moderate |
| 0.25 to below 0.50 in/hr | High |
| 0.50 to 1.00 in/hr | Severe |
| Above 1.00 in/hr | No Travel |

### Snowfall Risk Thresholds

| Snowfall Rate | Risk Level |
|---|---|
| Below 0.50 in/hr | Low |
| 0.50 to below 1.00 in/hr | Moderate |
| 1.00 to below 2.00 in/hr | High |
| 2.00 to 3.00 in/hr | Severe |
| Above 3.00 in/hr | No Travel |

## Load-Dependent Wind Safety Rules

Truck load weight is considered when evaluating wind-related transportation risks.

| Wind Speed | Truck Load | Result |
|---|---|---|
| 55 mph and above | Any load | No Travel |
| 45 to below 55 mph | Above 30,000 lb | No Travel |
| 35 to below 45 mph | Above 40,000 lb | Severe |

The overall checkpoint risk is determined using the highest applicable weather risk and load-dependent safety restrictions.

If required weather information is unavailable, the checkpoint is marked unavailable rather than being assigned a Low risk classification.

These thresholds are assessment-specific rules and should not be interpreted as universal transportation safety standards.

## Route Risk Aggregation

The optimization service calculates route-level risk summaries using the risk classifications assigned to checkpoints.

The risk at a checkpoint is associated with the following route segment until the next checkpoint.

The segment distance contributes to the corresponding risk category.

Route-level metrics include:

- Low-risk miles.
- Moderate-risk miles.
- High-risk miles.
- Severe-risk miles.
- No Travel miles.
- Unavailable forecast miles.
- Distance-weighted average risk score.
- Forecast completeness.
- Route recommendation eligibility.

Distance-weighted risk aggregation accounts for the length of each sampled route segment rather than treating every checkpoint as equally representative of route distance.

This provides a consistent approximation of weather exposure along the route.

## Route Recommendation Algorithm

StormRoute uses a deterministic safety-first route recommendation strategy.

### Step 1 — Forecast Completeness

Routes with incomplete required checkpoint forecast information are excluded from recommendations.

### Step 2 — No Travel Validation

Routes containing No Travel conditions are excluded from recommendations.

### Step 3 — Destination Checkpoint Validation

The final destination checkpoint is independently evaluated for forecast availability and No Travel conditions.

This ensures that an unsafe or unavailable destination checkpoint cannot be overlooked simply because it does not have a following route segment.

### Step 4 — Route Ranking

Eligible routes are ranked lexicographically using the following criteria:

1. Fewest Severe-risk miles.
2. Fewest High-risk miles.
3. Lowest distance-weighted average risk score.
4. Shortest estimated travel duration.

Each subsequent criterion is considered when the preceding criterion is equal.

### Step 5 — Recommendation

The highest-ranked eligible route is returned as the recommended route.

If no eligible route exists, the API returns an appropriate recommendation status and explanation instead of presenting an unsafe or incomplete route as suitable.

This approach prioritizes weather-related safety conditions over travel-time optimization.

## Frontend Integration

The backend provides the structured data required by the StormRoute React application.

The frontend uses the API response to support:

- Journey configuration.
- Alternative route comparison.
- Recommended route highlighting.
- Route selection.
- Interactive route maps.
- Checkpoint visualization.
- Journey tracking.
- Risk summary visualization.
- Interactive weather heatmaps.
- Hourly weather forecast exploration.
- Route Field Journal.

The frontend converts user-entered truck load values from tonnes into pounds before sending journey analysis requests.

The backend remains responsible for actual route risk assessment and route recommendations.

Frontend demo weather scenarios are simulated visualization features and do not modify backend recommendation results.

## Error Handling

The journey analysis API uses a consistent success and error response convention.

### Validation Error — HTTP 400

Returned when the submitted journey configuration fails request validation.

Illustrative response:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid journey details.",
    "details": {
      "origin": [
        "This field is required."
      ]
    }
  }
}
```

### External Service Error — HTTP 502

Returned when a required external API request fails and journey analysis cannot be completed.

Illustrative response:

```json
{
  "success": false,
  "error": {
    "code": "EXTERNAL_SERVICE_ERROR",
    "message": "Journey analysis could not be completed because an external service failed."
  }
}
```

### Internal Server Error — HTTP 500

Returned when an unexpected backend error prevents journey analysis.

Illustrative response:

```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An unexpected error occurred during journey analysis."
  }
}
```

Internal exception details and sensitive provider credentials should not be exposed in public API responses.

## Testing

The backend includes automated tests covering implemented checkpoint handling and route optimization behavior.

### Run Automated Tests

```bash
python manage.py test
```

### Run Django System Checks

```bash
python manage.py check
```

### Recorded Test Results

```text
Found 16 test(s).
System check identified no issues (0 silenced).
Ran 16 tests.
OK
```

| Test Metric | Result |
|---|---|
| Total Tests | 16 |
| Passed | 16 |
| Failed | 0 |

The implemented test suite covers areas including:

- Checkpoint coordinate handling.
- Route recommendation behavior.
- No Travel route exclusion.
- Incomplete forecast handling.
- Route duration validation.

These automated tests validate implemented backend behavior but do not replace end-to-end testing against live external services.

## Production Deployment

The backend is configured to support Linux-based production deployment using Gunicorn.

The intended hosting platform is Render, with the React frontend deployed separately.

### Install Production Dependencies

```bash
pip install -r requirements.txt
```

Gunicorn is included in the backend dependency file.

### Production Environment Variables

Configure the following environment variables through the hosting platform:

```dotenv
TOMTOM_API_KEY=your_private_tomtom_api_key
DJANGO_SECRET_KEY=your_private_production_secret_key
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=your_backend_hostname
CORS_ALLOWED_ORIGINS=https://your_frontend_domain
```

Replace all placeholders with the actual production configuration.

The production secret key should be generated separately from the local development secret key.

`DJANGO_ALLOWED_HOSTS` must contain backend hostnames without URL schemes.

`CORS_ALLOWED_ORIGINS` must contain complete permitted frontend origins, including the HTTPS scheme.

### Database Migrations

```bash
python manage.py migrate
```

### Collect Static Files

```bash
python manage.py collectstatic --noinput
```

Static file serving must be configured appropriately for the production hosting environment if Django administrative or documentation interfaces require local static assets.

### Start Production Server

```bash
gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
```

The hosting platform provides the production port through its environment configuration.

Gunicorn is intended for Linux-based production environments.

For local Windows development, continue using:

```bash
python manage.py runserver
```

### Production Health Check

The deployed backend can be monitored using:

```text
/api/v1/health/
```

Production deployment must be verified through live API requests and frontend integration testing.

## Security and Operational Considerations

- Keep actual `.env` files outside version control.
- Store production credentials using the hosting platform's environment configuration.
- Keep TomTom credentials exclusively on the backend.
- Never expose private API keys through frontend environment variables.
- Disable Django debug mode in production.
- Restrict allowed backend hostnames.
- Configure CORS for the intended frontend origins.
- Use HTTPS for public application communication.
- Use Gunicorn instead of Django's development server in production.
- Review external provider usage limits and terms.
- Apply appropriate rate limiting and infrastructure controls for public deployments.

The current API does not require user authentication because authentication is outside the assessment scope.

CORS configuration controls browser access behavior but is not a substitute for authentication or API rate limiting.

## Current Limitations

- TomTom may return fewer than three routes depending on route availability.
- Weather conditions are sampled at checkpoints rather than continuously along the entire road network.
- Route risk distances are estimated using checkpoint-based segments.
- The weather heatmap is based on checkpoint forecasts rather than a continuous interpolated weather raster.
- Checkpoint arrival times are proportional estimates based on the routing provider's total travel duration.
- The ETA model does not independently account for driver breaks, weather-related delays, or unexpected road closures.
- Forecast availability depends on provider coverage, location, and requested departure time.
- Truck-mode routing does not guarantee complete coverage of all local vehicle restrictions.
- Persistent journey history and user authentication are outside the current assessment scope.
- SQLite is used for Django's default database configuration.
- Public hosting availability and external API quotas may affect response times and service availability.

StormRoute is a decision-support application. Route recommendations and weather forecasts do not guarantee safe travel and should not replace official road restrictions, weather warnings, transportation regulations, or professional safety judgment.

## External Services and References

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [drf-spectacular](https://drf-spectacular.readthedocs.io/)
- [TomTom Developer Portal](https://developer.tomtom.com/)
- [Open-Meteo](https://open-meteo.com/)
- [Gunicorn Documentation](https://docs.gunicorn.org/)

External services are subject to their respective terms, usage limits, attribution requirements, and availability.

## Assessment Context

This backend was developed as part of a full-stack technical assessment focused on weather-aware truck routing.

The implementation emphasizes:

- Correct weather risk calculations.
- Load-dependent transportation safety rules.
- Deterministic route recommendations.
- Reliable external API integration.
- Explicit handling of incomplete forecast information.
- Modular and maintainable backend architecture.
- Structured data for interactive frontend visualization.

## Author

**Vishwanath Anand Dodamani**

Computer Science and Engineering

RV College of Engineering

---

**StormRoute — Weather-Aware Truck Routing Platform**