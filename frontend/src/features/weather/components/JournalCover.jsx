
import { Compass, ArrowRight } from "lucide-react";

export default function JournalCover({
  routeNumber = 1,
  routeName = "Weather Journey",
  origin = "Origin",
  destination = "Destination",
}) {
  return (
    <div
      className="relative flex min-h-[520px] w-full flex-col items-center justify-center overflow-hidden px-6 py-12 text-center sm:min-h-[600px]"
      style={{
        background:
          "linear-gradient(145deg, #00604C 0%, #005441 48%, #073D3B 100%)",
        color: "#F5EEDC",
      }}
    >
      {/* Decorative background details */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full"
        style={{
          border: "1px solid rgba(226,224,197,0.12)",
        }}
      />

      <div
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full"
        style={{
          border: "1px solid rgba(226,224,197,0.12)",
        }}
      />

      {/* Route identifier */}
      <div
        className="absolute left-7 top-7 text-[10px] font-semibold tracking-[0.3em] sm:left-10 sm:top-9"
        style={{ color: "#B6CDBD" }}
      >
        STORMROUTE
      </div>

      <div
        className="absolute right-7 top-7 text-[10px] tracking-[0.2em] sm:right-10 sm:top-9"
        style={{ color: "#B6CDBD" }}
      >
        ROUTE {String(routeNumber).padStart(2, "0")}
      </div>

      {/* Central emblem */}
      <div
        className="mb-9 flex h-24 w-24 items-center justify-center rounded-full"
        style={{
          border: "2px solid #E5E2CD",
          color: "#E5E2CD",
        }}
      >
        <Compass size={48} strokeWidth={1.1} />
      </div>

      {/* Main title */}
      <p
        className="mb-3 text-[10px] font-semibold tracking-[0.4em] sm:text-xs"
        style={{ color: "#B6CDBD" }}
      >
        YOUR WEATHER JOURNEY
      </p>

      <h1
        className="max-w-full break-words text-3xl font-semibold tracking-tight sm:text-4xl"
        style={{ color: "#F5EEDC" }}
      >
        {routeName}
      </h1>

      <div
        className="my-6 h-px w-16"
        style={{ background: "#D9B878" }}
      />

      {/* Journey endpoints */}
      <div className="flex max-w-full flex-col items-center gap-3">
        <span className="max-w-full break-words text-sm font-medium sm:text-base">
          {origin}
        </span>

        <ArrowRight
          size={19}
          strokeWidth={1.3}
          style={{
            color: "#D9B878",
            transform: "rotate(90deg)",
          }}
        />

        <span className="max-w-full break-words text-sm font-medium sm:text-base">
          {destination}
        </span>
      </div>

      {/* Bottom text */}
      <div className="absolute bottom-9 flex flex-col items-center gap-2">
        <p
          className="text-xs font-medium"
          style={{ color: "#B6CDBD" }}
        >
          TURN THE CORNER
        </p>

        <ArrowRight
          size={16}
          style={{
            color: "#D9B878",
            transform: "rotate(90deg)",
          }}
        />
      </div>

      {/* Inner border */}
      <div
        className="pointer-events-none absolute inset-[7px] rounded-md"
        style={{
          border: "1px solid rgba(229,226,205,0.16)",
        }}
      />
    </div>
  );
}
