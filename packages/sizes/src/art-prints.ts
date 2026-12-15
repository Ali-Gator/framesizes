import { findFrame } from "./frames";
import { METRIC_FRAMES } from "./measure";
import { type Art, cutOf, TIE } from "./mockup";
import { PHOTO_PRINTS } from "./photo-prints";
import { A_FRAMES, type MattedFrame, posterFrames } from "./poster";
import { POSTER_BOARDS } from "./poster-board";
import { POSTER_CHART } from "./poster-sizes";
import { ACTUAL_SIZES, fromMm } from "./screen";
import type { Size } from "./units";

/*
 * The art print sizes (PH2): its own list of art print sizes in eight shape groups, the sizes that
 * fit an artwork without cropping or come close, the name of an artwork's ratio, and the frames
 * that match each size. Lengths in inches; an artwork is any two positive numbers in one unit.
 * The sizes are checked in the t16-art-print-engine change (`verification.md`).
 */

export type ArtGroup = "2:3" | "3:4" | "4:5" | "11:14" | "5:7" | "iso" | "square" | "paper";

/** An art print size, upright unless turned to an artwork. `id` names it upright: `8x12`, `A4`. */
export interface ArtPrint extends Size {
  id: string;
  group: ArtGroup;
}

/**
 * The shape groups, in the list's order, each with its label and use.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-art-print-list-groups-standard-art-print-sizes-by-shape}
 */
export const ART_GROUPS: readonly { id: ArtGroup; label: string; use: string }[] = [
  { id: "2:3", label: "2:3", use: "Camera photos and most printable art" },
  { id: "3:4", label: "3:4", use: "Phone photos and digital paintings" },
  { id: "4:5", label: "4:5", use: "Portraits and the classic 8x10" },
  { id: "11:14", label: "11:14", use: "Mid-size portrait and art prints" },
  { id: "5:7", label: "5:7", use: "Cards and small art prints" },
  { id: "iso", label: "ISO A", use: "Metric paper sizes, A5 to A1" },
  { id: "square", label: "Square", use: "Square art and square photos" },
  { id: "paper", label: "US paper", use: "Letter and tabloid from a home or office printer" },
];

const art = (id: string, group: ArtGroup, { w, h }: Size): ArtPrint => ({ id, group, w, h });

function held(id: string, group: ArtGroup, size: Size | undefined): ArtPrint {
  if (!size) throw new Error(`${id} is not a size the engine holds`);
  return art(id, group, size);
}

const frame = (id: string, group: ArtGroup) => held(id, group, findFrame(id));
const photo = (id: string, group: ArtGroup) =>
  held(
    id,
    group,
    PHOTO_PRINTS.find((p) => p.id === id),
  );
const poster = (id: string, group: ArtGroup) =>
  held(
    id,
    group,
    POSTER_CHART.find((p) => p.id === id),
  );
const board = (id: string, group: ArtGroup) =>
  held(
    id,
    group,
    POSTER_BOARDS.find((p) => p.id === id),
  );
const aSize = (id: string) =>
  held(
    id,
    "iso",
    [...ACTUAL_SIZES, ...A_FRAMES].find((s) => s.id === id),
  );
const literal = (w: number, h: number, group: ArtGroup) => art(`${w}x${h}`, group, { w, h });

/**
 * The art print sizes, upright, in the list's order: sizes held elsewhere come from their records.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-art-print-list-groups-standard-art-print-sizes-by-shape}
 */
export const ART_PRINTS: readonly ArtPrint[] = [
  frame("4x6", "2:3"),
  literal(8, 12, "2:3"),
  frame("12x18", "2:3"),
  photo("16x24", "2:3"),
  frame("20x30", "2:3"),
  frame("24x36", "2:3"),
  literal(6, 8, "3:4"),
  literal(9, 12, "3:4"),
  frame("12x16", "3:4"),
  frame("18x24", "3:4"),
  poster("30x40", "3:4"),
  literal(4, 5, "4:5"),
  frame("8x10", "4:5"),
  frame("16x20", "4:5"),
  poster("24x30", "4:5"),
  frame("11x14", "11:14"),
  board("22x28", "11:14"),
  frame("5x7", "5:7"),
  literal(10, 14, "5:7"),
  literal(20, 28, "5:7"),
  art("A5", "iso", fromMm("A5", 148, 210)),
  aSize("A4"),
  aSize("A3"),
  aSize("A2"),
  aSize("A1"),
  frame("8x8", "square"),
  frame("10x10", "square"),
  frame("12x12", "square"),
  frame("16x16", "square"),
  frame("20x20", "square"),
  frame("8.5x11", "paper"),
  frame("11x17", "paper"),
];

/**
 * When and against what the art print sizes were checked.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-art-print-list-says-when-and-against-what-it-was-checked}
 */
export const ART_CHECK = {
  date: "2026-12-15",
  sources: [
    { name: "Fine Art America", url: "https://blog.fineartamerica.com/print-sizes-explained/" },
    { name: "Printify", url: "https://printify.com/blog/art-print-sizes/" },
    { name: "Printkeg", url: "https://www.printkeg.com/blogs/tips/best-art-print-sizes" },
    { name: "Podbase", url: "https://www.podbase.com/blogs/art-print-sizes" },
    { name: "Printful", url: "https://www.printful.com/custom/wall-art/posters" },
  ],
} as const;

/** The cut that still counts as no crop: A sizes rounded to the millimetre cut up to 0.34% of each other. */
export const ART_FIT = 0.005;
/** The cut up to which a size counts as close. */
export const ART_CLOSE = 0.03;
/** Long side ÷ short side beyond which an artwork gets no answer. */
export const ART_LONGEST = 10;

