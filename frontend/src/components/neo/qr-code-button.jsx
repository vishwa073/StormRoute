"use client";;
import * as React from "react";
import { IconCheck, IconDownload, IconQrcode, IconX } from "@tabler/icons-react";

import { cn } from "@/lib/utils";

import { deepFill, lightInkOn, useLookColors, useSlotColors } from "./chart-card";
import { CopyButton } from "./copy-button";

/* ------------------------------------------------------------------------ */
/* QR encoder (ISO/IEC 18004, byte mode)                                     */
/* ------------------------------------------------------------------------ */

// Index 0 is unused so the tables read by version number.
const ECC_PER_BLOCK = {
  L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};
const BLOCKS = {
  L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};
const FORMAT_LEVEL = { L: 1, M: 0, Q: 3, H: 2 };

/** Modules left for data and error correction once the fixed patterns are drawn. */
function rawModules(version) {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    result -= (25 * align - 10) * align - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

function dataCodewords(version, level) {
  return Math.floor(rawModules(version) / 8) - ECC_PER_BLOCK[level][version] * BLOCKS[level][version];
}

/** Multiplication in GF(2^8) over the QR polynomial 0x11d. */
function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ result.shift();
    result.push(0);
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], factor);
  }
  return result;
}

function alignmentCentres(version) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const result = [6];
  for (let i = 0, pos = version * 4 + 17 - 7; i < count - 1; i++, pos -= step) result.splice(1, 0, pos);
  return result;
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function penalty(grid) {
  const n = grid.length;
  let score = 0;
  const lines = [];
  for (let a = 0; a < n; a++) {
    lines.push(grid[a]);
    lines.push(grid.map((row) => row[a]));
  }
  const finder = [true, false, true, true, true, false, true];
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i < n; i++) {
      if (line[i] === line[i - 1]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else run = 1;
    }
    // A finder-like 1:1:3:1:1 run with four light modules on either side.
    const padded = [false, false, false, false, ...line, false, false, false, false];
    for (let i = 4; i <= n - 3; i++) {
      if (!finder.every((v, k) => padded[i + k] === v)) continue;
      const before = padded.slice(i - 4, i).every((v) => !v);
      const after = padded.slice(i + 7, i + 11).every((v) => !v);
      if (before || after) score += 40;
    }
  }
  let dark = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (grid[y][x]) dark++;
      if (y < n - 1 && x < n - 1) {
        const c = grid[y][x];
        if (c === grid[y][x + 1] && c === grid[y + 1][x] && c === grid[y + 1][x + 1]) score += 3;
      }
    }
  }
  const total = n * n;
  score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  return score;
}

/**
 * Encodes text as a QR code in byte mode (UTF-8), picking the smallest version that fits and the
 * mask with the lowest penalty. Returns rows of modules, true for dark, or null when the text is
 * too long for version 40 at this level.
 */
export function encodeQr(text, level = "M") {
  const bytes = Array.from(new TextEncoder().encode(text));
  let version = 1;
  for (; version <= 40; version++) {
    const countBits = version < 10 ? 8 : 16;
    if (4 + countBits + bytes.length * 8 <= dataCodewords(version, level) * 8) break;
  }
  if (version > 40) return null;

  // Data bits: mode, count, bytes, terminator, then pad bytes.
  const bits = [];
  const put = (value, length) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  put(0b0100, 4);
  put(bytes.length, version < 10 ? 8 : 16);
  for (const b of bytes) put(b, 8);
  const capacity = dataCodewords(version, level) * 8;
  put(0, Math.min(4, capacity - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((acc, b) => (acc << 1) | b, 0));

  // Split into blocks, add Reed-Solomon codewords, interleave.
  const blockCount = BLOCKS[level][version];
  const eccLength = ECC_PER_BLOCK[level][version];
  const rawCodewords = Math.floor(rawModules(version) / 8);
  const shortBlocks = blockCount - (rawCodewords % blockCount);
  const shortLength = Math.floor(rawCodewords / blockCount);
  const divisor = rsDivisor(eccLength);
  const blocks = [];
  for (let i = 0, k = 0; i < blockCount; i++) {
    const length = shortLength - eccLength + (i < shortBlocks ? 0 : 1);
    const chunk = data.slice(k, k + length);
    k += length;
    const ecc = rsRemainder(chunk, divisor);
    if (i < shortBlocks) chunk.push(0);
    blocks.push([...chunk, ...ecc]);
  }
  const codewords = [];
  for (let i = 0; i < blocks[0].length; i++) {
    blocks.forEach((block, j) => {
      if (i !== shortLength - eccLength || j >= shortBlocks) codewords.push(block[i]);
    });
  }

  // Fixed patterns.
  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => new Array(size).fill(false));
  const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, dark) => {
    grid[y][x] = dark;
    fixed[y][x] = true;
  };
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, ring !== 2 && ring !== 4);
      }
    }
  }
  const centres = alignmentCentres(version);
  const last = centres.length - 1;
  centres.forEach((cx, i) => {
    centres.forEach((cy, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    });
  });
  const drawFormat = (mask) => {
    const word = (FORMAT_LEVEL[level] << 3) | mask;
    let rem = word;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const format = ((word << 10) | rem) ^ 0x5412;
    const bit = (i) => ((format >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  drawFormat(0);
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const word = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((word >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, dark);
      set(b, a, dark);
    }
  }

  // Codewords in the zigzag, two columns at a time from the bottom right.
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!fixed[y][x] && i < codewords.length * 8) {
          grid[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
    }
  }

  const applyMask = (mask) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[mask](x, y)) grid[y][x] = !grid[y][x];
    }
  };
  let best = 0;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask);
    drawFormat(mask);
    const score = penalty(grid);
    if (score < bestScore) {
      best = mask;
      bestScore = score;
    }
    applyMask(mask);
  }
  applyMask(best);
  drawFormat(best);
  return grid;
}

