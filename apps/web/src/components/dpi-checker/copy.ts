import {
  CM_PER_INCH,
  type CheckerSize,
  DPI_SIZES,
  largestSharp,
  photoCrop,
  pixelSize,
  printDpi,
  printSize,
  type Size,
  type Unit,
  type Verdict,
  VERDICT_CHECK,
  VERDICTS,
  writeConverted,
  writeDpi,
} from "@framesizes/sizes";

import type { QualityLevel } from "@/components/ui/quality-badge";

import type { Note, SideKey, Source, Stored } from "./state";

/*
 * Q2's words: every sentence the checker builds, and every number the page prints, from the size
 * engine. Lengths come in both units so the markup can wrap each pair in `U`.
 */

const NAME: Record<SideKey, string> = { w: "width", h: "height" };

/** {@link openspec/specs/dpi-checker/spec.md#requirement-the-visitors-image-stays-on-the-device} */
export const PRIVACY = "JPEG or PNG. Your file stays on your device.";

/** Both units of one size, in inches. */
export const both = (inches: Size) => ({
  in: writeConverted(inches, "in"),
  cm: writeConverted({ w: inches.w * CM_PER_INCH, h: inches.h * CM_PER_INCH }, "cm"),
});

const pixelText = ({ w, h }: Size) => `${w} × ${h}`;

// The widget.

/** "photo" for the sample, "image" for a file or typed pixels. */
export const noun = (source: Source) => (source.kind === "sample" ? "photo" : "image");

/**
 * The file row's two lines; `tail` shows from 48 rem of widget width.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-widget-opens-on-the-sample-photo}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-typed-pixels-check-a-size-with-no-file}
 */
export function fileRow(source: Source, pixels: Size | undefined) {
  const sub = pixels ? `${pixelText(pixels)} px` : "Type a width and a height";
  if (source.kind === "sample")
    return { title: "Sample photo", sub, tail: ", the size of a phone photo" };
  if (source.kind === "file") return { title: `Your image · ${source.name}`, sub, tail: "" };
  return { title: "Typed size", sub, tail: "" };
}

/**
 * The line on the DPI a file's header stores, or none.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-stored-dpi-shows-beside-the-real-answer}
 */
export function storedLine(stored: Stored): string | null {
  if (stored === null) return null;
  if (stored === "none")
    return "The file stores no DPI. That changes nothing: the pixels set the print.";
  const dpi = stored.x === stored.y ? String(stored.x) : `${stored.x} × ${stored.y}`;
  return `The file says ${dpi} DPI. That number does not change the print; the pixels do.`;
}

/** {@link openspec/specs/dpi-checker/spec.md#requirement-a-picked-image-replaces-the-one-shown} */
export function noteText(note: Note): string {
  switch (note) {
    case "opened":
      return "Your photo is in. Every size shows its DPI.";
    case "replaced":
      return "New photo. Every size shows its new DPI.";
    case "back":
      return "The sample photo is back.";
    case "notimg":
      return "This file is not an image. Choose a JPEG or a PNG.";
    case "decode":
      return "Your browser cannot open this file. Try a JPEG or a PNG.";
  }
}

export const isError = (note: Note) => note === "notimg" || note === "decode";
export const ERROR_SUB = "The last image stays.";
export const readingText = (mb: number | null) =>
  `Opening your photo…${mb === null ? "" : ` (${mb} MB)`}`;

/** The engine's verdicts as the design system's badge levels. */
export const LEVEL: Record<Verdict, QualityLevel> = { close: "good", far: "fair", soft: "poor" };
export const word = (v: Verdict) => VERDICTS.find((x) => x.id === v)?.word ?? "";

/** "Wallet" for the wallet print; every other id as written: "8x10", "A4". */
export const sizeName = (id: string) => (id === "wallet" ? "Wallet" : id);

export const SUMMARY = "Largest print sizes";
export const summaryTitle = (n: string) => `Largest print sizes for this ${n}`;
export const SUMMARY_ERROR = "The sizes show once the marked field is fixed.";
export const FAR_NONE = "No size on the list.";

/**
 * A summary card: the largest size at that verdict, or why there is none.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-summary-names-the-largest-size-for-each-verdict}
 */
