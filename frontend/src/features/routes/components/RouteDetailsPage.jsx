
import { useState } from "react";
import { ShieldCheck, CloudSun } from "lucide-react";
import RiskAnalysis from "./RiskAnalysis";
import WeatherHeatmap from "./WeatherHeatmap";

const tabs = [
  {
    id: "risk",
    label: "Risk Analysis",
    icon: ShieldCheck,
  },
  {
    id: "weather",
    label: "Weather Heatmap",
    icon: CloudSun,
  },
];

export default function RouteIntelligence({ route }) {
  const [activeTab, setActiveTab] = useState("risk");

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-app-text">
          Route Intelligence
        </h2>
        <p className="mt-1 text-sm text-app-text-muted">
          Explore weather conditions and safety insights along your route.
        </p>
      </div>

      <div className="flex gap-2 border-b border-app-border">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;

          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "border-app-accent text-app-text"
                  : "border-transparent text-app-text-muted hover:text-app-text"
              }`}
            >
              <Icon size={17} />
              {label}
            </button>
          );
        })}
      </div>

      <div>
        {activeTab === "risk" && <RiskAnalysis route={route} />}

        {activeTab === "weather" && <WeatherHeatmap route={route} />}
      </div>
    </section>
  );
}
