import {
  ACTUAL_SIZES,
  CM_PER_INCH,
  DPI_CHECK,
  DPI_PRESETS,
  findFrame,
  PIXEL_CHART,
  type PixelRead,
  pixelsOf,
  printSize,
  type Size,
  type Unit,
  writeConverted,
  writeLength,
} from "@framesizes/sizes";

/*
 * Q1's words: every sentence the converter builds, and every number the page prints, from the size
 * engine. Lengths come in both units so the markup can wrap each pair in `U`.
 */

export type Dir = "px" | "len";
export type SideKey = "w" | "h";

const NAME: Record<SideKey, string> = { w: "width", h: "height" };
const LONG: Record<Unit, string> = { in: "inches", cm: "centimetres" };

/** {@link openspec/specs/pixels-to-inches/spec.md#requirement-swap-turns-the-direction-and-keeps-the-exact-value} */
export const title = (dir: Dir, unit: Unit) =>
  dir === "px"
    ? `Pixels to ${LONG[unit]}`
    : `${unit === "in" ? "Inches" : "Centimetres"} to pixels`;

/** {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-widget-can-be-used-with-a-keyboard-and-a-screen-reader} */
export const swapName = (dir: Dir, unit: Unit) =>
  dir === "px" ? `Swap: convert ${LONG[unit]} to pixels` : `Swap: convert pixels to ${LONG[unit]}`;

/** "Print size at 300 DPI", or "Print size" while the DPI has an error. */
export const resultLabel = (dir: Dir, dpi?: number) =>
  `${dir === "px" ? "Print size" : "Pixels"}${dpi === undefined ? "" : ` at ${dpi} DPI`}`;

/**
 * A pixel size's print size in one unit, and whether a side reads "under 0.01".
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-pixels-convert-to-a-print-size-as-the-visitor-types}
 */
export function printValue(px: Size, dpi: number, unit: Unit) {
  const s = printSize(px, dpi, unit) as Size;
  return { text: writeConverted(s, unit), tiny: s.w < 0.005 || s.h < 0.005 };
}

export const pixelValue = ({ w, h }: Size) => `${w} × ${h} px`;

/** The division under a print size: "1800 ÷ 300 = 6 in · 600 ÷ 300 = 2 in". */
export function printSum(px: Size, dpi: number, unit: Unit) {
  const s = printSize(px, dpi, unit) as Size;
  const one = (p: number, l: number) =>
    unit === "in"
      ? `${p} ÷ ${dpi} = ${writeLength(l, "in")}`
      : `${p} ÷ ${dpi} × ${CM_PER_INCH} = ${writeLength(l, "cm")}`;
  return `${one(px.w, s.w)} · ${one(px.h, s.h)}`;
}

/** The product under the pixels: "8 in × 300 = 2400 px · 10 in × 300 = 3000 px". */
export function pixelSum(inches: Size, px: Size, dpi: number, unit: Unit) {
  const one = (i: number, p: number) =>
    unit === "in"
      ? `${writeLength(i, "in")} × ${dpi} = ${p} px`
      : `${writeLength(i * CM_PER_INCH, "cm")} ÷ ${CM_PER_INCH} × ${dpi} = ${p} px`;
  return `${one(inches.w, px.w)} · ${one(inches.h, px.h)}`;
}

const OWN = "your own DPI. Any number above 0 works.";

/**
 * The line under the DPI row: a preset's use, or the line for a DPI of one's own.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-dpi-comes-from-a-chip-or-the-other-field}
 */
export function dpiUse(dpi: number) {
  const preset = DPI_PRESETS.find((p) => p.dpi === dpi);
  return { key: `${dpi} DPI:`, text: preset ? `${preset.use}.` : OWN };
}

/** {@link openspec/specs/pixels-to-inches/spec.md#requirement-bad-input-is-named-at-its-field} */
export function pixelError(r: Exclude<PixelRead, { px: number }>, side: SideKey) {
  switch (r.error) {
    case "empty":
      return `Enter the ${NAME[side]} in pixels.`;
    case "notNumber":
      return "Use a whole number of pixels, like 1920.";
    case "under1":
      return `Enter a ${NAME[side]} of 1 px or more.`;
    case "notWhole":
      return `Pixels are whole numbers. Use ${r.below} or ${r.above}.`;
  }
}

export const groupedHint = (px: number) => `Read as ${px} px.`;

export type LengthError = "empty" | "notNumber" | "zero" | "subPixel";

/** {@link openspec/specs/pixels-to-inches/spec.md#requirement-bad-input-is-named-at-its-field} */
export function lengthError(kind: LengthError, side: SideKey, unit: Unit, dpi?: number) {
  switch (kind) {
    case "empty":
      return `Enter the ${NAME[side]} in ${LONG[unit]}.`;
    case "notNumber":
      return unit === "in" ? "Use a number, like 8 or 8 1/2." : "Use a number, like 20.3.";
    case "zero":
      return `Enter a ${NAME[side]} above 0 ${unit}.`;
    case "subPixel":
      return `Too small for 1 px at ${dpi} DPI.`;
  }
}