export function card(pixels: Size, verdict: "close" | "far") {
  const best = (largestSharp(pixels, "in") ?? {})[verdict];
  if (best) return { name: `Up to ${sizeName(best.print.id)}`, dpi: writeDpi(best.dpi) };
  if (verdict === "far") return { none: FAR_NONE };
  const first = DPI_SIZES[0] as CheckerSize;
  const smallest = printDpi(pixels, first);
  const what = first.id === "wallet" ? "a wallet print" : first.id;
  return {
    none: `No size on the list. The smallest, ${what}, is ${smallest ? writeDpi(smallest.dpi) : ""}.`,
  };
}

/** "Uncropped, the whole photo is 13.44 × 10.08 in at 300 DPI and 26.88 × 20.16 in at 150 DPI." */
export function wholeLine(pixels: Size, n: string, unit: Unit) {
  const at = (dpi: number) => writeConverted(printSize(pixels, dpi, unit) as Size, unit);
  return `Uncropped, the whole ${n} is ${at(300)} at 300 DPI and ${at(150)} at 150 DPI.`;
}

/** The pieces of the whole line, so the markup can wrap each length in `U`. */
export function wholeSizes(pixels: Size) {
  const at = (dpi: number) => ({
    in: writeConverted(printSize(pixels, dpi, "in") as Size, "in"),
    cm: writeConverted(printSize(pixels, dpi, "cm") as Size, "cm"),
  });
  return { at300: at(300), at150: at(150) };
}

export const TABLE_TITLE = "DPI calculator: this image at every print size";

/** The table meta: prints turn to the image. */
export const meta = (pixels: Size, n: string) =>
  pixels.w > pixels.h ? `Prints turned landscape, like the ${n}` : `Prints upright, like the ${n}`;

/**
 * The checker's groups, each an id list in `DPI_SIZES`' order.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-table-gives-every-sizes-dpi-and-verdict}
 */
export const GROUPS = [
  { name: "Photo prints", ids: ["wallet", "4x6", "5x7", "8x10", "8.5x11", "11x14"] },
  {
    name: "Large prints and posters",
    ids: ["11x17", "12x18", "16x20", "18x24", "20x30", "24x36"],
  },
  { name: "Square prints", ids: ["8x8", "12x12"] },
  { name: "A sizes", ids: ["A4", "A3", "A2", "A1"] },
] as const;

/** The table's header labels: desktop, then phone. */
export const COLUMNS = {
  size: { desk: "Size", phone: "Size, px at 300 DPI" },
  print: "Print size",
  dpi: "DPI",
  quality: { desk: "Print quality", phone: "DPI, quality" },
  needs: "Needs at 300 DPI",
};

export const TAGS = { close: "Largest sharp up close", far: "Largest from a few feet away" };
export const YOUR_SIZE = "Your size";

/** A row's cells: the DPI and the pixels needed, desktop then phone. */
export const dpiCell = (dpi: number) => ({
  desk: writeDpi(dpi).slice(0, -4),
  phone: writeDpi(dpi),
});
export const needsCell = (needs: Size) => ({
  desk: pixelText(needs),
  phone: `${pixelText(needs)} px`,
});

// "Check a print size".

export const PRINT_LABELS: Record<SideKey, string> = { w: "Print width", h: "Print height" };
export const printPlaceholder = (key: SideKey, unit: Unit) =>
  unit === "cm" ? (key === "w" ? "25.4" : "27.94") : key === "w" ? "10" : "11";

/** {@link openspec/specs/dpi-checker/spec.md#scenario-empty-half-typed-and-wrong} */
export function printError(kind: "notNumber" | "zero", key: SideKey, unit: Unit) {
  if (kind === "zero") return `Enter a ${NAME[key]} above 0 ${unit}.`;
  return unit === "in" ? "Use a number, like 10 or 8 1/2." : "Use a number, like 25.4.";
}

/** The readout with no result. */
export function printEmpty(status: "empty" | "half" | "error") {
  if (status === "empty") return "Type a print size, like 10 × 11, to see its DPI.";
  if (status === "half") return "Type the other side too.";
  return "The DPI shows once the marked field is fixed.";
}

/** "Your 10 × 11 in print", the size as typed in the header's unit. */
export const typedTitle = (inches: Size, unit: Unit) => `Your ${both(inches)[unit]} print`;
export const needsLine = (needs: Size) => `Needs ${pixelText(needs)} px at 300 DPI`;

// The page's numbers.

