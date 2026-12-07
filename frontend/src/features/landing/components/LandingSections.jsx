
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CloudRain,
  Route,
  Truck,
  MapPin,
  Wind,
  ShieldCheck,
  Clock3,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    number: "01",
    title: "Weather Intelligence",
    subtitle: "See beyond the forecast.",
    description:
      "Monitor wind, rain and snow conditions along your planned journey to understand the weather ahead.",
    detail: "Wind · Rain · Snow",
    icon: CloudRain,
    background: "#E5EFEC",
    accent: "#648E7A",
    visual: "weather",
  },
  {
    number: "02",
    title: "Alternative Routes",
    subtitle: "More than one way forward.",
    description:
      "Compare up to three route options and identify the journey with the most favourable weather-risk profile.",
    detail: "Up to 3 route options",
    icon: Route,
    background: "#FCEDEE",
    accent: "#D77C84",
    visual: "routes",
  },
  {
    number: "03",
    title: "Load-aware Risk",
    subtitle: "Every load changes the equation.",
    description:
      "Evaluate weather exposure with your truck's load weight in mind, helping identify conditions that may be more challenging.",
    detail: "Weight-sensitive assessment",
    icon: Truck,
    background: "#F2EFE5",
    accent: "#96845C",
    visual: "load",
  },
  {
    number: "04",
    title: "Journey Forecast",
    subtitle: "Know what's ahead.",
    description:
      "Review weather conditions at journey checkpoints using estimated arrival times and forecast information.",
    detail: "Checkpoint-based forecasts",
    icon: MapPin,
    background: "#EAF1F5",
    accent: "#648E9A",
    visual: "forecast",
  },
];

