
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

function FeatureVisual({ feature }) {
  const ActiveIcon = feature.icon;

  return (
    <div className="relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-3xl border border-[#e8e1d4] bg-[#fffdf5] p-7 md:min-h-[480px] md:p-10">

      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#e47f88]/15" />
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[#e47f88]/15" />

      <AnimatePresence mode="wait">
        <motion.div
          key={feature.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="relative z-10 flex flex-1 flex-col justify-between"
        >
          <div>
            {/* Feature identity */}
            <div className="flex items-center justify-between">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[#fcebed] text-[#d77c85]">
                <ActiveIcon size={23} />
              </div>

              <span className="font-mono text-sm tracking-widest text-[#b8a9a0]">
                {feature.number} / 04
              </span>
            </div>

            <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b47b7d]">
              StormRoute intelligence
            </p>

            <h3 className="mt-4 max-w-lg text-3xl font-semibold leading-tight tracking-tight text-[#252a35] md:text-4xl">
              {feature.visualTitle}
            </h3>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#77777b] md:text-base">
              {feature.visualDescription}
            </p>
          </div>

          {/* Capability details */}
          <div className="mt-12 border-t border-[#e9e2d8] pt-6">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#85858a]">
                What this covers
              </span>

              <span className="text-xs text-[#b47b7d]">
                {feature.detail}
              </span>
            </div>

            <div className="space-y-4">
              {feature.metrics.map((item, index) => {
                const ItemIcon = item.icon;

                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.25,
                      delay: index * 0.07,
                    }}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <ItemIcon
                        size={17}
                        className="shrink-0 text-[#d77c85]"
                      />

                      <span className="text-sm text-[#656873]">
                        {item.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-right">
                      <span className="text-sm font-semibold text-[#252a35]">
                        {item.value}
                      </span>
                      <CheckCircle2
                        size={15}
                        className="shrink-0 text-[#88a18c]"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-[#e9e2d8] pt-5">
            <span className="text-xs font-medium text-[#99949a]">
              Designed around your journey
            </span>

            <span className="flex items-center gap-1 text-xs font-semibold text-[#d77c85]">
              {feature.title}
              <ArrowUpRight size={14} />
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default FeatureVisual;
