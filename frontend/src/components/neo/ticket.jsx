"use client";;
import * as React from "react";
import { IconPlane, IconRotate360, IconScissors } from "@tabler/icons-react";

import { cn } from "@/lib/utils";

import { useLookColors, useSlotColors } from "./chart-card";
import { encodeQr } from "./qr-code-button";

const LABELS = {
  card: "Ticket",
  boarding: "Boarding pass",
  event: "Admit one",
  tear: "Tear off stub",
  tearHint: "Or swipe the stub sideways along the tear line.",
  stampBoarding: "Boarded",
  stampEvent: "Admitted",
  tornAnnounce: "Stub torn off. The ticket is marked used.",
  scan: "Scan at the gate",
  enter: "Or enter this code",
  code: (value) => `Ticket code ${value}`,
  showBack: "Show back",
  showFront: "Show front",
  backShown: "Back of the ticket shown",
  frontShown: "Front of the ticket shown",
};

/* ------------------------------------------------------------------------ */
/* 3D stage                                                                  */
/* ------------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.34, 1.32, 0.64, 1)";
const INTERACTIVE = "a,button,input,textarea,label,[role=button],[tabindex]";
const ring =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[color:var(--n-focus)]";

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Tilts toward a mouse or pen over the ticket, or a finger pressed on it. */
function useTilt(max, enabled) {
  const [tilt, setTilt] = React.useState({ x: 0, y: 0, on: false });
  const frame = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);
  React.useEffect(() => {
    if (!enabled) {
      cancelAnimationFrame(frame.current);
      setTilt({ x: 0, y: 0, on: false });
    }
  }, [enabled]);
  const aim = (event) => {
    if (!enabled) return;
    if (event.pointerType === "touch" && event.type !== "pointerdown" && !(event.buttons & 1)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) - 0.5;
    const py = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)) - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setTilt({ x: -py * 2 * max, y: px * 2 * max, on: true }));
  };
  const rest = () => {
    cancelAnimationFrame(frame.current);
    setTilt({ x: 0, y: 0, on: false });
  };
  return {
    tilt,
    bind: {
      onPointerEnter: aim,
      onPointerMove: aim,
      onPointerDown: aim,
      onPointerLeave: rest,
      onPointerCancel: rest,
      onPointerUp: (event) => {
        if (event.pointerType === "touch") rest();
      },
    },
  };
}

/** True for the length of a turn, so the turn keeps its own timing while the tilt follows fast. */
function useTurning(flipped) {
  const [turning, setTurning] = React.useState(false);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setTurning(true);
    const timer = window.setTimeout(() => setTurning(false), 340);
    return () => window.clearTimeout(timer);
  }, [flipped]);
  return turning;
}

function bodyStyle(tilt, flipped, turning, reduced) {
  if (reduced) return { display: "grid" };
  return {
    display: "grid",
    transformStyle: "preserve-3d",
    transform: `rotateX(${tilt.x.toFixed(2)}deg) rotateY(${(tilt.y + (flipped ? 180 : 0)).toFixed(2)}deg)`,
    transition: turning ? `transform 320ms ${SPRING}` : tilt.on ? "transform 120ms ease-out" : `transform 300ms ${SPRING}`,
  };
}

function faceStyle(back, shown, reduced) {
  if (reduced) return { gridArea: "1 / 1", visibility: shown ? "visible" : "hidden" };
  return {
    gridArea: "1 / 1",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    transform: back ? "rotateY(180deg) translateZ(0.1px)" : "translateZ(0.1px)",
  };
}

/** The side tipped away darkens a little, as it would under a ceiling light. No highlight, no glow. */
function Shade({
  tilt,
  back,
  max
}) {
  const strength = Math.min(1, Math.hypot(tilt.x, tilt.y) / max) * 0.12;
  const angle = (Math.atan2(back ? -tilt.y : tilt.y, tilt.x) * 180) / Math.PI;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] transition-[background] duration-150 motion-reduce:hidden"
      style={{ background: `linear-gradient(${angle.toFixed(1)}deg, transparent 35%, rgb(0 0 0 / ${strength.toFixed(3)}))` }}
    />
  );
}

/* ------------------------------------------------------------------------ */
/* Ticket                                                                    */
/* ------------------------------------------------------------------------ */

