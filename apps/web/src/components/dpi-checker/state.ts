import {
  CM_PER_INCH,
  type CheckerSize,
  DPI_SIZES,
  headerCut,
  largestSharp,
  type Largest,
  pixelSize,
  printDpi,
  type PrintDpi,
  readLength,
  readPixels,
  type Size,
  storedDpi,
  type Unit,
} from "@framesizes/sizes";

import { groupedHint, pixelError, type SideKey } from "@/components/pixels-inches/copy";
import { fieldForm } from "@/components/pixels-inches/state";

import { printError } from "./copy";

/*
 * Q2's widget state: one pure reducer. The image shown (the sample, a picked file or typed pixels),
 * the pixel fields' text, the typed print size and the upload's note; everything shown is read from
 * it by `read`, so the summary, the table and the typed size always agree on one image.
 */

export type { SideKey };

/**
 * The DPI a file's header stores: per side, "none", or null when that is not known: a format the
 * reader skips, or a header that runs past the part read.
 */
export type Stored = { x: number; y: number } | "none" | null;

export interface FileSource {
  kind: "file";
  url: string;
  width: number;
  height: number;
  name: string;
  stored: Stored;
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * What a file's first bytes say it stores: a JPEG or a PNG gets its density, "none", or null when
 * its header runs past those bytes with no density found, since one may follow; any other format
 * gets null, since HEIC or WebP may carry a density the reader does not look for.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-stored-dpi-shows-beside-the-real-answer}
 */
export function storedOf(bytes: Uint8Array): Stored {
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = PNG.every((b, i) => bytes[i] === b);
  if (!jpeg && !png) return null;
  return storedDpi(bytes) ?? (headerCut(bytes) ? null : "none");
}

export type Source = { kind: "sample" } | FileSource | { kind: "typed" };

/** A print side as typed, in the unit it was typed in; `exact` inches when a link set it. */
export interface Side {
  text: string;
  unit: Unit;
  exact: number | null;
}

export type Note = "opened" | "replaced" | "back" | "notimg" | "decode";

export interface State {
  source: Source;
  /** The pixel fields' text. */
  pw: string;
  ph: string;
  /** "Check a print size". */
  printW: Side;
  printH: Side;
  note?: Note;
  /** A file is being read; `mb` in whole MB for a file of 1 MB or more. */
  reading?: { mb: number | null };
}

export type Action =
  | { type: "reading"; bytes: number }
  | { type: "loaded"; file: Omit<FileSource, "kind"> }
  | { type: "failed"; kind: "notimg" | "decode" }
  | { type: "sample" }
  | { type: "pixel"; side: SideKey; text: string }
  | { type: "clearPixels" }
  | { type: "print"; side: SideKey; text: string; unit: Unit }
  | { type: "clearPrint" }
  | { type: "load"; state: State };

/**
 * PH1's drawn sample photo: the engine reads these numbers, not the decoded SVG.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-widget-opens-on-the-sample-photo}
 */
export const SAMPLE = { url: "/photo-print-sizes/sample.svg", width: 4032, height: 3024 };

const empty: Side = { text: "", unit: "in", exact: null };

export const INITIAL: State = {
  source: { kind: "sample" },
  pw: "",
  ph: "",
  printW: empty,
  printH: empty,
};

/** The pixels of a sample or a file; typed pixels come from the fields. */
function shownPixels(source: Source): Size | undefined {
  if (source.kind === "sample") return { w: SAMPLE.width, h: SAMPLE.height };
  if (source.kind === "file") return { w: source.width, h: source.height };
  return undefined;
}

export interface PixelSide {
  text: string;
  placeholder: string;
  error?: string;
  hint?: string;
  value?: number;
}

export interface PrintSide {
  /** The text the field shows: converted when it was typed in the other unit. */
  text: string;
  error?: string;
  empty: boolean;
  /** Inches. */
  value?: number;
}

export interface Row {
  size: CheckerSize;
  dpi: PrintDpi<CheckerSize>;
  /** Pixels for the turned print at 300 DPI. */
  needs: Size;
}

export interface Typed {
  /** As typed, in inches, not turned. */
  inches: Size;
  dpi: PrintDpi<Size>;
  needs: Size;
}

export interface Read {
  /** The image's pixels; none while a pixel field is in error. */
  pixels?: Size;
  pw: PixelSide;
  ph: PixelSide;
  largest?: Largest;
  rows: Row[];
  print: {
    w: PrintSide;
    h: PrintSide;
    status: "empty" | "half" | "error" | "ok";
    typed?: Typed;
  };
}

/** {@link openspec/specs/dpi-checker/spec.md#requirement-pixel-fields-name-what-is-wrong} */
function pixelSide(text: string, key: SideKey): Omit<PixelSide, "placeholder"> {
  const r = readPixels(text);
  if ("error" in r) return { text, error: pixelError(r, key) };
  return { text, value: r.px, hint: r.grouped ? groupedHint(r.px) : undefined };
}

