import { ART_PRINTS } from "./art-prints";
import { findFrame } from "./frames";
import { PHOTO_PRINTS } from "./photo-prints";
import { POSTER_CHART, posterScene } from "./poster-sizes";
import { type Rect, type ReferenceId, WALL_HEIGHT } from "./scene";
import { fromMm } from "./screen";
import type { Size } from "./units";

/*
 * The canvas sizes (C1): its own list of canvas sizes for prints and painting, the French formats,
 * the two depths with the print file each needs, and which way round a canvas fits on the wall
 * scene. Lengths in inches. Checked in the t20-canvas-sizes-engine change (`verification.md`).
 */

export type CanvasGroup = "small" | "medium" | "large" | "square" | "panoramic";
/** Sold as a print and as a blank canvas for painting, or as a print only. */
export type CanvasSold = "both" | "prints";

/** A canvas size, upright. `id` names it: `16x20`. */
export interface CanvasSize extends Size {
  id: string;
  group: CanvasGroup;
  sold: CanvasSold;
  common: boolean;
}

/**
 * The size groups, in the list's order, each with its label and use.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-canvas-list-holds-standard-canvas-sizes-for-prints-and-painting}
 */
export const CANVAS_GROUPS: readonly { id: CanvasGroup; label: string; use: string }[] = [
  { id: "small", label: "Small", use: "Studies, gifts and groups of canvases" },
  { id: "medium", label: "Medium", use: "Portraits and one canvas on a small wall" },
  { id: "large", label: "Large", use: "One canvas above a sofa or a bed" },
  { id: "square", label: "Square", use: "Square photos, abstracts and sets" },
  { id: "panoramic", label: "Panoramic", use: "Skylines, beaches and long narrow walls" },
];

/** {@link openspec/specs/size-engine/spec.md#requirement-each-canvas-size-says-what-it-is-sold-for} */
const PRINTS_ONLY = ["16x24"];
/** {@link openspec/specs/size-engine/spec.md#requirement-six-canvas-sizes-are-marked-common} */
const COMMON = ["8x10", "11x14", "16x20", "18x24", "24x36", "30x40"];

const canvas = (id: string, group: CanvasGroup, { w, h }: Size): CanvasSize => ({
  id,
  group,
  sold: PRINTS_ONLY.includes(id) ? "prints" : "both",
  common: COMMON.includes(id),
  w,
  h,
});

/** A size another list holds, from that list's record. */
function held(id: string, group: CanvasGroup): CanvasSize {
  const found =
    findFrame(id) ?? [...PHOTO_PRINTS, ...ART_PRINTS, ...POSTER_CHART].find((s) => s.id === id);
  if (!found) throw new Error(`${id} is not a size the engine holds`);
  return canvas(id, group, found);
}

const literal = (w: number, h: number, group: CanvasGroup) => canvas(`${w}x${h}`, group, { w, h });

/**
 * The canvas sizes, upright, in the list's order: sizes held elsewhere come from their records.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-canvas-list-holds-standard-canvas-sizes-for-prints-and-painting}
 */
export const CANVAS_SIZES: readonly CanvasSize[] = [
  held("5x7", "small"),
  held("8x10", "small"),
  held("9x12", "small"),
  held("11x14", "small"),
  held("12x16", "small"),
  held("16x20", "medium"),
  held("16x24", "medium"),
  held("18x24", "medium"),
  held("20x24", "medium"),
  held("20x30", "large"),
  held("24x30", "large"),
  held("24x36", "large"),
  held("30x40", "large"),
  held("36x48", "large"),
  literal(40, 60, "large"),
  held("8x8", "square"),
  held("10x10", "square"),
  held("12x12", "square"),
  held("16x16", "square"),
  held("20x20", "square"),
  literal(24, 24, "square"),
  literal(30, 30, "square"),
  literal(36, 36, "square"),
  literal(10, 20, "panoramic"),
  literal(12, 24, "panoramic"),
  literal(12, 36, "panoramic"),
];

/**
 * When and against what the canvas sizes were checked: sellers of canvas prints and of blank canvas.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-canvas-list-says-when-and-against-what-it-was-checked}
 */
export const CANVAS_CHECK = {
  date: "2026-12-31",
  sources: [
    { name: "WHCC", url: "https://www.whcc.com/products/gallery-wraps/", sells: "prints" },
    { name: "Mpix", url: "https://www.mpix.com/wall-art/canvas-prints", sells: "prints" },
    {
      name: "Canvas On Demand",
      url: "https://www.canvasondemand.com/products/canvas-prints",
      sells: "prints",
    },
    { name: "Lumaprints", url: "https://www.lumaprints.com/canvas-prints", sells: "prints" },
    {
      name: "Easy Canvas Prints",
      url: "https://www.easycanvasprints.com/canvas-prints",
      sells: "prints",
    },
    {
      name: "Blick",
      url: "https://www.dickblick.com/categories/canvas/stretched-canvas-by-size/",
      sells: "blank",
    },
    {
      name: "Sunbelt",
      url: "https://sunbeltmfg.com/collections/stretched-canvas",
      sells: "blank",
    },
    {
      name: "Wholesale Arts & Frames",
      url: "https://www.wholesaleartsframes.com/stretched-canvas/",
      sells: "blank",
    },
  ],
} as const;

export type FrenchSeries = "F" | "P" | "M";