const slot = (color) => color.replace(/^var\((--prism-[a-z]+)\)$/, "var($1, var(--color-foreground))");

function useTones(look, accent) {
  const colors = useLookColors(look, accent);
  const inColour = useSlotColors(look) || look !== "plain";
  const main = inColour ? slot(colors.main) : "var(--color-foreground)";
  const ground = look === "solid" ? `color-mix(in oklab, ${colors.accent} 50%, #0b1220)` : "var(--color-card)";
  const text = look === "solid" ? "#ffffff" : "var(--color-foreground)";
  return {
    "--n-main": main,
    "--n-ground": ground,

    // The paper is the card tinted with the accent, so it stands off the card it sits on.
    "--n-paper": `color-mix(in oklab, ${main} ${look === "solid" ? 14 : 9}%, ${ground})`,

    "--n-text": text,

    // Codes, the route and the stamp: the accent pulled toward the text colour so it reads on the paper.
    "--n-mark": look === "solid" ? "#ffffff" : `color-mix(in oklab, ${main} 62%, ${text})`,

    "--n-perf": `color-mix(in oklab, ${text} 34%, transparent)`,
    "--n-edge": `color-mix(in oklab, ${text} 12%, transparent)`,
    "--n-line": look === "solid" ? "rgb(255 255 255 / 0.4)" : "color-mix(in oklab, var(--color-foreground) 22%, transparent)",
    "--n-hover": look === "solid" ? `color-mix(in oklab, ${ground} 86%, #ffffff)` : "color-mix(in oklab, var(--color-foreground) 7%, var(--color-card))",
    "--n-focus": look === "solid" ? "#ffffff" : main
  };
}

const styles = `
@keyframes neo-ticket-stamp {
  0% { opacity: 0; transform: rotate(-10deg) scale(1.9); }
  65% { opacity: 1; transform: rotate(-10deg) scale(0.93); }
  100% { transform: rotate(-10deg) scale(1); }
}
@keyframes neo-ticket-thud { 0%, 100% { transform: none; } 40% { transform: translateY(2px) scale(0.995); } }
@media (prefers-reduced-motion: reduce) {
  [data-slot="ticket"] [data-motion] { animation: none !important; transition: none !important; }
}
`;

const NOTCH = 11;
const notch = (y) => `radial-gradient(circle at 0 ${y}, transparent ${NOTCH}px, #000 ${NOTCH + 0.5}px)`;
const notchRight = (y) => `radial-gradient(circle at 100% ${y}, transparent ${NOTCH}px, #000 ${NOTCH + 0.5}px)`;
function masked(y) {
  const image = `${notch(y)}, ${notchRight(y)}`;
  return { maskImage: image, WebkitMaskImage: image, maskComposite: "intersect", WebkitMaskComposite: "source-in" };
}

function Code({
  value,
  size,
  label
}) {
  const grid = React.useMemo(() => encodeQr(value, "M"), [value]);
  if (!grid) return null;
  const n = grid.length + 8;
  let d = "";
  grid.forEach((row, y) => row.forEach((dark, x) => dark && (d += `M${x + 4} ${y + 4}h1v1h-1z`)));
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" role="img" aria-label={label} className="block rounded-lg">
      <rect width={n} height={n} fill="#ffffff" />
      <path d={d} fill="#0b1220" />
    </svg>
  );
}