/**
 * A print side in the header's unit, by Q1's rule: a side typed in the other unit shows converted
 * and keeps its exact value, so switching back shows what was typed.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-a-typed-print-size-gets-its-own-dpi}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-lengths-follow-the-unit-and-pixels-and-dpi-do-not}
 */
function printSide(s: Side, key: SideKey, unit: Unit): PrintSide {
  if (s.text.trim() === "") return { text: s.text, empty: true };
  const typed = readLength(s.text);
  const raw =
    s.exact ?? (typed === undefined ? NaN : s.unit === "cm" ? typed / CM_PER_INCH : typed);
  if (s.unit !== unit && Number.isFinite(raw) && raw > 0)
    return { text: fieldForm(raw, unit), empty: false, value: raw };
  if (s.exact !== null) return { text: s.text, empty: false, value: s.exact };
  if (typed === undefined || !Number.isFinite(typed))
    return { text: s.text, empty: false, error: printError("notNumber", key, unit) };
  if (!(typed > 0)) return { text: s.text, empty: false, error: printError("zero", key, unit) };
  return { text: s.text, empty: false, value: raw };
}

const needsAt300 = (print: Size) => pixelSize(print, 300) as Size;

/**
 * Everything the widget shows, read from the state in the header's unit.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-summary-names-the-largest-size-for-each-verdict}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-table-gives-every-sizes-dpi-and-verdict}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-a-typed-print-size-gets-its-own-dpi}
 */
export function read(state: State, unit: Unit): Read {
  const shown = shownPixels(state.source);
  const placeholder = (n?: number) => (n === undefined ? "" : String(n));
  let pixels = shown;
  let pw: PixelSide = { text: state.pw, placeholder: placeholder(shown?.w) };
  let ph: PixelSide = { text: state.ph, placeholder: placeholder(shown?.h) };
  if (state.source.kind === "typed") {
    pw = { ...pixelSide(state.pw, "w"), placeholder: "" };
    ph = { ...pixelSide(state.ph, "h"), placeholder: "" };
    pixels =
      pw.value !== undefined && ph.value !== undefined ? { w: pw.value, h: ph.value } : undefined;
  }

  const w = printSide(state.printW, "w", unit);
  const h = printSide(state.printH, "h", unit);
  const status =
    w.error || h.error
      ? "error"
      : w.empty && h.empty
        ? "empty"
        : w.empty || h.empty
          ? "half"
          : "ok";
  const print: Read["print"] = { w, h, status };

  if (!pixels) return { pw, ph, rows: [], print };
  const at = pixels;
  const rows = DPI_SIZES.map((size) => {
    const dpi = printDpi(at, size) as PrintDpi<CheckerSize>;
    return { size, dpi, needs: needsAt300(dpi.print) };
  });
  if (status === "ok") {
    const inches = { w: w.value as number, h: h.value as number };
    const dpi = printDpi(at, inches);
    if (dpi) print.typed = { inches, dpi, needs: needsAt300(dpi.print) };
  }
  return { pixels, pw, ph, largest: largestSharp(at, unit), rows, print };
}

/**
 * {@link openspec/specs/dpi-checker/spec.md#requirement-a-picked-image-replaces-the-one-shown}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-typed-pixels-check-a-size-with-no-file}
 */
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "reading":
      return {
        ...state,
        note: undefined,
        reading: { mb: action.bytes >= 1e6 ? Math.round(action.bytes / 1e6) : null },
      };
    case "loaded":
      return {
        ...state,
        source: { kind: "file", ...action.file },
        pw: "",
        ph: "",
        note: state.source.kind === "sample" ? "opened" : "replaced",
        reading: undefined,
      };
    case "failed":
      return { ...state, note: action.kind, reading: undefined };
    case "sample":
      return {
        ...state,
        source: { kind: "sample" },
        pw: "",
        ph: "",
        note: "back",
        reading: undefined,
      };
    case "clearPixels":
      return {
        ...state,
        source: { kind: "sample" },
        pw: "",
        ph: "",
        note: undefined,
        reading: undefined,
      };
    case "pixel": {
      const base = { ...state, note: undefined, reading: undefined };
      if (state.source.kind === "typed")
        return { ...base, [action.side === "w" ? "pw" : "ph"]: action.text };
      // The first keystroke over an image: the other field takes the image's other side.
      const shown = shownPixels(state.source) as Size;
      return action.side === "w"
        ? { ...base, source: { kind: "typed" }, pw: action.text, ph: String(shown.h) }
        : { ...base, source: { kind: "typed" }, pw: String(shown.w), ph: action.text };
    }
    case "print":
      return {
        ...state,
        [action.side === "w" ? "printW" : "printH"]: {
          text: action.text,
          unit: action.unit,
          exact: null,
        },
      };
    case "clearPrint":
      return { ...state, printW: empty, printH: empty };
    case "load":
      return action.state;
  }
}
