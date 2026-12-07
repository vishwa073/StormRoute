import {
  ShieldCheck,
  AlertTriangle,
  Wind,
  CloudRain,
  Snowflake,
} from "lucide-react";

const riskStyles = {
  low: {
    color: "text-green-600",
    background: "bg-green-500/10",
  },
  moderate: {
    color: "text-yellow-600",
    background: "bg-yellow-500/10",
  },
  high: {
    color: "text-orange-600",
    background: "bg-orange-500/10",
  },
  severe: {
    color: "text-red-600",
    background: "bg-red-500/10",
  },
  no_travel: {
    color: "text-red-700",
    background: "bg-red-500/15",
  },
  unavailable: {
    color: "text-app-text-muted",
    background: "bg-app-panel",
  },
};

function getRiskStyle(level) {
  return (
    riskStyles[
      String(level || "unavailable")
        .toLowerCase()
        .replaceAll(" ", "_")
    ] || riskStyles.unavailable
  );
}

function RiskMetric({ icon: Icon, label, risk }) {
  const style = getRiskStyle(risk);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-app-border bg-app-surface p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-app-panel p-2">
          <Icon size={19} />
        </div>
        <span className="text-sm font-medium text-app-text">{label}</span>
      </div>

      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${style.color} ${style.background}`}
      >
        {String(risk || "Unknown").replaceAll("_", " ")}
      </span>
    </div>
  );
}

export default function RiskAnalysis({ route }) {
  if (!route) return null;

  const checkpoints = route.checkpoints || [];

  const risks = checkpoints.map((checkpoint) => checkpoint.risk || {});
  const overallRisk = risks.map((risk) =>
    String(risk.overall_risk || "").toLowerCase(),
  );

  const severeCount = overallRisk.filter((risk) => risk === "severe").length;

  const highCount = overallRisk.filter((risk) => risk === "high").length;

  const noTravelCount = risks.filter((risk) => risk.no_travel).length;

  const averageRisk = route.risk_summary?.average_risk_score;

  const averageLabel =
    averageRisk == null ||
    !Number.isFinite(averageRisk) ||
    averageRisk < 1 ||
    route.risk_summary?.forecast_complete === false
      ? "Unavailable"
      : averageRisk <= 1.5
        ? "Low"
        : averageRisk <= 2.5
          ? "Moderate"
          : averageRisk <= 3.5
            ? "High"
            : averageRisk <= 4.5
              ? "Severe"
              : "No Travel";

  const weatherRisk = (type) => {
    const order = ["low", "moderate", "high", "severe", "no_travel"];

    const values = risks
      .map((risk) => risk.weather_risks?.[type])
      .filter((value) => typeof value === "string")
      .map((value) => value.toLowerCase().trim())
      .filter((value) => order.includes(value));

    if (values.length === 0) return "Unknown";

    return values.reduce((highest, current) =>
      order.indexOf(current) > order.indexOf(highest) ? current : highest,
    );
  };

  return (
    <section className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-app-accent" size={22} />
          <h2 className="text-xl font-semibold text-app-text">
            Route Risk Analysis
          </h2>
        </div>
        <p className="mt-1 text-sm text-app-text-muted">
          Weather-related safety assessment across route checkpoints.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-app-border bg-app-surface p-4">
          <p className="text-xs text-app-text-muted">Severe checkpoints</p>
          <p className="mt-2 text-2xl font-bold text-red-600">{severeCount}</p>
        </div>

        <div className="rounded-xl border border-app-border bg-app-surface p-4">
          <p className="text-xs text-app-text-muted">High-risk checkpoints</p>
          <p className="mt-2 text-2xl font-bold text-orange-600">{highCount}</p>
        </div>

        <div className="rounded-xl border border-app-border bg-app-surface p-4">
          <p className="text-xs text-app-text-muted">No-travel warnings</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {noTravelCount}
          </p>
        </div>

        <div className="rounded-xl border border-app-border bg-app-surface p-4">
          <p className="text-xs text-app-text-muted">Average risk</p>
          <p className="mt-2 text-2xl font-bold text-app-text">
            {averageLabel}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-app-text">Weather Risk Overview</h3>

        <RiskMetric icon={Wind} label="Wind" risk={weatherRisk("wind")} />
        <RiskMetric icon={CloudRain} label="Rain" risk={weatherRisk("rain")} />
        <RiskMetric icon={Snowflake} label="Snow" risk={weatherRisk("snow")} />
      </div>

      {noTravelCount > 0 && (
        <div className="flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <AlertTriangle className="shrink-0 text-red-600" size={20} />
          <div>
            <p className="font-semibold text-red-600">Safety warning</p>
            <p className="mt-1 text-sm text-app-text">
              One or more checkpoints have been marked as no-travel. Review the
              checkpoint conditions before choosing this route.
            </p>
          </div>
        </div>
      )}
      {overallRisk.some(
        (risk) =>
          !["low", "moderate", "high", "severe", "no_travel"].includes(risk),
      ) && (
        <div className="flex gap-3 rounded-xl border border-app-border bg-app-panel p-4">
          <AlertTriangle className="shrink-0 text-app-text-muted" size={20} />

          <p className="text-sm text-app-text-muted">
            Some checkpoints have unavailable risk information. Missing
            forecasts should not be considered safe.
          </p>
        </div>
      )}

      {checkpoints.length === 0 && (
        <p className="text-sm text-app-text-muted">
          No checkpoint risk information is available.
        </p>
      )}
    </section>
  );
}