/* ------------------------------------------------------------------------ */
/* Drawing                                                                   */
/* ------------------------------------------------------------------------ */

const QUIET = 4;
const INK = "#0b1220";

/** One path per diagonal band, so the code can sweep in from the top left. */
function bands(grid, width = 3) {
  const out = [];
  grid.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (!dark) return;
      const band = Math.floor((x + y) / width);
      out[band] = (out[band] ?? "") + `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
    }),
  );
  return out;
}

function svgMarkup(grid) {
  const n = grid.length + QUIET * 2;
  const d = bands(grid, grid.length * 2).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#ffffff"/><path d="${d}" fill="${INK}"/></svg>`;
}

function save(blob, file) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function download(grid, name, format) {
  if (format === "svg") {
    save(new Blob([svgMarkup(grid)], { type: "image/svg+xml" }), `${name}.svg`);
    return true;
  }
  const scale = 12;
  const n = grid.length + QUIET * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = n * scale;
  const context = canvas.getContext("2d");
  if (!context) return false;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = INK;
  grid.forEach((row, y) => row.forEach((dark, x) => dark && context.fillRect((x + QUIET) * scale, (y + QUIET) * scale, scale, scale)));
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return false;
  save(blob, `${name}.png`);
  return true;
}

const styles = `
@keyframes neo-qr-band { from { opacity: 0; } }
@keyframes neo-qr-card { from { opacity: 0; transform: scale(0.96); } }
@media (prefers-reduced-motion: reduce) {
  [data-slot="qr-code-svg"] path, [data-slot="qr-code-card"][data-state="open"] { animation: none !important; }
}
`;

function useTones(look, accent) {
  const colors = useLookColors(look, accent);
  const slots = useSlotColors(look);
  const inColour = slots || look !== "plain";
  // A Prism colour is a slot only a card fills, so outside one it falls back to the text colour.
  const main = inColour ? colors.main.replace(/^var\((--prism-[a-z]+)\)$/, "var($1, var(--color-foreground))") : "var(--color-foreground)";
  // Solid's card is transparent, so the open card needs its own fill to sit on.
  const ground = look === "solid" ? `color-mix(in oklab, ${colors.accent} 50%, #0b1220)` : "var(--color-card)";
  // The pill carries text: it takes the deep fill with a light ink. Solid keeps its white pill with the ground as ink.
  const fill = look === "solid" ? main : deepFill(main);
  const ink = look === "solid" ? ground : lightInkOn(fill);
  return {
    "--n-main": main,
    "--n-fill": fill,
    "--n-ink": ink,
    "--n-ground": ground,
    "--n-hover": look === "solid" ? `color-mix(in oklab, ${main} 88%, ${ink})` : `color-mix(in oklab, ${fill} 86%, black)`,
    "--n-line": "color-mix(in oklab, var(--color-foreground) 22%, transparent)",
    "--n-soft": look === "solid" ? "rgb(255 255 255 / 0.82)" : "var(--color-muted-foreground)",
    "--n-text": look === "solid" ? "#ffffff" : "var(--color-foreground)"
  };
}

const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[color:var(--n-main)]";

