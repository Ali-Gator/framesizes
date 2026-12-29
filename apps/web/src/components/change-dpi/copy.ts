import {
  CM_PER_INCH,
  DEFAULT_DPI,
  DPI_PRESETS,
  type DpiFormat,
  MAX_STORED_DPI,
  printSize,
  type Size,
  writeLength,
} from "@framesizes/sizes";

import {
  both,
  FACTS as CHECKER_FACTS,
  noteText as checkerNote,
  noun,
} from "@/components/dpi-checker/copy";
import { SAMPLE } from "@/components/dpi-checker/state";
import { DPI_ERRORS } from "@/components/pixels-inches/copy";

import type { NewDpiError, Note, Source, Stored } from "./state";

/*
 * Q3's words: every sentence the widget builds, and every number the page prints, from the size
 * engine. Lengths come in both units so the markup can wrap each pair in `U`.
 */

export const pixelText = ({ w, h }: Size) => `${w} × ${h}`;

/** A print size in both units, from inches. */
export const sizeOf = both;

const storedDpis = (stored: Exclude<Stored, "none">) =>
  stored.x === stored.y ? String(stored.x) : `${stored.x} × ${stored.y}`;

/** "72 DPI", "200 × 100 DPI" or "None stored". */
export const beforeDpi = (stored: Stored) =>
  stored === "none" ? "None stored" : `${storedDpis(stored)} DPI`;

/** {@link openspec/specs/change-dpi/spec.md#requirement-the-file-row-says-what-the-file-stores} */
export const storedText = (stored: Stored) =>
  stored === "none"
    ? "The file stores no DPI, so it has no print size yet."
    : `The file says ${storedDpis(stored)} DPI.`;

/**
 * {@link openspec/specs/change-dpi/spec.md#requirement-a-picked-image-replaces-the-one-shown}
 * {@link openspec/specs/change-dpi/spec.md#requirement-a-file-the-page-cannot-change-is-refused-at-the-pick}
 */
export function noteText(note: Note, dpi: number | undefined): string {
  const stays = dpi === undefined ? "" : ` Your DPI stays at ${dpi}.`;
  switch (note) {
    case "opened":
      return "Your image is in. Set a DPI, then download.";
    case "replaced":
      return `New image.${stays}`;
    case "back":
      return `The sample photo is back.${stays}`;
    case "notimg":
    case "decode":
      return checkerNote(note);
    case "format":
      return "This page changes JPEG and PNG files. Save the image as a JPEG or PNG first.";
    case "locked":
      return "The DPI in this file cannot be changed. Save a new copy from a photo app, then choose that.";
  }
}

/** A note that a pick was refused: shown as an error, with Q2's "The last image stays." */
export const isRefusal = (note: Note) =>
  note !== "opened" && note !== "replaced" && note !== "back";

/**
 * The line under the DPI row: what a preset is for, the line for a DPI of one's own, or how a
 * grouped number was read.
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-new-dpi-comes-from-a-chip-or-the-other-field}
 */
export function chosenLine(dpi: number, groupedText?: string) {
  const preset = DPI_PRESETS.find((p) => p.dpi === dpi);
  let text = `your own DPI. Any whole number from 1 to ${MAX_STORED_DPI} works.`;
  if (groupedText !== undefined) text = `read from “${groupedText.trim()}”.`;
  else if (dpi === DEFAULT_DPI) text = "What photo labs ask for.";
  else if (preset) text = `${preset.use}.`;
  return { key: `${dpi} DPI:`, text };
}

/** {@link openspec/specs/change-dpi/spec.md#requirement-a-wrong-dpi-is-named-at-its-field} */
export function errorText(error: NewDpiError): string {
  if (error === "over") return `Enter a DPI of ${MAX_STORED_DPI} or less.`;
  if (error === "under") return "DPI is a whole number here. Use 1 or more.";
  if (typeof error === "object")
    return `DPI is a whole number here. Use ${error.below} or ${error.above}.`;
  return DPI_ERRORS[error];
}

/**
 * What the new DPI does to the image shown, the first sentence set in bold, and a note when one DPI
 * for both sides changes the print's shape.
 * {@link openspec/specs/change-dpi/spec.md#requirement-one-line-says-what-the-change-does}
 */