function Rows({
  rows,
  cols
}) {
  return (
    <dl className={cn("m-0 grid gap-x-3 gap-y-2.5", cols === 3 ? "grid-cols-3" : "grid-cols-2")}>
      {rows.map((row) => (
        <div key={row.label} className="grid min-w-0 gap-0.5">
          <dt className="text-[10px] font-semibold tracking-[0.1em] uppercase leading-4">{row.label}</dt>
          <dd className="m-0 truncate text-[15px] font-semibold tabular-nums leading-5">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Ticket({
  kind = "boarding",
  issuer,
  from,
  to,
  title,
  subtitle,
  rows = [],
  stubRows = [],
  code,
  shortCode,
  notes,
  torn: tornProp,
  defaultTorn = false,
  onTornChange,
  tearable = true,
  stamp,
  flipped: flippedProp,
  defaultFlipped = false,
  onFlippedChange,
  tilt: tiltOn = true,
  showControls = true,
  labels: labelsProp,
  look = "vivid",
  accent = "var(--color-chart-1)",
  className,
  style,
  ...props
}) {
  const labels = { ...LABELS, ...labelsProp };
  const tones = useTones(look, accent);
  const reduced = useReducedMotion();
  const hintId = `${React.useId()}-hint`;
  const [ownFlip, setOwnFlip] = React.useState(defaultFlipped);
  const flipped = flippedProp ?? ownFlip;
  const [ownTorn, setOwnTorn] = React.useState(defaultTorn);
  const torn = tornProp ?? ownTorn;
  const [drag, setDrag] = React.useState(null);
  const [direction, setDirection] = React.useState(1);
  const turning = useTurning(flipped);
  const { tilt, bind } = useTilt(8, tiltOn && !reduced && drag === null);
  const [announce, setAnnounce] = React.useState("");
  const down = React.useRef(null);
  const dragStart = React.useRef(null);
  const flipRef = React.useRef(null);
  const mainRef = React.useRef(null);
  const stubRef = React.useRef(null);
  const [tear, setTear] = React.useState(0);
  // The stamp thumps only when the stub comes off here, not when a ticket starts used.
  const [thump, setThump] = React.useState(false);

  React.useLayoutEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const measure = () => setTear(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const setFlipped = (next) => {
    if (flippedProp === undefined) setOwnFlip(next);
    onFlippedChange?.(next);
    setAnnounce(next ? labels.backShown : labels.frontShown);
  };

  const tearOff = (dir) => {
    if (torn) return;
    setDirection(dir);
    setThump(true);
    if (tornProp === undefined) setOwnTorn(true);
    onTornChange?.(true);
    setAnnounce(labels.tornAnnounce);
  };

  const prevTorn = React.useRef(torn);
  React.useEffect(() => {
    if (torn && !prevTorn.current) setThump(true);
    prevTorn.current = torn;
  }, [torn]);

  const stubWidth = () => stubRef.current?.offsetWidth ?? 300;
  const stubStyle = (() => {
    const base = masked("0px");
    if (torn) {
      return {
        ...base,
        transformOrigin: direction > 0 ? "0 0" : "100% 0",
        transform: `translate(${direction * 112}%, 28px) rotate(${direction * 16}deg)`,
        opacity: 0,
        visibility: "hidden",
        transition: reduced ? "none" : "transform 320ms cubic-bezier(0.5, 0, 0.75, 0), opacity 320ms ease-in, visibility 0s linear 320ms",
      };
    }
    if (drag !== null) {
      const turn = (drag / stubWidth()) * 14;
      return { ...base, transformOrigin: drag > 0 ? "0 0" : "100% 0", transform: `translateX(${drag.toFixed(1)}px) rotate(${turn.toFixed(2)}deg)`, transition: "none" };
    }
    return { ...base, transform: "none", transition: reduced ? "none" : `transform 260ms ${SPRING}, opacity 200ms ease-out` };
  })();

  const stampWord = stamp ?? (kind === "boarding" ? labels.stampBoarding : labels.stampEvent);
  const tearY = tear ? `${tear}px` : "62%";

  return (
    <div
      data-slot="ticket"
      data-state={torn ? "used" : "valid"}
      {...props}
      className={cn("grid w-full max-w-[560px] min-w-[280px] justify-items-center gap-3", className)}
      style={{ ...tones, ...style }}
    >
      <style>{styles}</style>
      <div
        role="group"
        aria-label={torn ? `${labels.card}, ${stampWord}` : labels.card}
        data-slot="ticket-stage"
        {...bind}
        onPointerDown={(event) => {
          down.current = [event.clientX, event.clientY];
          bind.onPointerDown(event);
        }}
        onClick={(event) => {
          if ((event.target).closest(INTERACTIVE)) return;
          const start = down.current;
          if (start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 10) return;
          setFlipped(!flipped);
        }}
        className="relative w-full cursor-pointer select-none text-[color:var(--n-text)] [-webkit-tap-highlight-color:transparent]"
        style={{ perspective: 1200, touchAction: "pan-y" }}
      >
        <div data-slot="ticket-body" style={bodyStyle(tilt, flipped, turning, reduced)}>
          {/* Front: the main part and the stub */}
          <div data-slot="ticket-front" aria-hidden={flipped} inert={flipped} className="relative flex flex-col" style={faceStyle(false, !flipped, reduced)}>
            <div
              ref={mainRef}
              data-slot="ticket-main"
              data-motion=""
              className="relative flex-1 rounded-t-3xl bg-[var(--n-paper)] p-5 pb-4 shadow-[inset_0_0_0_1px_var(--n-edge)]"
              style={{ ...masked("100%"), animation: thump && torn ? "neo-ticket-thud 220ms ease-out 140ms" : undefined }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-sm font-semibold tracking-tight leading-5">{issuer}</span>
                <span className="shrink-0 text-[11px] font-semibold tracking-[0.1em] uppercase leading-4">{kind === "boarding" ? labels.boarding : labels.event}</span>
              </div>

              {kind === "boarding" && from && to ? (
                <div data-slot="ticket-route" className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2">
                  <div className="grid min-w-0">
                    <span className="text-[32px] font-bold tracking-tight text-[color:var(--n-mark)] leading-none">{from.code}</span>
                    <span className="mt-1 max-w-[9ch] truncate text-xs font-medium leading-4">{from.name}</span>
                    {from.time ? <span className="text-[15px] font-semibold tabular-nums leading-5">{from.time}</span> : null}
                  </div>
                  <svg viewBox="0 0 120 36" aria-hidden="true" className="mt-1 h-9 w-full overflow-visible" fill="none">
                    <path d="M6 30 Q60 -6 114 30" stroke="var(--n-mark)" strokeWidth="1.6" strokeDasharray="3 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    <circle cx="6" cy="30" r="3" fill="var(--n-mark)" />
                    <circle cx="114" cy="30" r="3" fill="none" stroke="var(--n-mark)" strokeWidth="1.6" />
                  </svg>
                  <div className="grid min-w-0 justify-items-end text-right">
                    <span className="text-[32px] font-bold tracking-tight text-[color:var(--n-mark)] leading-none">{to.code}</span>
                    <span className="mt-1 max-w-[9ch] truncate text-xs font-medium leading-4">{to.name}</span>
                    {to.time ? <span className="text-[15px] font-semibold tabular-nums leading-5">{to.time}</span> : null}
                  </div>
                  <span aria-hidden="true" className="pointer-events-none col-start-2 row-start-1 mt-[7px] justify-self-center text-[color:var(--n-mark)]">
                    <IconPlane size={18} stroke={1.8} style={{ transform: "rotate(90deg)" }} />
                  </span>
                </div>
              ) : null}

              {title ? <p className="m-0 mt-4 text-[22px] font-semibold tracking-tight text-pretty text-[color:var(--n-mark)] leading-7">{title}</p> : null}
              {subtitle ? <p className={cn("m-0 text-sm font-medium leading-5", title ? "mt-1" : "mt-3")}>{subtitle}</p> : null}

              {rows.length ? (
                <div className="mt-4">
                  <Rows rows={rows} cols={3} />
                </div>
              ) : null}

              {torn ? (
                <span
                  data-slot="ticket-stamp"
                  data-motion=""
                  className="absolute top-[44%] right-5 z-[1] rounded-md border-[3px] border-[color:var(--n-mark)] bg-[var(--n-paper)] px-2.5 py-0.5 text-[13px] font-bold tracking-[0.16em] text-[color:var(--n-mark)] uppercase leading-5"
                  style={{ transform: "rotate(-10deg)", animation: thump ? "neo-ticket-stamp 240ms cubic-bezier(0.2, 0.8, 0.2, 1) 120ms both" : undefined }}
                >
                  {stampWord}
                </span>
              ) : null}
              {reduced ? null : <Shade tilt={tilt} back={false} max={8} />}
            </div>

            <div
              ref={stubRef}
              data-slot="ticket-stub"
              data-state={torn ? "torn" : drag !== null ? "dragging" : "attached"}
              data-motion=""
              aria-hidden={torn || undefined}
              inert={torn}
              onPointerDown={(event) => {
                if (!tearable || torn || event.button !== 0 || (event.target).closest(INTERACTIVE)) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                dragStart.current = event.clientX;
              }}
              onPointerMove={(event) => {
                if (dragStart.current === null) return;
                const dx = event.clientX - dragStart.current;
                if (drag !== null || Math.abs(dx) > 4) setDrag(dx);
              }}
              onPointerUp={(event) => {
                if (dragStart.current === null) return;
                const dx = event.clientX - dragStart.current;
                dragStart.current = null;
                setDrag(null);
                if (Math.abs(dx) > stubWidth() * 0.35) tearOff(dx > 0 ? 1 : -1);
              }}
              onPointerCancel={() => {
                dragStart.current = null;
                setDrag(null);
              }}
              className={cn(
                "relative rounded-b-3xl bg-[var(--n-paper)] px-5 pt-4 pb-5 shadow-[inset_0_0_0_1px_var(--n-edge)]",
                tearable && !torn && "cursor-grab active:cursor-grabbing",
              )}
              style={stubStyle}
            >
              <span aria-hidden="true" className={cn("absolute top-0 right-[16px] border-t-2 border-dashed border-[color:var(--n-perf)]", tearable ? "left-[38px]" : "left-[16px]")} />
              {tearable ? <IconScissors aria-hidden="true" size={14} stroke={1.8} className="absolute top-[-4px] left-[18px] text-[color:var(--n-text)]" /> : null}
              <div className="flex items-center gap-4">
                <span className="shrink-0 rounded-lg bg-white p-1">
                  <Code value={code} size={84} label={labels.code(code)} />
                </span>
                <div className="grid min-w-0 flex-1 gap-2.5">
                  {stubRows.length ? <Rows rows={stubRows} cols={2} /> : null}
                  {shortCode ? (
                    <span className="grid gap-0.5">
                      <span className="text-[10px] font-semibold tracking-[0.1em] uppercase leading-4">{labels.enter}</span>
                      <span className="font-mono text-[15px] font-semibold tracking-[0.1em] leading-5">{shortCode}</span>
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Back: the code large, and the notes */}
          <div
            data-slot="ticket-back"
            aria-hidden={!flipped}
            inert={!flipped}
            className="relative flex flex-col items-center rounded-3xl bg-[var(--n-paper)] p-5 text-center shadow-[inset_0_0_0_1px_var(--n-edge)]"
            style={{ ...faceStyle(true, flipped, reduced), ...masked(tearY) }}
          >
            <span className="text-[11px] font-semibold tracking-[0.1em] uppercase leading-4">{torn ? stampWord : labels.scan}</span>
            <span className="mt-3 rounded-xl bg-white p-1.5">
              <Code value={code} size={164} label={labels.code(code)} />
            </span>
            {shortCode ? <span className="mt-3 font-mono text-xl font-semibold tracking-[0.12em] leading-7">{shortCode}</span> : null}
            {notes ? <div className="mt-auto pt-4 text-[13px] font-medium text-pretty leading-5">{notes}</div> : null}
            {reduced ? null : <Shade tilt={tilt} back max={8} />}
          </div>
        </div>
      </div>

      {showControls ? (
        <div data-slot="ticket-controls" className="flex flex-wrap justify-center gap-2">
          <button
            ref={flipRef}
            type="button"
            data-slot="ticket-flip"
            onClick={() => setFlipped(!flipped)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-(--radius-pill) border border-[var(--n-line)] bg-[var(--n-ground)] px-4 text-sm font-medium text-[color:var(--n-text)] transition-colors hover:bg-[var(--n-hover)] motion-reduce:transition-none",
              ring,
            )}
          >
            <IconRotate360 aria-hidden="true" size={18} stroke={1.8} />
            {flipped ? labels.showFront : labels.showBack}
          </button>
          {tearable && !torn ? (
            <button
              type="button"
              data-slot="ticket-tear"
              aria-describedby={hintId}
              onClick={() => {
                if (flipped) setFlipped(false);
                tearOff(1);
                // This button leaves with the stub, so focus moves to the one beside it.
                flipRef.current?.focus({ preventScroll: true });
              }}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-(--radius-pill) border border-[var(--n-line)] bg-[var(--n-ground)] px-4 text-sm font-medium text-[color:var(--n-text)] transition-colors hover:bg-[var(--n-hover)] motion-reduce:transition-none",
                ring,
              )}
            >
              <IconScissors aria-hidden="true" size={18} stroke={1.8} />
              {labels.tear}
              <span id={hintId} className="sr-only">
                {labels.tearHint}
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {announce}
      </span>
    </div>
  );
}

export { Ticket };
