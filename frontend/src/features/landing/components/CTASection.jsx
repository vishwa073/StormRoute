
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Route,
  CloudRain,
  ShieldCheck,
} from "lucide-react";

function CTASection() {
  return (
    <section className="bg-[#f8f4e6] px-6 py-20 md:px-12 lg:px-20">
      <div className="group relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#f09199] px-7 py-16 text-center md:px-16 md:py-24">

        <div className="relative z-10 mx-auto max-w-4xl">

          {/* Section label */}
          <p className="mb-7 text-xs font-semibold uppercase tracking-[0.22em] text-[#50343a]">
            Your next journey starts here
          </p>

          {/* Main heading */}
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="text-4xl font-semibold leading-[1.05] tracking-tight text-[#252a35] md:text-6xl lg:text-7xl"
          >
            Know the route.
            <span className="block text-[#fff8ef]">
              Understand what lies ahead.
            </span>
          </motion.h2>

          {/* Description */}
          <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-[#50343a] md:text-lg">
            Compare alternative truck routes, explore checkpoint
            weather forecasts, and understand journey risks
            before making your decision.
          </p>

          {/* Primary CTA */}
          <motion.a
            href="/journey"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            className="group/cta mt-10 inline-flex items-center gap-3 rounded-full border border-white/70 bg-[#fff8ef] px-8 py-4 text-sm font-semibold text-[#252a35] shadow-[0_5px_18px_rgba(80,52,58,0.08)] transition-all duration-300 hover:border-white hover:bg-white hover:shadow-[0_10px_28px_rgba(80,52,58,0.16)]"
          >
            Plan your journey

            <ArrowUpRight
              size={18}
              className="transition-transform duration-300 group-hover/cta:translate-x-1 group-hover/cta:-translate-y-1"
            />
          </motion.a>

          {/* Product capabilities */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-9 gap-y-5 text-sm font-medium text-[#50343a]">

            <span className="flex items-center gap-2 transition-transform duration-300 hover:-translate-y-1">
              <Route size={17} />
              Alternative routes
            </span>

            <span className="flex items-center gap-2 transition-transform duration-300 hover:-translate-y-1">
              <CloudRain size={17} />
              Weather intelligence
            </span>

            <span className="flex items-center gap-2 transition-transform duration-300 hover:-translate-y-1">
              <ShieldCheck size={17} />
              Journey risk insights
            </span>

          </div>
        </div>

        {/* Decorative route-inspired circles */}
        <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full border border-[#252a35]/10 transition-transform duration-700 group-hover:scale-110" />

        <div className="pointer-events-none absolute -left-10 -top-14 h-52 w-52 rounded-full border border-[#252a35]/10" />

        <div className="pointer-events-none absolute -bottom-36 -right-20 h-96 w-96 rounded-full border border-white/25 transition-transform duration-700 group-hover:scale-110" />

        <div className="pointer-events-none absolute -bottom-24 -right-8 h-72 w-72 rounded-full border border-white/25" />

      </div>
    </section>
  );
}

export default CTASection;
