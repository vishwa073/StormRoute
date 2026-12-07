
import { useState } from "react";
import {
  CloudRain,
  Route,
  Truck,
  MapPin,
  Wind,
  ShieldCheck,
  Clock3,
} from "lucide-react";

import FeatureCard from "./FeatureCard";
import FeatureVisual from "./FeatureVisual";

const features = [
  {
    id: 0,
    number: "01",
    title: "Weather intelligence",
    description:
      "Understand wind, rain and snow conditions at checkpoints throughout your journey.",
    detail: "Wind · Rain · Snow",
    icon: CloudRain,
    visualTitle: "Weather doesn't stand still. Neither should your planning.",
    visualDescription:
      "Explore forecast conditions along your route and see how changing weather affects checkpoint risk.",
    metrics: [
      { label: "Wind conditions", value: "Hourly forecasts", icon: Wind },
      { label: "Precipitation", value: "Rain & snow", icon: CloudRain },
      { label: "Safety insight", value: "Weather risk", icon: ShieldCheck },
    ],
  },
  {
    id: 1,
    number: "02",
    title: "Alternative routes",
    description:
      "Compare up to three available routes before deciding which journey suits your priorities.",
    detail: "Compare · Evaluate · Choose",
    icon: Route,
    visualTitle: "There is more than one way forward.",
    visualDescription:
      "Review alternative routes side by side, including their travel distances, estimated durations and weather-related risks.",
    metrics: [
      { label: "Route options", value: "Up to 3 routes", icon: Route },
      { label: "Travel details", value: "Distance & time", icon: Clock3 },
      { label: "Decision support", value: "Risk comparison", icon: ShieldCheck },
    ],
  },
  {
    id: 2,
    number: "03",
    title: "Load-aware risk",
    description:
      "Include your truck's load weight when evaluating weather-related journey risks.",
    detail: "Load weight · Risk assessment",
    icon: Truck,
    visualTitle: "Your cargo is part of the journey.",
    visualDescription:
      "StormRoute considers truck load information alongside weather conditions when evaluating route risks.",
    metrics: [
      { label: "Vehicle details", value: "Load weight", icon: Truck },
      { label: "Weather exposure", value: "Wind & rain", icon: Wind },
      { label: "Risk evaluation", value: "Load-aware", icon: ShieldCheck },
    ],
  },
  {
    id: 3,
    number: "04",
    title: "Journey forecasts",
    description:
      "Explore expected weather at checkpoints using your planned departure and estimated arrival times.",
    detail: "Checkpoints · ETA · Forecast",
    icon: MapPin,
    visualTitle: "Know what lies ahead, before you get there.",
    visualDescription:
      "Follow weather conditions across route checkpoints using estimated arrival times and the available forecast window.",
    metrics: [
      { label: "Route monitoring", value: "Checkpoints", icon: MapPin },
      { label: "Journey timing", value: "Estimated arrival", icon: Clock3 },
      { label: "Forecast horizon", value: "Up to 48 hours", icon: CloudRain },
    ],
  },
];

function FeatureSection() {
  const [activeFeature, setActiveFeature] = useState(0);

  const selectedFeature = features[activeFeature];

  return (
    <section
      id="features"
      className="bg-[#f8f4e6] px-6 py-24 md:px-12 lg:px-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section introduction */}
        <div className="mb-14 max-w-2xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#d77c85]">
            Beyond ordinary route planning
          </p>

          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#252a35] md:text-5xl">
            Every journey has variables.
            <span className="text-[#d77c85]">
              {" "}Understand them.
            </span>
          </h2>

          <p className="mt-5 max-w-xl text-base leading-7 text-[#74747a]">
            From alternative routes to checkpoint weather forecasts,
            StormRoute brings the important journey details together
            in one place.
          </p>
        </div>

        {/* Interactive capabilities */}
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">

          <div className="flex flex-col">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.id}
                feature={feature}
                isActive={activeFeature === index}
                onClick={() => setActiveFeature(index)}
              />
            ))}

            <div className="border-t border-[#ded9cd]" />
          </div>

          <FeatureVisual feature={selectedFeature} />

        </div>
      </div>
    </section>
  );
}

export default FeatureSection;