function QrCodeButton({
  value,
  label = "Show QR code",
  title = "Scan with a phone camera",
  description,
  details,
  shortCode,
  showValue,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  level = "M",
  codeSize = 184,
  copyable = true,
  copyLabel = "Copy link",
  copiedLabel = "Copied",
  onCopied,
  downloadable = true,
  downloadLabel = "Download",
  downloadName = "qr-code",
  downloadFormat = "png",
  closeLabel = "Close QR code",
  tooLongLabel = "This is too long to fit in a QR code. Copy it instead.",
  size = "md",
  reserveSpace = false,
  disabled,
  look = "vivid",
  accent = "var(--color-chart-1)",
  className,
  style,
  ...props
}) {
  const tones = useTones(look, accent);
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const grid = React.useMemo(() => (value ? encodeQr(value, level) : null), [value, level]);
  const paths = React.useMemo(() => (grid ? bands(grid) : []), [grid]);
  const [saved, setSaved] = React.useState("idle");
  const [turn, setTurn] = React.useState(0);
  const savedTimer = React.useRef(undefined);
  React.useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  const pillRef = React.useRef(null);
  const cardRef = React.useRef(null);
  const closeRef = React.useRef(null);
  const focusNext = React.useRef(null);
  const [sizes, setSizes] = React.useState(null);

  React.useLayoutEffect(() => {
    const pill = pillRef.current;
    const card = cardRef.current;
    if (!pill || !card) return;
    const measure = () => setSizes({ pill: [pill.offsetWidth, pill.offsetHeight], card: [card.offsetWidth, card.offsetHeight] });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(pill);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    // Focus lands on the close button, the first control in the labelled card.
    if (target === "card" && open) (closeRef.current ?? cardRef.current)?.focus({ preventScroll: true });
    if (target === "pill" && !open) pillRef.current?.focus({ preventScroll: true });
  }, [open]);

  const setOpen = (next) => {
    focusNext.current = next ? "card" : "pill";
    if (next) setTurn((t) => t + 1);
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };

  const onDownload = async () => {
    if (!grid) return;
    const ok = await download(grid, downloadName, downloadFormat).catch(() => false);
    setSaved(ok ? "saved" : "failed");
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved("idle"), 1600);
  };

  const cardWidth = Math.max(codeSize + 40, 272);
  const now = open ? sizes?.card : sizes?.pill;
  const pillHeight = size === "lg" ? 48 : 40;
  const valueShown = showValue ?? !shortCode;
  const state = open ? "open" : "closed";
  const bandCount = Math.max(1, paths.length);

  return (
    <div
      data-slot="qr-code-button"
      data-state={state}
      {...props}
      className={cn("relative inline-block max-w-full align-top", className)}
      style={{
        ...tones,
        ...(reserveSpace && sizes ? { width: sizes.card[0], height: sizes.card[1] } : null),
        ...style,
      }}
    >
      <style>{styles}</style>
      <div
        data-slot="qr-code-morph"
        data-state={state}
        className={cn(
          // The hairline is an inset shadow, not a border, so the measured sizes fit exactly.
          "relative overflow-hidden transition-[width,height,border-radius,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          open ? "rounded-2xl bg-[var(--n-ground)] shadow-[inset_0_0_0_1px_var(--n-line)]" : "rounded-4xl bg-[var(--n-fill)] shadow-[inset_0_0_0_1px_transparent]",
          disabled && !open && "bg-[color-mix(in_oklab,var(--color-foreground)_14%,var(--n-ground))]",
        )}
        style={now ? { width: now[0], height: now[1] } : { width: "max-content", height: pillHeight }}
      >
        <button
          ref={pillRef}
          type="button"
          data-slot="qr-code-pill"
          aria-expanded={open}
          aria-controls={`${id}-card`}
          disabled={disabled}
          inert={open}
          onClick={() => setOpen(true)}
          className={cn(
            "absolute top-0 left-0 inline-flex w-max items-center gap-2 rounded-4xl font-medium whitespace-nowrap transition-[opacity,scale] duration-150 active:scale-[0.97] motion-reduce:transition-none",
            // The morphing wrapper clips anything outside the pill, so its ring sits inside.
            "outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-solid focus-visible:outline-[color:var(--n-ink)]",
            size === "lg" ? "h-12 px-5 text-base" : "h-10 px-4 text-sm",
            disabled ? "cursor-not-allowed text-[color:var(--n-soft)]" : "cursor-pointer text-[var(--n-ink)] hover:bg-[var(--n-hover)]",
            open ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <IconQrcode aria-hidden="true" size={size === "lg" ? 20 : 18} stroke={1.8} />
          {label}
        </button>

        <div
          ref={cardRef}
          id={`${id}-card`}
          role="group"
          aria-labelledby={`${id}-title`}
          tabIndex={-1}
          inert={!open}
          data-slot="qr-code-card"
          data-state={state}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              setOpen(false);
            }
          }}
          className={cn("absolute top-0 left-0 grid gap-3 p-5 outline-none", open ? "opacity-100" : "pointer-events-none opacity-0")}
          style={{ width: cardWidth, animation: open ? "neo-qr-card 240ms cubic-bezier(0.2, 0.9, 0.3, 1) 90ms both" : undefined }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="grid min-w-0 gap-0.5 pt-1">
              <p id={`${id}-title`} className="text-sm font-semibold leading-5 text-[var(--n-text)]">
                {title}
              </p>
              {description ? <p className="text-xs leading-4 text-[color:var(--n-soft)]">{description}</p> : null}
            </div>
            <button
              ref={closeRef}
              type="button"
              aria-label={closeLabel}
              onClick={() => setOpen(false)}
              className={cn("-mt-1.5 -mr-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-[var(--n-text)] hover:bg-[color-mix(in_oklab,var(--color-foreground)_10%,transparent)]", focusRing)}
            >
              <IconX aria-hidden="true" size={18} />
            </button>
          </div>

          {grid ? (
            <div className="grid justify-items-center gap-2">
              <svg
                key={turn}
                data-slot="qr-code-svg"
                role="img"
                aria-label={`QR code for ${value}`}
                viewBox={`0 0 ${grid.length + QUIET * 2} ${grid.length + QUIET * 2}`}
                width={codeSize}
                height={codeSize}
                shapeRendering="crispEdges"
                className="rounded-xl ring-1 ring-[var(--n-line)]"
              >
                <rect width="100%" height="100%" fill="#ffffff" />
                {paths.map((d, band) =>
                  d ? (
                    <path
                      key={band}
                      d={d}
                      fill={INK}
                      style={open ? { animation: `neo-qr-band 140ms ease-out ${120 + Math.round((band / bandCount) * 200)}ms both` } : undefined}
                    />
                  ) : null,
                )}
              </svg>
              {shortCode ? (
                <p className="grid justify-items-center gap-0.5">
                  <span className="text-[11px] leading-4 text-[color:var(--n-soft)]">Or enter this code</span>
                  <span className="font-mono text-lg font-semibold tracking-[0.12em] text-[var(--n-text)]">{shortCode}</span>
                </p>
              ) : null}
            </div>
          ) : (
            <p role="status" className="rounded-xl border border-dashed border-[var(--n-line)] px-4 py-6 text-center text-sm leading-5 text-[var(--n-text)]">
              {tooLongLabel}
            </p>
          )}

          {details?.length ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--n-line)] pt-3">
              {details.map((row) => (
                <div key={row.label} className="grid min-w-0 gap-0.5">
                  <dt className="text-[11px] leading-4 text-[color:var(--n-soft)]">{row.label}</dt>
                  <dd className="truncate text-sm font-medium leading-5 text-[var(--n-text)]">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {valueShown ? (
            <p className="truncate text-center font-mono text-xs leading-4 text-[color:var(--n-soft)]" aria-hidden="true">
              {value}
            </p>
          ) : null}

          {copyable || (downloadable && grid) ? (
            <div className="flex gap-2">
              {copyable ? (
                <CopyButton
                  look={look}
                  accent={accent}
                  value={value}
                  label={copyLabel}
                  copiedLabel={copiedLabel}
                  onCopied={onCopied}
                  className="h-10 flex-1 px-3 text-sm text-[var(--n-text)]"
                />
              ) : null}
              {downloadable && grid ? (
                <button
                  type="button"
                  data-slot="qr-code-download"
                  data-state={saved}
                  onClick={onDownload}
                  className={cn(
                    "inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--n-fill)] px-3 text-sm font-medium text-[var(--n-ink)] transition-colors hover:bg-[var(--n-hover)] motion-reduce:transition-none",
                    focusRing,
                  )}
                >
                  <span aria-hidden="true" className="relative grid size-4 place-items-center">
                    <IconDownload size={16} className={cn("absolute transition-[opacity,scale] duration-150 motion-reduce:transition-none", saved === "saved" ? "scale-75 opacity-0" : "scale-100 opacity-100")} />
                    <IconCheck size={16} stroke={2.4} className={cn("absolute transition-[opacity,scale] duration-150 motion-reduce:transition-none", saved === "saved" ? "scale-100 opacity-100" : "scale-75 opacity-0")} />
                  </span>
                  {downloadLabel}
                  <span role="status" className="sr-only">
                    {saved === "saved" ? `Saved ${downloadName}.${downloadFormat}` : saved === "failed" ? "Could not save the image." : ""}
                  </span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export { QrCodeButton };
