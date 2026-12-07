# StormRoute — Frontend

StormRoute is a weather-aware truck route planning application that helps drivers compare alternative routes, evaluate weather-related risks, and make informed journey decisions.

The frontend provides an interactive interface for journey configuration, route comparison, checkpoint tracking, and weather forecast visualization.

## Features

- Responsive product landing page
- Journey configuration with origin, destination, departure time, and truck load
- Configurable checkpoint intervals of 10, 25, and 50 miles
- Alternative route comparison with interactive route tickets
- Recommended route highlighting
- Interactive route maps and checkpoint markers
- Journey tracking and next-checkpoint information
- Weather-aware risk visualization
- Load-dependent weather risk assessment
- Interactive 0–48-hour weather forecast timeline
- Route Field Journal for checkpoint-level weather information
- Simulated weather scenarios for demonstration
- Light and dark application themes

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based frontend development |
| Vite | Development server and production builds |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side navigation |
| Leaflet and React Leaflet | Interactive maps |
| Framer Motion | Animations and transitions |
| Lucide React | Interface icons |

## Getting Started

### Prerequisites

- Node.js
- npm
- Running StormRoute Django backend

### Installation

```bash
cd frontend
npm install
```

### Environment Configuration

Create a `.env` file using `.env.example` as a reference.

Configure the backend API URL to point to the running Django application.

Environment files containing local configuration must not be committed to version control.

### Run Locally

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### Production Build

```bash
npm run build
```

The production-ready application is generated in the `dist` directory.

To preview the production build locally:

```bash
npm run preview
```

## Application Workflow

1. Enter the journey origin, destination, departure time, and truck load.
2. Select a checkpoint interval and analyze available routes.
3. Compare route distances, estimated travel times, and risk summaries.
4. Select a route and start the journey.
5. Explore route details and checkpoint information.
6. Open Route Analysis to inspect weather forecasts and risk conditions.

## Weather Visualization

The weather heatmap displays checkpoint-level forecast conditions along the selected route.

Users can explore forecast conditions from departure time through the following 48 hours using an interactive timeline.

Risk levels are categorized as:

- Low
- Moderate
- High
- Severe
- No Travel
- Unavailable

The visualization considers wind speed, rainfall, snowfall, and applicable truck load restrictions.

## Demo Weather Mode

Demo Weather mode provides simulated weather conditions to demonstrate changing risk levels when live forecasts contain relatively mild conditions.

Simulated weather is intended for demonstration only and does not modify the backend's actual route recommendation.

## Backend Integration

The frontend communicates with the Django REST API for journey analysis, alternative route generation, checkpoint forecasts, risk calculations, and route recommendations.

The backend remains responsible for the primary route recommendation logic.

## Limitations

- Route availability depends on the routing provider.
- Weather forecasts depend on external API coverage and availability.
- Journey state is maintained during client-side navigation and is not permanently stored.
- Weather risk recommendations are decision-support information and do not guarantee safe driving conditions.

## Project Context

Developed as a full-stack technical assessment for weather-aware truck routing, with emphasis on functional correctness, interactive visualization, responsive design, and maintainable application architecture.