const PHONE = { w: 4032, h: 3024 };
const dpiAt = (pixels: Size, print: Size) =>
  writeDpi((printDpi(pixels, print) as { dpi: number }).dpi);
const crop8x10 = photoCrop({ width: PHONE.w, height: PHONE.h }, { w: 8, h: 10 });
if (!crop8x10) throw new Error("no 8x10 crop of the phone photo");

/** Numbers the page's copy quotes. */
export const FACTS = {
  /** "378 DPI", "189 DPI": the answer paragraph. */
  at8x10: dpiAt(PHONE, { w: 8, h: 10 }),
  at16x20: dpiAt(PHONE, { w: 16, h: 20 }),
  /** The formula's kept pixels across 10 in: 3780. */
  kept8x10: Math.round(crop8x10.kept.w),
  keptH8x10: Math.round(crop8x10.kept.h),
  /** "6.25%" */
  cut8x10: `${Number((crop8x10.cut * 100).toPrecision(12))}%`,
  /** "302 DPI": a 10x11 print of the phone photo. */
  at10x11: dpiAt(PHONE, { w: 10, h: 11 }),
  /** "1050 × 1500 px" */
  px3p5x5: `${pixelText(pixelSize({ w: 3.5, h: 5 }, 300) as Size)} px`,
  /** "1200 × 1800 px", "2400 × 3000 px" */
  px4x6: `${pixelText(pixelSize({ w: 4, h: 6 }, 300) as Size)} px`,
  px8x10: `${pixelText(pixelSize({ w: 8, h: 10 }, 300) as Size)} px`,
};

/** The formula card's example: "3780 px ÷ 10 in = 378 DPI". */
export const FORMULA = `${FACTS.kept8x10} px ÷ 10 in = ${FACTS.at8x10}`;

/**
 * The verdict cards: each word with its edges from the engine.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-how-to-check-dpi-explains-the-check}
 */
export const VERDICT_CARDS = VERDICTS.map((v, i) => {
  const above = VERDICTS[i - 1];
  const edge =
    i === 0
      ? `${v.min} DPI and up`
      : v.min === 0
        ? `Under ${above?.min ?? 0} DPI`
        : `${v.min} to ${(above?.min ?? 0) - 1} DPI`;
  return { id: v.id, level: LEVEL[v.id], word: v.word, edge };
});

/**
 * The 300 DPI list: six sizes with their pixels at 300 and 150 DPI.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-300-dpi-why-labs-ask-for-it-gives-pixels-per-size}
 */
export const AT_300 = (
  [
    [3.5, 5],
    [4, 6],
    [5, 7],
    [8, 10],
    [16, 20],
    [24, 36],
  ] as const
).map(([w, h]) => ({
  id: `${w}x${h}`,
  dims: both({ w, h }),
  px: `${pixelText(pixelSize({ w, h }, 300) as Size)} px`,
  others: `150 DPI: ${pixelText(pixelSize({ w, h }, 150) as Size)}`,
}));

const best = (pixels: Size, verdict: "close" | "far") => {
  const b = (largestSharp(pixels, "in") ?? {})[verdict];
  return b ? `${sizeName(b.print.id)} · ${writeDpi(b.dpi)}` : "None";
};

/**
 * The resolution table: five common files and the largest size each prints at 300 and 150 DPI.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-photo-resolution-for-printing-lists-common-files}
 */
export const RESOLUTION = (
  [
    ["24 MP camera", 6000, 4000],
    ["12 MP phone photo", 4032, 3024],
    ["Phone screenshot", 1170, 2532],
    ["Small file", 1200, 1800],
    ["Web image", 800, 600],
  ] as const
).map(([file, w, h]) => ({
  file,
  px: pixelText({ w, h }),
  close: best({ w, h }, "close"),
  far: best({ w, h }, "far"),
}));

const [year, month] = VERDICT_CHECK.date.split("-").map(Number) as [number, number];
const monthName = new Date(Date.UTC(year, month - 1)).toLocaleString("en-US", {
  month: "long",
  timeZone: "UTC",
});

/**
 * The line under the widget, the month from the engine's check record.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-source-line-says-where-the-verdict-edges-come-from}
 */
export const SOURCE = `Verdict edges, 300 and 150 DPI, from photo labs’ and print shops’ file guides, checked ${monthName} ${year}.`;
