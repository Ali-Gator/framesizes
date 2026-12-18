/**
 * Q1, the pixels to inches converter: a pixel size at a DPI as a print size, the written length,
 * the DPI presets and a typed pixel count read as whole pixels.
 * @see openspec/specs/size-engine/spec.md
 */
import { pixelSize } from "./poster-sizes";
import { CM_PER_INCH, type Size, type Unit } from "./units";

/** A DPI the converter offers as a chip, with its use line. */
export interface DpiPreset {
  dpi: number;
  use: string;
  /** Shown only on wide screens (the page hides the chip below 48 rem). */
  desktopOnly: boolean;
}

/**
 * The DPI presets, in chip order.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-converter-offers-dpi-presets-with-a-use-each-and-300-dpi-as-the-default}
 */
export const DPI_PRESETS: readonly DpiPreset[] = [
  { dpi: 72, use: "The old screen default, still in many web images", desktopOnly: false },
  { dpi: 96, use: "The CSS pixel and the Windows screen default", desktopOnly: true },
  { dpi: 150, use: "Large prints seen from a few feet away", desktopOnly: false },
  { dpi: 300, use: "Photo and art prints seen up close", desktopOnly: false },
];

/** {@link openspec/specs/size-engine/spec.md#requirement-the-converter-offers-dpi-presets-with-a-use-each-and-300-dpi-as-the-default} */
export const DEFAULT_DPI = 300;

/**
 * When and against what the preset uses were checked (`verification.md` of t17-pixels-inches-engine).
 * {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-presets-say-when-and-against-what-they-were-checked}
 */
export const DPI_CHECK = {
  date: "2026-12-18",
  sources: [
    { name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Dots_per_inch" },
    {
      name: "Carleton University Print Shop",
      url: "https://carleton.ca/theprintshop/story/resolution-and-clarity/",
    },
    {
      name: "Richard Photo Lab",
      url: "https://richardphotolab.com/blogs/post/print-resolution-basics-and-beyond",
    },
    {
      name: "GotPhoto",
      url: "https://help.gotphoto.com/en/support/solutions/articles/103000273334-recommended-resolutions-for-prints",
    },
    { name: "Fine Art America", url: "https://blog.fineartamerica.com/print-sizes-explained/" },
    { name: "Printify", url: "https://printify.com/blog/art-print-sizes/" },
    { name: "MDN", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/length" },
    {
      name: "Microsoft Learn",
      url: "https://learn.microsoft.com/en-us/windows/win32/learnwin32/dpi-and-device-independent-pixels",
    },
  ],
} as const;

/**
 * The pixel lengths of the converter's chart, in order.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-converters-chart-lists-its-pixel-lengths}
 */
export const PIXEL_CHART: readonly number[] = [
  600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000, 6000,
];

const wholePixels = (n: number) => Number.isInteger(n) && n >= 1;
const positive = (n: number) => Number.isFinite(n) && n > 0;

/**
 * A pixel size's print size at a DPI, unrounded, in inches or cm.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-pixel-size-at-a-print-resolution-gives-its-print-size-in-inches-or-centimetres}
 * {@link openspec/specs/size-engine/spec.md#requirement-pixels-that-are-not-whole-or-a-resolution-that-is-not-positive-get-no-print-size}
 */
export function printSize({ w, h }: Size, dpi: number, unit: Unit): Size | undefined {
  if (!wholePixels(w) || !wholePixels(h) || !positive(dpi)) return undefined;
  const k = unit === "cm" ? CM_PER_INCH / dpi : 1 / dpi;
  return { w: w * k, h: h * k };
}

/**
 * A size in inches or cm as whole pixels at a DPI, by `pixelSize`'s rule.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-size-typed-in-centimetres-converts-to-pixels-through-inches}
 */
export function pixelsOf(size: Size, dpi: number, unit: Unit): Size | undefined {
  const px = unit === "in" ? pixelSize(size, dpi) : pixelSize(scale(size, 1 / CM_PER_INCH), dpi);
  // A side under half a pixel rounds to 0 px, which no pixel size can be.
  return px && px.w >= 1 && px.h >= 1 ? px : undefined;
}

const scale = ({ w, h }: Size, k: number): Size => ({ w: w * k, h: h * k });

/** Half up on the decimal value: 12 significant digits drop the binary error in 1.905 → 190.49999…. */
const toHundredths = (n: number) => Math.round(Number((n * 100).toPrecision(12))) / 100;
const lengthNumber = (n: number) => (n < 0.005 ? "under 0.01" : String(toHundredths(n)));

/**
 * One converted length, to the hundredth: "6.4 in", "under 0.01 in".
 * {@link openspec/specs/size-engine/spec.md#requirement-a-converted-length-is-written-to-the-hundredth}
 */
export function writeLength(n: number, unit: Unit): string {
  return `${lengthNumber(n)} ${unit}`;
}

/**
 * A converted size, width first, the unit once: "6.67 × 4 in".
 * {@link openspec/specs/size-engine/spec.md#requirement-a-converted-length-is-written-to-the-hundredth}
 */
export function writeConverted({ w, h }: Size, unit: Unit): string {
  return `${lengthNumber(w)} × ${lengthNumber(h)} ${unit}`;
}

/** A typed pixel count: whole pixels, or why not. */
export type PixelRead =
  | { px: number; grouped: boolean }
  | { error: "empty" | "under1" | "notNumber" }
  | { error: "notWhole"; below: number; above: number };

/**
 * Read a typed pixel count as whole pixels; "1,920" reads as 1920, marked `grouped`.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-typed-pixel-count-is-read-as-whole-pixels}
 */
export function readPixels(text: string): PixelRead {
  const t = text.trim();
  if (t === "") return { error: "empty" };
  const grouped = /^\d{1,3}(,\d{3})+$/.test(t);
  const plain = grouped ? t.replaceAll(",", "") : t;
  if (!/^\d+(\.\d+)?$/.test(plain)) return { error: "notNumber" };
  const n = Number(plain);
  if (n > Number.MAX_SAFE_INTEGER) return { error: "notNumber" };
  if (n < 1) return { error: "under1" };
  if (!Number.isInteger(n)) return { error: "notWhole", below: Math.floor(n), above: Math.ceil(n) };
  return { px: n, grouped };
}
