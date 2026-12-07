
import { WEATHER_RISK_LEVELS } from "../constants/weatherConstants";

export default function WeatherRiskLegend() {
  const riskLevels = Object.values(WEATHER_RISK_LEVELS);

  return (
    <div
      className="flex flex-wrap items-center gap-x-5 gap-y-3"
      aria-label="Weather risk legend"
    >
      {riskLevels.map((risk) => (
        <div
          key={risk.label}
          className="flex items-center gap-2"
        >
          <span
            className="h-3 w-3 rounded-full shrink-0"
            style={{ backgroundColor: risk.color }}
          />

          <span className="text-xs font-medium text-app-text-muted">
            {risk.label}
          </span>
        </div>
      ))}
    </div>
  );
}
