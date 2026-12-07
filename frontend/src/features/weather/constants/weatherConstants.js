export const WEATHER_RISK_LEVELS = {
  LOW: {
    label: "Low",
    severity: 0,
    color: "#16A36A",
  },
  MODERATE: {
    label: "Moderate",
    severity: 1,
    color: "#E9C341",
  },
  HIGH: {
    label: "High",
    severity: 2,
    color: "#E58A35",
  },
  SEVERE: {
    label: "Severe",
    severity: 3,
    color: "#D94B4B",
  },
  NO_TRAVEL: {
    label: "No Travel",
    severity: 4,
    color: "#8F242C",
  },
  UNAVAILABLE: {
    label: "Unavailable",
    severity: null,
    color: "#9299A5",
  },
};

export const WEATHER_THRESHOLDS = {
  wind: {
    moderate: 25,
    high: 35,
    severe: 45,
    noTravel: 55,
  },
  rain: {
    moderate: 0.1,
    high: 0.25,
    severe: 0.5,
    noTravel: 1,
  },
  snow: {
    moderate: 0.5,
    high: 1,
    severe: 2,
    noTravel: 3,
  },
};

export const WEATHER_FORECAST_CONFIG = {
  maxHours: 48,
  defaultHour: 0,
};

export const WEATHER_MAP_CONFIG = {
  defaultZoom: 7,
  routeWeight: 7,
  routeOpacity: 0.9,
  markerRadius: 7,
  selectedMarkerRadius: 10,
};