export function changeLine(
  source: Source,
  stored: Stored,
  dpi: number,
): { shape?: string; lines: string[] } {
  const same = `Same pixels, so the ${noun(source)}`;
  const noSharper = `${same} is no sharper.`;
  if (stored === "none") return { lines: [noSharper, "The file only gains a print size."] };
  if (stored.x !== stored.y)
    return {
      shape: `One DPI for both sides changes this print’s shape: next to before, it prints ${stored.x > stored.y ? "squashed" : "stretched"}.`,
      lines: [noSharper],
    };
  if (stored.x === dpi) {
    const says = `This file already says ${dpi} DPI.`;
    if (source.kind === "sample") return { lines: [says] };
    return { lines: [says, "The download is the same image at the same print size."] };
  }
  return dpi > stored.x
    ? { lines: [noSharper, "It only prints smaller at this DPI."] }
    : { lines: [`${same} loses nothing.`, "It only prints bigger at this DPI."] };
}

/** {@link openspec/specs/change-dpi/spec.md#requirement-the-download-says-how-it-went} */
export function downloadLabel(dpi: number | undefined, making: boolean) {
  if (making) return "Making your file…";
  return dpi === undefined ? "Download" : `Download at ${dpi} DPI`;
}

/** {@link openspec/specs/change-dpi/spec.md#requirement-the-sample-has-no-download} */
export const sampleLine = (dpi: number | undefined) =>
  dpi === undefined
    ? "This is the sample. Fix the DPI, then choose a photo."
    : `This is the sample. Choose a photo to download it at ${dpi} DPI.`;

const EXTENSION: Record<DpiFormat, string> = { jpeg: ".jpg", png: ".png" };

const IMAGE_NAME = /^(.+)(\.(?:jpe?g?|jfif|pjpe?g?|a?png|webp|gif|avif|hei[cf]|bmp|tiff?))$/is;

/**
 * "IMG_2041.jpg" at 300 DPI is "IMG_2041-300dpi.jpg".
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-downloads-name-says-its-dpi}
 */
export function fileName(name: string, dpi: number, format: DpiFormat) {
  // Only an image's extension counts: "Scan 2026.12.29" has a dot and none.
  const [, stem = name, extension = EXTENSION[format]] = IMAGE_NAME.exec(name) ?? [];
  return `${stem}-${dpi}dpi${extension}`;
}

/** The box each drawing fits in, CSS px, by the widget's width. */
export const BOXES = { desk: { w: 222, h: 166 }, phone: { w: 142, h: 62 } };

/**
 * The two prints' drawn sizes, at one scale per width, never under 4 × 3 px.
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-print-before-and-after-is-drawn-at-one-scale}
 */
export function drawn(before: Size | undefined, after: Size | undefined) {
  const shown = [before, after].filter((s) => s !== undefined);
  const fit = (size: Size, box: Size): Size => {
    const k = Math.min(...shown.map((s) => Math.min(box.w / s.w, box.h / s.h)));
    return { w: Math.max(4, Math.round(size.w * k)), h: Math.max(3, Math.round(size.h * k)) };
  };
  const at = (size: Size | undefined) =>
    size && { desk: fit(size, BOXES.desk), phone: fit(size, BOXES.phone) };
  return { before: at(before), after: at(after) };
}

// The page's numbers.

const PHONE = { w: SAMPLE.width, h: SAMPLE.height };
const inchesAt = (dpi: number) => printSize(PHONE, dpi, "in") as Size;
const wide = (dpi: number) => ({
  in: writeLength(inchesAt(dpi).w, "in"),
  cm: writeLength(inchesAt(dpi).w * CM_PER_INCH, "cm"),
});

/** Numbers the page's copy quotes, for a 4032 × 3024 px photo. */
export const FACTS = {
  px: `${pixelText(PHONE)} px`,
  at72: both(inchesAt(72)),
  at300: both(inchesAt(300)),
  wide72: wide(72),
  wide300: wide(300),
  at8x10: CHECKER_FACTS.at8x10,
  at16x20: CHECKER_FACTS.at16x20,
};

/** {@link openspec/specs/change-dpi/spec.md#requirement-a-table-shows-one-photo-at-four-dpis} */
export const TABLE = DPI_PRESETS.map(({ dpi }) => ({
  dpi,
  size: both(inchesAt(dpi)),
  px: pixelText(PHONE),
}));