export type DpiError = "empty" | "notNumber" | "zero";

export const DPI_ERRORS: Record<DpiError, string> = {
  empty: "Pick a DPI or type one.",
  notNumber: "Use a number, like 300.",
  zero: "Enter a DPI above 0.",
};

/** The result box with no result: cleared fields, or a field in error. */
export function emptyLine(dir: Dir, cleared: boolean, unit: Unit) {
  if (cleared)
    return dir === "px"
      ? "Type a width and height in pixels to see the print size."
      : `Type a width and height in ${LONG[unit]} to see the pixels.`;
  return dir === "px"
    ? "The print size shows once the marked field is fixed."
    : "The pixels show once the marked field is fixed.";
}

// The page's numbers.

/** A pixel size's print size at a DPI, in both units. */
export function bothUnits(px: Size, dpi: number) {
  return {
    in: printValue(px, dpi, "in").text,
    cm: printValue(px, dpi, "cm").text,
  };
}

/** One pixel length's print length at a DPI, in both units. */
export function lengthAt(px: number, dpi: number) {
  const one = (unit: Unit) => writeLength((printSize({ w: px, h: px }, dpi, unit) as Size).w, unit);
  return { in: one("in"), cm: one("cm") };
}

export const CHART_DPIS = [72, 150, 300] as const;

/**
 * The chart: each pixel length at 72, 150 and 300 DPI.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-chart-lists-twelve-pixel-lengths-at-three-dpis}
 */
export const chartRows = () =>
  PIXEL_CHART.map((px) => ({ px, cells: CHART_DPIS.map((dpi) => lengthAt(px, dpi)) }));

const px = (size: Size, dpi: number) => pixelsOf(size, dpi, "in") as Size;
const record = (found: Size | undefined, id: string): Size => {
  if (!found) throw new Error(`${id} is not in the size engine`);
  return found;
};

/**
 * The inches-to-pixels examples: three photo prints and A4, with their pixels.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-inches-to-pixels-section-names-print-sizes}
 */
export const EXAMPLES = [
  ...["4x6", "5x7", "8x10"].map((id) => ({ id, size: record(findFrame(id), id), others: true })),
  {
    id: "A4",
    size: record(
      ACTUAL_SIZES.find((s) => s.id === "A4"),
      "A4",
    ),
    others: false,
  },
].map(({ id, size, others }) => ({
  id,
  dims: {
    in: writeConverted(size, "in"),
    cm: writeConverted({ w: size.w * CM_PER_INCH, h: size.h * CM_PER_INCH }, "cm"),
  },
  px: pixelValue(px(size, 300)),
  others: others
    ? `150 DPI: ${pixelValue(px(size, 150)).slice(0, -3)} · 72 DPI: ${pixelValue(px(size, 72)).slice(0, -3)}`
    : null,
}));

const SAMPLE = { w: 1800, h: 600 };
const pixelsOf8x10 = px({ w: 8, h: 10 }, 300);
const pixelsOf4x6 = px({ w: 4, h: 6 }, 300);

/** Numbers the page's copy quotes. */
export const FACTS = {
  sample300: bothUnits(SAMPLE, 300),
  sample150: bothUnits(SAMPLE, 150),
  sample72: bothUnits(SAMPLE, 72),
  /** 1920 px at 300, 150 and 72 DPI. */
  px1920: { 300: lengthAt(1920, 300), 150: lengthAt(1920, 150), 72: lengthAt(1920, 72) },
  /** "1920 ÷ 300 = 6.4 in" */
  divide: `1920 ÷ 300 = ${lengthAt(1920, 300).in}`,
  /** "8 × 300 = 2400 px" */
  multiply: `8 × 300 = ${pixelsOf8x10.w} px`,
  px4x6: pixelValue(pixelsOf4x6),
  px8x10: pixelValue(pixelsOf8x10),
  inch: CHART_DPIS.map((dpi) => (pixelsOf({ w: 1, h: 1 }, dpi, "in") as Size).w),
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const [year, month] = DPI_CHECK.date.split("-").map(Number) as [number, number];

/**
 * The printing section's last line, the month from the engine's check record.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-printing-section-explains-dpi-without-a-verdict}
 */
export const SOURCE = `DPI uses from photo labs’ and print shops’ file guides and screen standards, checked ${MONTHS[month - 1]} ${year}.`;

/** The printing section's uses, 300, 150 and 72 DPI, with a full stop. */
export const PRINT_USES = [300, 150, 72].map((dpi) => ({ dpi, use: dpiUse(dpi).text }));
