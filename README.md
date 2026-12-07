# StormRoute — Weather-Aware Truck Routing

StormRoute is a full-stack route planning application designed to help truck drivers make informed routing decisions by evaluating weather conditions, vehicle load, estimated travel times, and route-specific safety risks.

Unlike conventional route planning systems that primarily prioritize distance and travel time, StormRoute incorporates weather forecasts and load-dependent safety restrictions into its route recommendation process.


## Live Application

**Live Demo:** [Launch StormRoute](https://storm-route-sandy.vercel.app)

> The backend is hosted on Render's free tier. The initial route analysis request may take longer due to a cold start.

## Project Overview

Adverse weather conditions such as strong winds, heavy rainfall, and snowfall can significantly affect truck transportation safety.

StormRoute addresses this problem by generating alternative routes, evaluating weather conditions at configurable checkpoints, calculating transportation risks, and recommending a suitable route based on safety and travel efficiency.

## Key Features

### Journey Planning

- Origin and destination configuration
- Departure date and time selection
- Truck load weight configuration
- Configurable checkpoint intervals of 10, 25, and 50 miles
- Alternative route generation using TomTom Routing API

### Intelligent Route Recommendation

- Weather-aware route comparison
- Distance and estimated travel duration
- Checkpoint-level risk assessment
- Distance-weighted route risk calculations
- Load-dependent wind safety restrictions
- Safety-first route recommendation
- Exclusion of routes with No Travel conditions or incomplete forecast information from recommendations

### Interactive Route Experience

- Interactive route comparison tickets
- Recommended route highlighting
- Route selection and journey initialization
- Interactive maps with route geometry and checkpoint markers
- Estimated checkpoint arrival times
- Journey tracking and next-checkpoint information

### Weather Intelligence

- Hourly weather forecasts using Open-Meteo
- Wind speed, rainfall, and snowfall analysis
- Interactive route weather heatmap
- Departure-aligned 0–48-hour forecast timeline
- Load-aware weather risk visualization
- Checkpoint-level weather information
- Route Field Journal
- Clearly identified simulated weather scenarios for demonstration

### User Interface

- Responsive landing page
- Light and dark application themes
- Interactive components and transitions
- Responsive route planning and analysis interfaces

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, Django, Django REST Framework |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| Routing and Geocoding | TomTom API |
| Weather Forecasts | Open-Meteo API |
| Animations | Framer Motion |
| Icons | Lucide React |
| Database Configuration | SQLite |
| Version Control | Git and GitHub |

## System Architecture

```text
React Frontend
      |
      | REST API
      v
Django REST Framework
      |
      v
Journey Analysis Service
      |
      +-- Geocoding Service
      |       |
      |       +-- TomTom Geocoding API
      |
      +-- Routing Service
      |       |
      |       +-- TomTom Routing API
      |
      +-- Checkpoint Generation
      |
      +-- Arrival Time Estimation
      |
      +-- Weather Forecast Service
      |       |
      |       +-- Open-Meteo API
      |
      +-- Checkpoint Risk Assessment
      |
      +-- Route Optimization
      |
      v
Structured Journey Analysis Response
      |
      v
Route Comparison, Maps and Weather Visualization
```

The backend follows a modular service-based architecture that separates external API integrations, checkpoint generation, weather processing, risk calculations, and route recommendation logic.

The frontend consumes the structured API response and presents the results through interactive route planning and weather visualization components.

## Application Workflow

1. The user enters the origin, destination, departure date and time, and truck load weight.
2. The user selects a checkpoint interval and initiates route analysis.
3. The backend converts the locations into geographical coordinates.
4. The routing service requests alternative routes.
5. Checkpoints are generated along each route at the selected distance interval.
6. Estimated arrival times are calculated for each checkpoint.
7. Weather forecasts are matched to checkpoint arrival times.
8. Weather conditions and truck load restrictions are evaluated.
9. Route-level risk summaries are calculated.
10. Available routes are ranked according to safety and travel efficiency.
11. The frontend displays route comparison tickets and the recommended route.
12. The user selects a route and starts the journey.
13. Route Details and Route Analysis provide checkpoint information, maps, forecasts, and risk visualization.

## Weather Risk Assessment

StormRoute evaluates three primary weather parameters:

- Wind speed in miles per hour
- Rainfall in inches per hour
- Snowfall in inches per hour

### Wind Risk Thresholds

| Wind Speed | Risk Level |
|---|---|
| Below 25 mph | Low |
| 25 to below 35 mph | Moderate |
| 35 to below 45 mph | High |
| 45 to below 55 mph | Severe |
| 55 mph and above | No Travel |

### Rainfall Risk Thresholds

| Rainfall (in/hr) | Risk Level |
|---|---|
| Below 0.10 | Low |
| 0.10 to below 0.25 | Moderate |
| 0.25 to below 0.50 | High |
| 0.50 to 1.00 | Severe |
| Above 1.00 | No Travel |

### Snowfall Risk Thresholds

| Snowfall (in/hr) | Risk Level |
|---|---|
| Below 0.50 | Low |
| 0.50 to below 1.00 | Moderate |
| 1.00 to below 2.00 | High |
| 2.00 to 3.00 | Severe |
| Above 3.00 | No Travel |

### Truck Load Safety Rules

Truck load weight is converted from tonnes to pounds before risk assessment.

| Wind Condition | Load Condition | Safety Restriction |
|---|---|---|
| 55 mph and above | Any load | No Travel |
| 45 to below 55 mph | Above 30,000 lb | No Travel |
| 35 to below 45 mph | Above 40,000 lb | Severe |

The overall checkpoint risk considers the highest applicable weather risk and load-dependent safety restrictions.

Incomplete weather information is treated as unavailable rather than being classified as safe.

## Route Recommendation Algorithm

StormRoute prioritizes route safety before travel efficiency.

Eligible routes are ranked using the following criteria, in order:

1. Fewest severe-risk miles
2. Fewest high-risk miles
3. Lowest average risk score
4. Shortest estimated travel duration

Routes containing No Travel conditions or incomplete required forecast information are excluded from recommendations.

The destination checkpoint is also considered when determining route eligibility.

Route risk distances are estimated using checkpoint-based route segments. This provides a consistent sampling-based approximation of weather exposure along each route.

If no eligible route is available, the application communicates that a suitable recommendation cannot be provided.

## Weather Forecast Visualization

The interactive weather heatmap allows users to explore changing forecast conditions along a selected route.

The forecast timeline starts at the journey's departure time and supports exploration through the following 48 hours.

Each checkpoint provides weather information and a corresponding risk classification.

Forecast data outside the supported matching tolerance is treated as unavailable rather than silently reusing outdated conditions.

### Demo Weather Mode

Live weather conditions may not always contain significant weather risks during a demonstration.

Demo Weather mode provides simulated weather scenarios to demonstrate changing risk levels, weather visualization, and truck load-dependent safety restrictions.

Simulated conditions are clearly identified and do not modify the actual backend route recommendation.

## Project Structure

```text
StormRoute/
|
+-- backend/
|   +-- Django application
|   +-- Journey analysis
|   +-- Routing and weather integrations
|   +-- Checkpoint generation
|   +-- Risk assessment
|   +-- Route optimization
|   +-- requirements.txt
|   +-- manage.py
|   +-- README.md
|
+-- frontend/
|   +-- src/
|   |   +-- Application components
|   |   +-- Feature modules
|   |   +-- Pages and navigation
|   |   +-- API integration
|   |   +-- Weather visualization
|   +-- public/
|   +-- package.json
|   +-- README.md
|
+-- .gitignore
+-- README.md
```

## Getting Started

### Prerequisites

- Python 3.12 or compatible version
- Node.js 22 or compatible version
- npm
- Git
- TomTom API key
- Internet connectivity for external routing and weather services

### Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

For Linux or macOS:

```bash
source venv/bin/activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend environment variables using the backend documentation and environment configuration template.

Apply Django migrations:

```bash
python manage.py migrate
```

Start the backend development server:

```bash
python manage.py runserver
```

The backend development server runs at:

```text
http://127.0.0.1:8000
```

### Frontend Setup

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend environment variables to connect to the Django backend.

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### Frontend Production Build

```bash
npm run build
```

The generated production files are available in the frontend `dist` directory.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health/` | Backend health check |
| POST | `/api/v1/journeys/analyze/` | Generate and analyze alternative routes |
| GET | `/api/v1/locations/reverse-geocode/` | Resolve geographical coordinates into location information |

The journey analysis endpoint returns structured journey information, alternative routes, checkpoint forecasts, route geometry, risk summaries, and recommendation results.

## Testing

The backend includes automated tests covering application logic and service behavior.

Run the Django system checks:

```bash
python manage.py check
```

Run the automated test suite:

```bash
python manage.py test
```

### Latest Backend Test Results

| Test Metric | Result |
|---|---|
| Total automated tests | 16 |
| Passed | 16 |
| Failed | 0 |

Frontend functionality is evaluated through journey configuration, route selection, checkpoint visualization, weather forecast exploration, and simulated weather scenarios.

## Security and Configuration

Sensitive configuration values, including API keys and application secrets, are managed through environment variables.

Local environment files, virtual environments, generated build files, local databases, and temporary API response files are excluded from version control.

Production deployment requires appropriate Django host configuration, CORS settings, and secure environment variables.

## External Services

StormRoute uses the following external services:

- [TomTom Developer Portal](https://developer.tomtom.com/) — Routing and geocoding
- [Open-Meteo](https://open-meteo.com/) — Weather forecast information
- [OpenStreetMap](https://www.openstreetmap.org/) — Map data

External service availability, usage limits, route coverage, and forecast availability may affect application results.

## Current Limitations

- The number of available alternative routes depends on the routing provider.
- Weather forecasts are limited by external forecast coverage and availability.
- Checkpoint-based risk calculations approximate conditions between sampled locations.
- Journey state is maintained during client-side navigation rather than through permanent journey history.
- Demo weather scenarios are simulated and are not intended for real-world transportation decisions.
- Weather forecasts and route recommendations support decision-making but do not guarantee safe travel.

## Assessment Context

StormRoute was developed as a full-stack technical assessment for weather-aware truck routing.

The project focuses on:

- Correct weather risk assessment
- Load-dependent transportation safety
- Intelligent route recommendation
- Interactive maps and weather visualization
- Maintainable full-stack architecture
- Responsive and intuitive user experience

## Author

**Vishwanath Anand Dodamani**

Computer Science and Engineering

RV College of Engineering

---

StormRoute — Plan your route. Understand the conditions. Move forward.