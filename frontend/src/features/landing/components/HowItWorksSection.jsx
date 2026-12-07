
import { motion } from "framer-motion";
import {
  MapPin,
  SlidersHorizontal,
  Route,
  Ticket,
  CloudSun,
  ArrowRight,
  ArrowDown,
  Play,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Enter your journey",
    description:
      "Set your origin, destination, departure date and time, and truck load weight to begin planning.",
    detail: "Origin · Destination · Departure · Load",
    icon: MapPin,
    tag: "Journey setup",
  },
  {
    number: "02",
    title: "Configure & analyze",
    description:
      "Choose your checkpoint interval and let StormRoute analyze available routes for your journey.",
    detail: "10 · 25 · 50 mile intervals",
    icon: SlidersHorizontal,
    tag: "Route analysis",
  },
  {
    number: "03",
    title: "Compare route options",
    description:
      "Explore route tickets with distance, estimated duration and risk information. Select the route that suits your priorities.",
    detail: "Distance · Duration · Risk comparison",
    icon: Ticket,
    tag: "Route selection",
  },
  {
    number: "04",
    title: "Start & explore",
    description:
      "Start your selected journey and explore route details, checkpoint weather forecasts and risk intelligence.",
    detail: "Journey details · Weather · Risk",
    icon: CloudSun,
    tag: "Journey intelligence",
  },
];

function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-[#f8f4e6] px-6 py-24 md:px-12 lg:px-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section introduction */}
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#d77c85]">
              How StormRoute works
            </p>

            <h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#252a35] md:text-5xl">
              From your starting point
              <span className="text-[#d77c85]">
                {" "}to a smarter journey.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-[#77777b] md:pb-2">
            Four straightforward steps take you from entering
            journey details to exploring weather-aware route
            intelligence.
          </p>
        </div>

        {/* Journey steps */}
        <div className="relative">

          {/* Desktop connecting line */}
          <div className="absolute left-[12.5%] right-[12.5%] top-[30px] hidden h-px bg-[#e5c8c8] lg:block" />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.1,
                  }}
                  className="group relative flex min-h-[340px] flex-col border border-[#e5dfd2] bg-[#fffdf7] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#e7b9bd] hover:shadow-[0_14px_35px_rgba(37,42,53,0.06)]"
                >
                  {/* Step header */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-sm font-semibold tracking-wider text-[#d77c85]">
                      STEP {step.number}
                    </span>

                    <div className="flex h-11 w-11 items-center justify-center border border-[#efdadd] bg-[#fef4f4] text-[#d77c85] transition-all duration-300 group-hover:rotate-[-6deg] group-hover:bg-[#f09199] group-hover:text-white">
                      <Icon size={21} />
                    </div>
                  </div>

                  {/* Step content */}
                  <div className="mt-9">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#b47b7d]">
                      {step.tag}
                    </span>

                    <h3 className="mt-3 text-xl font-semibold text-[#252a35] transition-colors duration-300 group-hover:text-[#bd7079]">
                      {step.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#77777b]">
                      {step.description}
                    </p>
                  </div>

                  {/* Step footer */}
                  <div className="mt-auto border-t border-[#ebe6dc] pt-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium leading-5 text-[#b47b7d]">
                        {step.detail}
                      </p>

                      <ArrowRight
                        size={15}
                        className="shrink-0 text-[#d77c85] transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </div>
                  </div>

                  {/* Mobile progression */}
                  {index !== steps.length - 1 && (
                    <div className="absolute -bottom-[17px] left-1/2 z-20 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-[#e5dfd2] bg-[#f8f4e6] text-[#d77c85] md:hidden">
                      <ArrowDown size={15} />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Closing message */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-sm text-[#77777b]">
          <span className="h-px w-8 bg-[#d77c85]" />
          <span>
            Plan your route. Understand the conditions. Move forward.
          </span>
          <span className="h-px w-8 bg-[#d77c85]" />
        </div>

      </div>
    </section>
  );
}

export default HowItWorksSection;