/** An art print size turned to the artwork and the share of the artwork it cuts (0..1). */
export interface ArtFit {
  print: ArtPrint;
  cut: number;
}

export interface ArtFits {
  /** Cut at most `ART_FIT`, smallest first. */
  fit: ArtFit[];
  /** Cut over `ART_FIT` and at most `ART_CLOSE`, smallest first. */
  close: ArtFit[];
  /** Only when `fit` and `close` are empty: within `TIE` of the least cut, least cut first. */
  closest: ArtFit[];
}

const positive = (n: number) => Number.isFinite(n) && n > 0;

/**
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-is-not-a-usable-size-gets-no-art-print-answer}
 */
function usable({ width, height }: Art): boolean {
  if (!positive(width) || !positive(height)) return false;
  return Math.max(width, height) / Math.min(width, height) <= ART_LONGEST;
}

const area = ({ print }: ArtFit) => print.w * print.h;
/** Shares this close are the same cut: equal shapes reach it by different float roundings. */
const sameCut = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/**
 * Every art print size turned to the artwork with its cut: those that fit, those that come close
 * and, when there are neither, those that cut least; `undefined` for an artwork that is not usable.
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-gets-the-art-print-sizes-that-fit-it-without-cropping}
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-gets-the-art-print-sizes-that-come-close}
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-nothing-fits-gets-the-sizes-that-cut-least}
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-is-not-a-usable-size-gets-no-art-print-answer}
 */
export function artFits(artwork: Art): ArtFits | undefined {
  if (!usable(artwork)) return undefined;
  const landscape = artwork.width > artwork.height;
  const all = ART_PRINTS.map((p): ArtFit => {
    const long = Math.max(p.w, p.h);
    const short = Math.min(p.w, p.h);
    const print = landscape ? { ...p, w: long, h: short } : { ...p, w: short, h: long };
    return { print, cut: cutOf(artwork, print) };
  });
  // Array sort is stable, so equal areas keep the list's order.
  const bySize = (a: ArtFit, b: ArtFit) => area(a) - area(b);
  const fit = all.filter((f) => f.cut <= ART_FIT).sort(bySize);
  const close = all.filter((f) => f.cut > ART_FIT && f.cut <= ART_CLOSE).sort(bySize);
  if (fit.length > 0 || close.length > 0) return { fit, close, closest: [] };
  const least = Math.min(...all.map((f) => f.cut));
  const closest = all
    .filter((f) => f.cut <= least + TIE)
    .sort((a, b) => (sameCut(a.cut, b.cut) ? bySize(a, b) : a.cut - b.cut));
  return { fit, close, closest };
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** A side with at most two decimals, scaled to a whole number; `undefined` otherwise. */
function hundredths(n: number): number | undefined {
  const scaled = Math.round(n * 100);
  return Math.abs(n * 100 - scaled) < 1e-6 ? scaled : undefined;
}

/**
 * The artwork's width-to-height ratio, width first: lowest whole numbers up to 30 (`2:3`, `17:22`),
 * else the short side 1 and the long side to two decimals (`1:1.41`); `undefined` for an artwork
 * that is not usable.
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artworks-ratio-has-a-name}
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-is-not-a-usable-size-gets-no-art-print-answer}
 */
export function ratioName(artwork: Art): string | undefined {
  if (!usable(artwork)) return undefined;
  const { width, height } = artwork;
  const w = hundredths(width);
  const h = hundredths(height);
  if (w !== undefined && h !== undefined) {
    const d = gcd(w, h);
    if (w / d <= 30 && h / d <= 30) return `${w / d}:${h / d}`;
  }
  const long = String(+(Math.max(width, height) / Math.min(width, height)).toFixed(2));
  return width <= height ? `1:${long}` : `${long}:1`;
}

export interface ArtFrames {
  /** The ready-made frame of exactly the print's size, turned like it; `null` when none is sold. */
  own: (Size & { id: string }) | null;
  /** The standard frames that hold the print with a mat, as `posterFrames` gives them. */
  matted: readonly MattedFrame[];
  /** Only when `matted` is empty: the frame a 2 in mat needs, as `posterFrames` gives it. */
  customFrame?: Size;
}

/** A4 and A3 as F4 matches them, A2 and A1 as F6 names them, upright. */
const A_READY = [...METRIC_FRAMES, ...A_FRAMES].filter((a) => /^A\d$/.test(a.id));

function ownFrame({ id, w, h }: ArtPrint): (Size & { id: string }) | null {
  const catalog = findFrame(`${w}x${h}`);
  if (catalog) return { id: catalog.id, w: catalog.w, h: catalog.h };
  const a = A_READY.find((f) => f.id === id);
  if (!a) return null;
  return w > h ? { id: a.id, w: a.h, h: a.w } : { id: a.id, w: a.w, h: a.h };
}

/**
 * The frame of the print's own size and the frames that hold it with a mat, in the print's
 * orientation; `undefined` for a size that is not positive.
 * {@link openspec/specs/size-engine/spec.md#requirement-an-art-print-size-names-the-frames-that-match-it}
 * {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-is-not-a-usable-size-gets-no-art-print-answer}
 */
export function artFrames(print: ArtPrint): ArtFrames | undefined {
  const frames = posterFrames(print);
  if (!frames) return undefined;
  const out: ArtFrames = { own: ownFrame(print), matted: frames.matted };
  if (frames.customFrame) out.customFrame = frames.customFrame;
  return out;
}
