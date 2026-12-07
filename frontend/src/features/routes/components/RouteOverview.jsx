
function RouteOverview({ route }) {
  const risk = route?.risk_summary ?? {};

  const metrics = [
    {
      label: "Distance",
      value: Number.isFinite(route?.distance_miles)
        ? `${route.distance_miles.toFixed(1)} mi`
        : "Unavailable",
    },
    {
      label: "Travel duration",
      value: Number.isFinite(route?.duration_hours)
        ? `${route.duration_hours.toFixed(1)} hrs`
        : Number.isFinite(route?.duration_seconds)
          ? `${(route.duration_seconds / 3600).toFixed(1)} hrs`
          : "Unavailable",
    },
    {
      label: "Average risk score",
      value: Number.isFinite(risk.average_risk_score)
        ? `${risk.average_risk_score.toFixed(1)} / 5`
        : "Unavailable",
    },
    {
      label: "Checkpoints",
      value: route?.checkpoints?.length ?? 0,
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-2xl border border-app-border bg-app-surface p-5"
        >
          <p className="text-sm text-app-text-muted">
            {metric.label}
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            {metric.value}
          </h2>
        </div>
      ))}
    </section>
  );
}

export default RouteOverview;
