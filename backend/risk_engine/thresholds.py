
WIND_THRESHOLDS = {
    "low": (0, 25),
    "moderate": (25, 35),
    "high": (35, 45),
    "severe": (45, 55),
    "no_travel": (55, float("inf")),
}

RAIN_THRESHOLDS = {
    "low": (0, 0.10),
    "moderate": (0.10, 0.25),
    "high": (0.25, 0.50),
    "severe": (0.50, 1.00),
    "no_travel": (1.00, float("inf")),
}

SNOW_THRESHOLDS = {
    "low": (0, 0.5),
    "moderate": (0.5, 1.0),
    "high": (1.0, 2.0),
    "severe": (2.0, 3.0),
    "no_travel": (3.0, float("inf")),
}

LOAD_THRESHOLDS = {
    "no_travel_wind_mph": 55,
    "heavy_load_no_travel_wind_mph": 45,
    "heavy_load_no_travel_weight_lb": 30000,
    "severe_wind_mph": 35,
    "severe_wind_max_mph": 45,
    "severe_load_weight_lb": 40000,
}

RISK_SEVERITY = {
    "low": 1,
    "moderate": 2,
    "high": 3,
    "severe": 4,
    "no_travel": 5,
    "unavailable": None,
}