function FeatureVisual({ type, accent }) {
  if (type === "weather") {
    return (
      <div className="flex h-full flex-col justify-between p-7">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#737b7d]">
            Weather conditions
          </span>
          <CloudRain size={20} style={{ color: accent }} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Wind, label: "Wind", value: "Monitored" },
            { icon: CloudRain, label: "Rain", value: "Forecast" },
            { icon: ShieldCheck, label: "Risk", value: "Assessed" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white/75 p-3"
            >
              <item.icon size={20} style={{ color: accent }} />
              <p className="mt-4 text-xs font-semibold text-[#858b8e]">
                {item.label}
              </p>
              <p className="mt-1 text-sm font-bold text-[#303a3c]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "routes") {
    return (
      <div className="flex h-full flex-col justify-center gap-5 p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#85818a]">
          Route comparison
        </p>

        {[
          { label: "Route A", width: "90%", status: "Recommended" },
          { label: "Route B", width: "68%", status: "Alternative" },
          { label: "Route C", width: "48%", status: "Alternative" },
        ].map((route, index) => (
          <div key={route.label}>
            <div className="mb-2 flex justify-between text-xs font-semibold text-[#4a4c54]">
              <span>{route.label}</span>
              <span className="text-[#85818a]">{route.status}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/80">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: route.width }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: index * 0.15 }}
                className="h-full rounded-full"
                style={{ backgroundColor: accent }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "load") {
    return (
      <div className="flex h-full flex-col justify-center p-8">
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#85818a]">
            Load assessment
          </span>
          <Truck size={23} style={{ color: accent }} />
        </div>

        <div className="rounded-2xl bg-white/75 p-5">
          <p className="text-xs text-[#85818a]">Cargo weight input</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-semibold tracking-tight text-[#303a3c]">
              18.5
            </span>
            <span className="text-sm font-medium text-[#85818a]">tonnes</span>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#e8e5da]">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "72%" }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="h-full rounded-full"
              style={{ backgroundColor: accent }}
            />
          </div>
          <p className="mt-4 text-xs font-medium text-[#77766d]">
            Load weight considered in risk evaluation
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-center p-8">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#85818a]">
          Journey checkpoints
        </span>
        <Clock3 size={21} style={{ color: accent }} />
      </div>

      <div className="space-y-4 rounded-2xl bg-white/75 p-5">
        {[
          { place: "Starting point", time: "Departure" },
          { place: "Checkpoint 01", time: "Weather forecast" },
          { place: "Checkpoint 02", time: "Weather forecast" },
          { place: "Destination", time: "Arrival estimate" },
        ].map((point, index) => (
          <div key={point.place} className="flex items-center gap-3">
            <div
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
              style={{ backgroundColor: `${accent}20`, color: accent }}
            >
              <MapPin size={15} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#303a3c]">
                {point.place}
              </p>
              <p className="text-xs text-[#858b8e]">{point.time}</p>
            </div>
            {index !== 3 && (
              <div className="ml-auto text-xs font-medium text-[#92999a]">
                {index === 0 ? "Start" : "Forecast"}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FeatureSection() {
  const [activeFeature, setActiveFeature] = useState(0);

  const active = features[activeFeature];
  const ActiveIcon = active.icon;

  return (
    <section
      id="intelligence"
      className="bg-[#f8f4e6] px-5 py-24 sm:px-8 lg:px-14 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mb-14 max-w-2xl"
        >
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#d17e87]">
            Built for better journeys
          </span>

          <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.055em] text-[#252a35] sm:text-5xl lg:text-6xl">
            Intelligence for
            <br />
            <span className="font-serif font-normal italic text-[#df858d]">
              every mile.
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-base leading-8 text-[#737681]">
            More than directions. Understand the conditions, compare your
            options and make informed decisions before your truck hits the road.
          </p>
        </motion.div>

        <div className="grid items-stretch gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Interactive feature selector */}
          <div className="flex flex-col gap-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const isActive = activeFeature === index;

              return (
                <motion.button
                  key={feature.number}
                  type="button"
                  onClick={() => setActiveFeature(index)}
                  onMouseEnter={() => setActiveFeature(index)}
                  whileTap={{ scale: 0.985 }}
                  aria-pressed={isActive}
                  className={`group flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition-all duration-300 ${
                    isActive
                      ? "border-[#e8c9c9] bg-white shadow-[0_12px_35px_rgba(37,42,53,0.07)]"
                      : "border-transparent bg-white/45 hover:border-[#eadfda] hover:bg-white/80"
                  }`}
                >
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-colors"
                    style={{
                      backgroundColor: isActive ? feature.background : "#f1eee6",
                      color: feature.accent,
                    }}
                  >
                    <Icon size={22} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold tracking-widest text-[#a1a0a0]">
                      {feature.number}
                    </span>
                    <span className="mt-1 block text-base font-semibold text-[#30343f]">
                      {feature.title}
                    </span>
                    <span className="mt-1 block text-xs text-[#858995]">
                      {feature.subtitle}
                    </span>
                  </span>

                  <ArrowUpRight
                    size={19}
                    className={`shrink-0 transition-all duration-300 ${
                      isActive
                        ? "translate-x-0 text-[#d17e87] opacity-100"
                        : "-translate-x-1 text-[#92969b] opacity-50 group-hover:translate-x-0 group-hover:opacity-100"
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>

          {/* Expanding feature visual */}
          <div
            className="relative min-h-[390px] overflow-hidden rounded-[2rem] border border-white/80 shadow-[0_25px_70px_rgba(37,42,53,0.08)] sm:min-h-[440px]"
            style={{ backgroundColor: active.background }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={active.visual}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                <FeatureVisual
                  type={active.visual}
                  accent={active.accent}
                />
              </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-white/60 bg-white/45 px-6 py-5 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span
                  className="grid h-10 w-10 place-items-center rounded-full bg-white"
                  style={{ color: active.accent }}
                >
                  <ActiveIcon size={19} />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#30343f]">
                    {active.title}
                  </p>
                  <p className="text-xs text-[#858995]">{active.detail}</p>
                </div>
              </div>

              <span className="text-xs font-bold tracking-widest text-[#92969b]">
                {active.number} / 04
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Keep the existing HowItWorksSection, CTASection and Footer
// below this component. Do not delete their existing implementations.
