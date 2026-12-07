
function FeatureCard({ feature, isActive, onClick }) {
  const Icon = feature.icon;

  return (
    <button
      onClick={onClick}
      aria-pressed={isActive}
      className={`group w-full border-t border-[#ded9cd] py-6 text-left transition-all duration-300 ${
        isActive ? "opacity-100" : "opacity-60 hover:opacity-100"
      }`}
    >
      <div className="flex items-start gap-4">
        <span className="pt-1 text-xs font-medium text-[#d77c85]">
          {feature.number}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold text-[#252a35]">
              {feature.title}
            </h3>

            <Icon
              size={19}
              className={isActive ? "text-[#d77c85]" : "text-[#77777b]"}
            />
          </div>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#77777b]">
            {feature.description}
          </p>

          <p className="mt-3 text-xs font-medium tracking-wide text-[#b47b7d]">
            {feature.detail}
          </p>
        </div>
      </div>
    </button>
  );
}

export default FeatureCard;