/** A French canvas format, upright. `id` names it by number and series: `10F`. */
export interface FrenchFormat extends Size {
  id: string;
  number: number;
  series: FrenchSeries;
}

/**
 * The three series, each with its use and the way it usually hangs.
 * {@link openspec/specs/size-engine/spec.md#requirement-each-french-series-has-a-use-and-a-usual-orientation}
 */
export const FRENCH_SERIES: readonly {
  id: FrenchSeries;
  label: string;
  french: string;
  use: string;
  orientation: "portrait" | "landscape";
}[] = [
  {
    id: "F",
    label: "Figure",
    french: "Figure",
    use: "Portraits; the widest shape at each number",
    orientation: "portrait",
  },
  {
    id: "P",
    label: "Landscape",
    french: "Paysage",
    use: "Landscapes; narrower than Figure",
    orientation: "landscape",
  },
  {
    id: "M",
    label: "Marine",
    french: "Marine",
    use: "Seascapes; the narrowest of the three",
    orientation: "landscape",
  },
];

/** Number, long side, then the short side in Figure, Landscape and Marine, in centimetres. */
const FRENCH_CM: readonly (readonly [number, number, number, number, number])[] = [
  [0, 18, 14, 12, 10],
  [1, 22, 16, 14, 12],
  [2, 24, 19, 16, 14],
  [3, 27, 22, 19, 16],
  [4, 33, 24, 22, 19],
  [5, 35, 27, 24, 22],
  [6, 41, 33, 27, 24],
  [8, 46, 38, 33, 27],
  [10, 55, 46, 38, 33],
  [12, 61, 50, 46, 38],
  [15, 65, 54, 50, 46],
  [20, 73, 60, 54, 50],
  [25, 81, 65, 60, 54],
  [30, 92, 73, 65, 60],
  [40, 100, 81, 73, 65],
  [50, 116, 89, 81, 73],
  [60, 130, 97, 89, 81],
  [80, 146, 114, 97, 89],
  [100, 162, 130, 114, 97],
  [120, 195, 130, 114, 97],
];

/**
 * The sixty French formats, upright: Figure, then Landscape, then Marine, each in number order.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-french-canvas-formats-run-from-0-to-120-in-three-series}
 */
export const FRENCH_FORMATS: readonly FrenchFormat[] = FRENCH_SERIES.flatMap(({ id: series }) =>
  FRENCH_CM.map(([number, long, figure, landscape, marine]) => {
    const short = { F: figure, P: landscape, M: marine }[series];
    const id = `${number}${series}`;
    const { w, h } = fromMm(id, short * 10, long * 10);
    return { id, number, series, w, h };
  }),
);

/**
 * The two depths, each with its use and the extra length a print needs on each side to wrap it.
 * Printers differ on `wrap`; these are the figures the checked ones state most often.
 * {@link openspec/specs/size-engine/spec.md#requirement-canvases-come-in-two-depths}
 */
export const CANVAS_DEPTHS: readonly { depth: number; wrap: number; use: string }[] = [
  { depth: 0.75, wrap: 1, use: "Slim edge, made to go in a frame" },
  { depth: 1.5, wrap: 2, use: "Deep edge that can hang without a frame" },
];

const positive = (n: number) => Number.isFinite(n) && n > 0;

/**
 * The print file a wrapped canvas needs: its front plus `side` on all four sides; `undefined` for a
 * front that is not a positive size or a depth that is not in `CANVAS_DEPTHS`.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-wrapped-canvas-print-needs-a-file-larger-than-its-front}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-that-is-not-a-positive-size-or-a-depth-that-is-not-offered-gets-no-answer}
 */
export function wrapFile(front: Size, depth: number): { side: number; file: Size } | undefined {
  const side = CANVAS_DEPTHS.find((d) => d.depth === depth)?.wrap;
  if (side === undefined || !positive(front.w) || !positive(front.h)) return undefined;
  return { side, file: { w: front.w + 2 * side, h: front.h + 2 * side } };
}

/**
 * One canvas hung unframed beside a reference, and whether its top edge clears the ceiling;
 * `undefined` for a size that is not positive.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-on-the-wall-scene-says-whether-it-clears-the-ceiling}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-that-is-not-a-positive-size-or-a-depth-that-is-not-offered-gets-no-answer}
 */
export function canvasOnWall(
  size: Size,
  reference: ReferenceId,
): { rect: Rect; clears: boolean } | undefined {
  const rect = posterScene([size], reference)?.[0]?.rect;
  return rect && { rect, clears: rect.y + rect.h <= WALL_HEIGHT };
}

/**
 * The way round to show a listed canvas: as wanted, or on its side when it is too tall upright there.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-too-tall-upright-is-shown-on-its-side}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-that-is-not-a-positive-size-or-a-depth-that-is-not-offered-gets-no-answer}
 */
export function shownCanvas(
  size: Size,
  wanted: "portrait" | "landscape",
  reference: ReferenceId,
): { orientation: "portrait" | "landscape"; tooTall: boolean; rect: Rect } | undefined {
  const short = Math.min(size.w, size.h);
  const long = Math.max(size.w, size.h);
  const upright = canvasOnWall({ w: short, h: long }, reference);
  const side = canvasOnWall({ w: long, h: short }, reference);
  if (!upright || !side) return undefined;
  const tooTall = !upright.clears;
  const orientation = tooTall ? "landscape" : wanted;
  return { orientation, tooTall, rect: (orientation === "portrait" ? upright : side).rect };
}
