import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CloudRain,
  MapPin,
  Navigation,
  ShieldCheck,
  Wind,
} from "lucide-react";
import TextRoll from "./TextRoll";
import { motion } from "framer-motion";
function RoutePreview() {
  return (
    <div className="relative mx-auto w-full max-w-[570px]">
      {/* <div className="absolute -right-5 -top-8 h-40 w-40 rounded-full bg-[#f09199]/25 blur-3xl" /> */}
      <div className="absolute -bottom-8 -left-8 h-44 w-44 rounded-full bg-[#b9d9df]/50 blur-3xl" />

      <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-[#edf6f5] p-4 shadow-[0_30px_90px_rgba(37,42,53,0.13)] sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#818994]">
              Route intelligence
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#252a35]">
              Journey overview
            </h3>
          </div>
          <span className="rounded-full border border-[#c6dfd7] bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#42816c]">
            Illustrative preview
          </span>
        </div>

        <div className="relative mt-5 h-[300px] overflow-hidden rounded-2xl bg-[#e2eeea]">
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "linear-gradient(35deg, transparent 47%, #c4d5cf 48%, #c4d5cf 49%, transparent 50%), linear-gradient(120deg, transparent 46%, #c4d5cf 47%, #c4d5cf 48%, transparent 49%)",
              backgroundSize: "95px 80px, 125px 110px",
            }}
          />

          <div className="absolute left-[12%] top-[18%] h-20 w-32 rounded-[50%] bg-[#d0e1d8]" />
          <div className="absolute bottom-[12%] right-[9%] h-24 w-36 rounded-[50%] bg-[#d0e1d8]" />
          <div className="absolute right-[12%] top-[13%] h-14 w-20 rounded-[50%] bg-[#d0e1d8]" />

          <motion.svg
            viewBox="0 0 500 300"
            className="absolute inset-0 h-full w-full"
            fill="none"
            aria-label="Illustrative route line connecting two locations"
            role="img"
          >
            {/* Route outline */}
            <path
              d="M75 235 C130 220 120 135 205 150 S310 230 365 125 S420 75 440 62"
              stroke="#fff"
              strokeWidth="13"
              strokeLinecap="round"
            />

            {/* Animated route */}
            <motion.path
              d="M75 235 C130 220 120 135 205 150 S310 230 365 125 S420 75 440 62"
              stroke="#e47f88"
              strokeWidth="5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: 2.5,
                ease: "easeInOut",
                delay: 0.4,
              }}
            />

            {/* Origin */}
            <circle
              cx="75"
              cy="235"
              r="10"
              fill="#252a35"
              stroke="white"
              strokeWidth="4"
            />

            {/* Destination */}
            <circle
              cx="440"
              cy="62"
              r="10"
              fill="#e47f88"
              stroke="white"
              strokeWidth="4"
            />

            {/* Checkpoints */}
            <circle
              cx="205"
              cy="150"
              r="7"
              fill="#fff"
              stroke="#e47f88"
              strokeWidth="3"
            />
            <circle
              cx="365"
              cy="125"
              r="7"
              fill="#fff"
              stroke="#e47f88"
              strokeWidth="3"
            />
          </motion.svg>

          <div className="absolute bottom-5 left-4 rounded-xl bg-white/90 px-3 py-2 shadow-lg backdrop-blur">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-[#9298a0]">
              Origin
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#252a35]">
              Starting point
            </p>
          </div>
          <div className="absolute right-4 top-4 rounded-xl bg-white/90 px-3 py-2 shadow-lg backdrop-blur">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-[#9298a0]">
              Destination
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#252a35]">
              Final stop
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-white/80 p-3">
            <Wind size={16} className="text-[#d17b83]" />
            <p className="mt-2 text-[10px] text-[#858b94]">Wind</p>
            <p className="text-sm font-bold text-[#252a35]">Monitored</p>
          </div>
          <div className="rounded-xl bg-white/80 p-3">
            <CloudRain size={16} className="text-[#779da7]" />
            <p className="mt-2 text-[10px] text-[#858b94]">Weather</p>
            <p className="text-sm font-bold text-[#252a35]">Forecast</p>
          </div>
          <div className="rounded-xl bg-white/80 p-3">
            <ShieldCheck size={16} className="text-[#568b75]" />
            <p className="mt-2 text-[10px] text-[#858b94]">Route</p>
            <p className="text-sm font-bold text-[#252a35]">Risk-aware</p>
          </div>
        </div>
      </div>

      <div className="absolute -left-5 top-1/3 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl sm:flex">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#fdf0ef] text-[#d77c84]">
          <Navigation size={17} />
        </span>
        <div>
          <p className="text-[10px] text-[#8a8e96]">Smarter decisions</p>
          <p className="text-xs font-bold text-[#252a35]">Before you depart</p>
        </div>
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden px-5 pb-20 pt-36 sm:px-8 sm:pt-40 lg:px-14 lg:pb-28 lg:pt-48"
    >
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-[#f09199]/10 blur-[100px]" />
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-[#dcebed]/70 blur-[100px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div className="max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e9dada] bg-white/65 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-[#e78b91]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#777b85]">
              A clearer way to plan every journey
            </span>
          </div>

          <h1 className="text-[clamp(3.4rem,7.5vw,6.7rem)] font-semibold leading-[0.98] tracking-[-0.075em] text-[#252a35]">
            Every mile.
            <br />
            <TextRoll className="font-serif font-normal italic text-[#df858d]">
              More certain.
            </TextRoll>
          </h1>

          <p className="mt-8 max-w-xl text-base leading-8 text-[#737681] sm:text-lg">
            Compare alternative truck routes, understand weather conditions at
            checkpoints, and assess journey risks before you hit the road. Make
            every route decision with a clearer picture of what's ahead.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="/journey"
              className="group inline-flex items-center justify-center gap-3 rounded-full border border-[#e9cbd0] bg-[#fff0ef] px-7 py-4 text-sm font-semibold text-[#252a35] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#fce2e3] hover:shadow-[0_8px_24px_rgba(228,127,136,0.18)] active:translate-y-0"
            >
              Discover smarter routing
              <ArrowUpRight
                size={17}
                className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dedbd2] px-7 py-4 text-sm font-semibold text-[#454954] transition hover:border-[#e49aa0] hover:bg-white/60"
            >
              See how it works
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-[#e8e2d8] pt-7">
            <div className="flex items-center gap-2 text-xs font-medium text-[#777b85]">
              <ShieldCheck size={16} className="text-[#648e7c]" />
              Weather-aware planning
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#777b85]">
              <MapPin size={16} className="text-[#d9858c]" />
              Route alternatives
            </div>
          </div>
        </div>

        <RoutePreview />
      </div>

      <a
        href="#features"
        className="relative mx-auto mt-20 flex w-fit items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#96969b]"
      >
        Scroll to explore
        <ArrowDown size={14} />
      </a>
    </section>
  );
}

export default HeroSection;
