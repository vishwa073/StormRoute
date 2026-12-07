
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { label: "Intelligence", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "About", href: "#about" },
  ];

  return (
    <header className="absolute inset-x-0 top-0 z-50 px-5 pt-6 sm:px-8 lg:px-14">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/70 bg-[#fffdf5]/80 px-5 py-3 shadow-[0_8px_35px_rgba(37,42,53,0.05)] backdrop-blur-xl">

        {/* Logo */}
        <a
          href="#home"
          className="group flex items-center gap-3"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#252a35] text-lg font-black text-[#f8f4e6] transition-all duration-300 group-hover:rotate-[-8deg] group-hover:bg-[#e47f88]">
            S
          </span>

          <span className="text-lg font-bold tracking-tight">
            storm<span className="text-[#e47f88]">route</span>
          </span>
        </a>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-sm font-medium text-[#656873] transition-colors duration-300 hover:text-[#e47f88] after:absolute after:-bottom-2 after:left-0 after:h-[2px] after:w-0 after:rounded-full after:bg-[#e47f88] after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <a
          href="/journey"
          className="hidden items-center gap-2 rounded-full border border-[#e9cbd0] bg-[#fff8f5] px-5 py-3 text-sm font-semibold text-[#252a35] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#e47f88] hover:bg-[#fcebed] hover:shadow-[0_6px_18px_rgba(228,127,136,0.18)] active:translate-y-0 md:flex"
        >
          Plan your journey
          <ArrowUpRight
            size={16}
            className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </a>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-full p-2 text-[#252a35] transition-all duration-300 hover:bg-[#fcebed] hover:text-[#e47f88] active:scale-90 md:hidden"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="mx-5 mt-3 rounded-3xl border border-white/70 bg-[#fffdf5] p-5 shadow-xl md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-medium text-[#414858] transition-all duration-200 hover:bg-[#fcebed] hover:pl-5 hover:text-[#e47f88]"
              >
                {link.label}
              </a>
            ))}

            <a
              href="/journey"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-full border border-[#e9cbd0] bg-[#fff8f5] px-5 py-3 text-center text-sm font-semibold text-[#252a35] transition-all duration-300 hover:border-[#e47f88] hover:bg-[#fcebed] hover:shadow-md active:scale-[0.98]"
            >
              Plan your journey
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
