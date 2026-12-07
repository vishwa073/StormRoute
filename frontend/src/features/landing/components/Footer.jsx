
import { ArrowUpRight, Route } from "lucide-react";

function Footer() {
  const exploreLinks = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Plan a journey", href: "/journey" },
  ];

  const platformFeatures = [
    "Weather intelligence",
    "Alternative routes",
    "Load-aware risk analysis",
    "Journey forecasts",
  ];

  return (
    <footer
      id="about"
      className="bg-[#252a35] px-6 pb-8 pt-16 text-[#f8f4e6] md:px-12 lg:px-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* Main footer */}
        <div className="grid gap-12 border-b border-white/15 pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">

          {/* Brand */}
          <div className="max-w-sm">
            <a
              href="#top"
              className="group mb-5 inline-flex items-center gap-3"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#f09199] text-[#252a35] transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
                <Route size={22} />
              </span>

              <span className="text-2xl font-semibold tracking-tight transition-colors duration-300 group-hover:text-[#f09199]">
                StormRoute
              </span>
            </a>

            <p className="max-w-xs text-sm leading-7 text-[#f8f4e6]/65">
              Weather-aware route planning that helps you make better
              decisions before every mile.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-[#f09199]">
              Explore
            </h3>

            <ul className="space-y-4 text-sm text-[#f8f4e6]/70">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center gap-1 transition-all duration-300 hover:translate-x-1 hover:text-[#f09199]"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-[#f09199]">
              Platform
            </h3>

            <ul className="space-y-4 text-sm text-[#f8f4e6]/70">
              {platformFeatures.map((feature) => (
                <li
                  key={feature}
                  className="transition-colors duration-300 hover:text-white"
                >
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-5 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[#f8f4e6]/50">
            © {new Date().getFullYear()} StormRoute. All rights reserved.
          </p>

          <a
            href="#top"
            className="group inline-flex items-center gap-2 text-sm text-[#f8f4e6]/70 transition-colors duration-300 hover:text-[#f09199]"
          >
            Back to top

            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </a>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
