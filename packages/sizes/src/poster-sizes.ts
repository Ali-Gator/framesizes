import { findFrame } from "./frames";
import { A_FRAMES, type PosterGroup } from "./poster";
import { ABOVE_SOFA, CENTRE_LINE, type Rect, REFERENCES, type ReferenceId, SOFA } from "./scene";
import { ACTUAL_SIZES, type ActualSize, fromMm } from "./screen";
import type { Size } from "./units";

/*
 * The poster size chart (P1): its own list of US and A-series poster sizes, pixel sizes at a print
 * resolution, posters hung together on the wall scene, and how much bigger each compared poster is.
 * Lengths in inches. The sizes are checked in the t9-poster-sizes-engine change (`verification.md`).
 */

/** A size on the poster size chart, upright. `id` names it: `24x36`, `A2`, `8.5x11`. */
export interface ChartPoster extends Size {
  id: string;
  group: PosterGroup;
  use: string;
}

function catalog(id: string, use: string): ChartPoster {
  const frame = findFrame(id);
  if (!frame) throw new Error(`${id} is not a catalog frame`);
  return { id, group: "us", use, w: frame.w, h: frame.h };
}

const literal = (w: number, h: number, use: string): ChartPoster => ({
  id: `${w}x${h}`,
  group: "us",
  use,
  w,
  h,
});

function aSize(id: string, use: string): ChartPoster {
  const found = [...ACTUAL_SIZES, ...A_FRAMES].find((s) => s.id === id);
  if (!found) throw new Error(`${id} is not an A-series size the engine holds`);
  return a(found, use);
}

const a = ({ id, w, h }: ActualSize, use: string): ChartPoster => ({
  id,
  group: "a-series",
  use,
  w,
  h,
});

/**
 * The chart's poster sizes, in its order: sizes held elsewhere come from their records.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-poster-size-chart-lists-us-and-a-series-poster-sizes}
 */
export const POSTER_CHART: readonly ChartPoster[] = [
  catalog("8.5x11", "Flyers and letter-size prints"),
  catalog("11x17", "Event posters and tabloid prints"),
  catalog("12x18", "Small wall posters"),
  catalog("16x20", "Art and photo posters"),
  catalog("18x24", "Medium wall posters"),
  catalog("20x30", "Large photo posters"),
  literal(24, 30, "Large art posters"),
  catalog("24x36", "The standard large poster"),
  catalog("27x40", "Movie theater posters"),
  literal(30, 40, "Extra-large wall posters"),
  literal(36, 48, "Trade show and research posters"),
  aSize("A4", "Flyers and small metric prints"),
  aSize("A3", "Metric event posters"),
  aSize("A2", "Medium metric wall posters"),
  aSize("A1", "Large metric wall posters"),
  a(fromMm("A0", 841, 1189), "Metric research and display posters"),
];

/**
 * When and against what the chart's sizes were checked.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-poster-size-chart-says-when-and-against-what-it-was-checked}
 */
export const POSTER_CHECK = {
  date: "2026-11-30",
  sources: [
    { name: "Vistaprint", url: "https://www.vistaprint.com/hub/poster-sizes" },
    { name: "FedEx Office", url: "https://www.office.fedex.com/default/posters.html" },
    { name: "Staples", url: "https://www.staples.com/services/printing/posters" },
    { name: "UPrinting", url: "https://www.uprinting.com/standard-poster-size.html" },
    {
      name: "Zazzle",
      url: "https://www.zazzle.com/hc/article/poster_and_print_sizes_explained-219869607",
    },
    { name: "Overnight Prints", url: "https://overnightprints.com/posters" },
    { name: "Mpix", url: "https://www.mpix.com/wall-art/custom-poster-prints" },
    {
      name: "Walgreens",
      url: "https://developer.walgreens.com/sites/default/files/QuickPrints_Poster_v1.1_20150529.pdf",
    },
    { name: "Walmart Photo", url: "https://photos3.walmart.com/about/posters" },
    { name: "Canvas On Demand", url: "https://canvasondemand.com/sizes/poster-24x30" },
    { name: "Printful", url: "https://www.printful.com/custom-posters" },
    {
      name: "Posterprintshop",
      url: "https://posterprintshop.com/guide/custom-size-movie-posters/",
    },
    { name: "ISO 216 (A-series)", url: "https://www.iso.org/standard/36631.html" },
  ],
} as const;

/** {@link openspec/specs/size-engine/spec.md#requirement-a-size-or-resolution-that-is-not-a-positive-number-gets-no-pixel-or-comparison-answer} */
const positive = (n: number) => Number.isFinite(n) && n > 0;
const positiveSize = ({ w, h }: Size) => positive(w) && positive(h);

/**
 * A size at a print resolution in whole pixels, each side rounded half up.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-size-at-a-print-resolution-gives-its-pixel-size}
 */
export function pixelSize(size: Size, dpi: number): Size | undefined {
  if (!positiveSize(size) || !positive(dpi)) return undefined;
  return { w: wholePixels(size.w * dpi), h: wholePixels(size.h * dpi) };
}

/** Half up on the decimal value: 12 significant digits drop the binary error in 1.13 × 150 → 169.49999…. */
const wholePixels = (n: number) => Math.round(Number(n.toPrecision(12)));

/** A poster on the wall: `rect` in inches, `x` from the scene's centre line, `y` above the floor. */
export type Hung<T extends Size> = T & { rect: Rect };

const area = ({ w, h }: Size) => w * h;

/**
 * One to three posters hung unframed beside a reference by the wall scene's rule, largest first.
 * {@link openspec/specs/size-engine/spec.md#requirement-one-to-three-posters-hang-together-on-the-wall-scene}
 */
export function posterScene<T extends Size>(
  posters: readonly T[],
  reference: ReferenceId,
): Hung<T>[] | undefined {
  if (posters.length < 1 || posters.length > 3 || !posters.every(positiveSize)) return undefined;
  const ref = REFERENCES[reference];
  return [...posters]
    .sort((p, q) => area(q) - area(p))
    .map((p) => ({
      ...p,
      rect: {
        x: ref.frameX - p.w / 2,
        y: ref.centred ? CENTRE_LINE - p.h / 2 : SOFA.back + ABOVE_SOFA,
        w: p.w,
        h: p.h,
      },
    }));
}

/** A compared poster: its area as a multiple of the smallest one's and its extra width and height. */
export type Compared<T extends Size> = T & { times: number; wider: number; taller: number };

/**
 * Two or three posters facing the same way, smallest area first, each against the smallest.
 * {@link openspec/specs/size-engine/spec.md#requirement-compared-posters-say-how-much-bigger-each-one-is}
 */
export function comparePosters<T extends Size>(posters: readonly T[]): Compared<T>[] | undefined {
  if (posters.length < 2 || posters.length > 3 || !posters.every(positiveSize)) return undefined;
  if (posters.some((p) => p.w > p.h) && posters.some((p) => p.w < p.h)) return undefined;
  const sorted = [...posters].sort((p, q) => area(p) - area(q));
  const base = sorted[0] as T;
  return sorted.map((p) => ({
    ...p,
    times: Math.round((area(p) / area(base)) * 10) / 10,
    wider: p.w - base.w,
    taller: p.h - base.h,
  }));
}
