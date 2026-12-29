/**
 * Q2, the DPI checker: a file's DPI at a print size, its verdict, the checker's sizes, the largest
 * size each verdict reaches, and the DPI a JPEG or PNG stores in its header. The verdict edges are
 * checked in the t18-dpi-checker-engine change (`verification.md`).
 * @see openspec/specs/size-engine/spec.md
 */
import { PHOTO_PRINTS, photoCrop } from "./photo-prints";
import { printSize } from "./pixels";
import { POSTER_CHART } from "./poster-sizes";
import { CM_PER_INCH, type Size, type Unit } from "./units";

export type Verdict = "close" | "far" | "soft";

/**
 * The verdicts, best first: each holds from `min` DPI up to the one before it.
 * {@link openspec/specs/size-engine/spec.md#requirement-every-dpi-gets-one-of-three-verdicts-with-a-word-each}
 */
export const VERDICTS: readonly { id: Verdict; min: number; word: string }[] = [
  { id: "close", min: 300, word: "Sharp up close" },
  { id: "far", min: 150, word: "Sharp from a few feet away" },
  { id: "soft", min: 0, word: "May look soft" },
];

/**
 * When and against what the verdict edges were checked (`verification.md` of t18-dpi-checker-engine).
 * {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-verdicts-say-when-and-against-what-they-were-checked}
 */
export const VERDICT_CHECK: {
  date: string;
  sources: readonly { name: string; url: string; backs: readonly (300 | 150)[] }[];
} = {
  date: "2026-12-21",
  sources: [
    {
      name: "Pro Lab",
      url: "https://prolab.helpkit.so/design--editing-help/7NLx2KPdNGGEV6vqCjvyM4/file-resolution--quality-requirements-dpi-pixels--print-quality/7NLx2KPdNLtcCGPBH2Mcpz",
      backs: [300, 150],
    },
    {
      name: "Vistaprint",
      url: "https://vistaprint.com/hub/poster-printing-preparation-guide",
      backs: [300, 150],
    },
    {
      name: "HP Large Format",
      url: "https://largeformat.hp.com/uk/blog/what-is-the-best-image-resolution-for-printing-posters",
      backs: [300, 150],
    },
  ],
};

/** A size on the DPI checker's list, upright, in inches. */
export interface CheckerSize extends Size {
  id: string;
}

const CHECKER_IDS = [
  "wallet",
  "4x6",
  "5x7",
  "8x10",
  "8.5x11",
  "11x14",
  "11x17",
  "12x18",
  "16x20",
  "18x24",
  "20x30",
  "24x36",
  "8x8",
  "12x12",
  "A4",
  "A3",
  "A2",
  "A1",
];

/**
 * The checker's print sizes, in order, taken by id from the photo print and poster charts.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-checker-lists-its-print-sizes}
 */
export const DPI_SIZES: readonly CheckerSize[] = CHECKER_IDS.map((id) => {
  const s = [...PHOTO_PRINTS, ...POSTER_CHART].find((p) => p.id === id);
  if (!s) throw new Error(`${id} is not a photo print or poster chart size`);
  return { id, w: s.w, h: s.h };
});

/** A print turned to the file, the file's DPI there, the share it cuts and the verdict. */
export interface PrintDpi<T extends Size> {
  print: T;
  /** Unrounded, binary rounding error removed. */
  dpi: number;
  cut: number;
  verdict: Verdict;
}

/** {@link openspec/specs/size-engine/spec.md#requirement-pixels-that-are-not-whole-or-a-print-size-that-is-not-positive-get-no-dpi} */
const wholePixels = (n: number) => Number.isInteger(n) && n >= 1;
/** 12 significant digits drop the binary error in 1500 / 5 → 299.99999…. */
const clean = (n: number) => Number(n.toPrecision(12));
const verdictOf = (dpi: number): Verdict => VERDICTS.find((v) => dpi >= v.min)?.id ?? "soft";

/**
 * A file's DPI at a print size, the print turned to the file and cropped to fill by `photoCrop`.
 * A size typed in cm is divided by 2.54 first; the returned print is in inches.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-files-pixel-size-at-a-print-size-gives-its-dpi}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-typed-print-size-gets-the-same-dpi-as-a-listed-one}
 * `photoCrop` refuses a print side that is not positive and finite.
 * {@link openspec/specs/size-engine/spec.md#requirement-pixels-that-are-not-whole-or-a-print-size-that-is-not-positive-get-no-dpi}
 */
export function printDpi<T extends Size>(
  pixels: Size,
  print: T,
  unit: Unit = "in",
): PrintDpi<T> | undefined {
  if (!wholePixels(pixels.w) || !wholePixels(pixels.h)) return undefined;
  const inches =
    unit === "cm" ? { ...print, w: print.w / CM_PER_INCH, h: print.h / CM_PER_INCH } : print;
  const crop = photoCrop({ width: pixels.w, height: pixels.h }, inches);
  if (!crop) return undefined;
  const dpi = clean(crop.kept.w / crop.print.w);
  return { print: crop.print, dpi, cut: crop.cut, verdict: verdictOf(dpi) };
}

/**
 * A DPI as a whole number rounded down: "274 DPI".
 * {@link openspec/specs/size-engine/spec.md#requirement-a-dpi-is-written-as-a-whole-number-rounded-down}
 */
export function writeDpi(dpi: number): string {
  return `${Math.floor(clean(dpi))} DPI`;
}

/** The largest listed size per verdict, and the whole file uncropped at 300 and 150 DPI. */
export interface Largest {
  close?: PrintDpi<CheckerSize>;
  far?: PrintDpi<CheckerSize>;
  at300: Size;
  at150: Size;
}

const area = ({ w, h }: Size) => w * h;

/**
 * For `close` and `far`, the largest checker size (the earlier on a tie) at that verdict or better.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-file-gets-the-largest-listed-size-that-stays-sharp}
 */
export function largestSharp(pixels: Size, unit: Unit): Largest | undefined {
  const at300 = printSize(pixels, 300, unit);
  const at150 = printSize(pixels, 150, unit);
  if (!at300 || !at150) return undefined;
  const all = DPI_SIZES.map((s) => printDpi(pixels, s)).filter((r) => r !== undefined);
  const largest = (min: number) =>
    all
      .filter((r) => r.dpi >= min)
      .reduce<PrintDpi<CheckerSize> | undefined>(
        (best, r) => (!best || area(r.print) > area(best.print) ? r : best),
        undefined,
      );
  const minOf = (id: Verdict) => VERDICTS.find((v) => v.id === id)?.min ?? Infinity;
  const close = largest(minOf("close"));
  const far = largest(minOf("far"));
  return { ...(close && { close }), ...(far && { far }), at300, at150 };
}

/** A stored DPI per side, or none for no unit or a zero, infinite or missing density. */
function toDpi(
  x: number,
  y: number,
  perInch: number | undefined,
): { x: number; y: number } | undefined {
  if (perInch === undefined) return undefined;
  const dx = Math.round(x * perInch);
  const dy = Math.round(y * perInch);
  return Number.isFinite(dx) && Number.isFinite(dy) && dx > 0 && dy > 0
    ? { x: dx, y: dy }
    : undefined;
}

const ascii = (v: DataView, at: number, text: string) =>
  [...text].every((c, i) => v.getUint8(at + i) === c.charCodeAt(0));

/** JFIF APP0 payload: units at 7 (1 inch, 2 cm), X and Y density at 8 and 10. */
function jfif(v: DataView) {
  if (!ascii(v, 0, "JFIF\0")) return undefined;
  const unit = v.getUint8(7);
  return toDpi(
    v.getUint16(8),
    v.getUint16(10),
    unit === 1 ? 1 : unit === 2 ? CM_PER_INCH : undefined,
  );
}

/** EXIF APP1 payload: IFD0's XResolution, YResolution and ResolutionUnit (2 inch by default, 3 cm). */
function exif(v: DataView) {
  if (!ascii(v, 0, "Exif\0\0")) return undefined;
  const tiff = 6;
  const order = v.getUint16(tiff);
  if (order !== 0x4949 && order !== 0x4d4d) return undefined;
  const le = order === 0x4949;
  if (v.getUint16(tiff + 2, le) !== 42) return undefined;
  const ifd = tiff + v.getUint32(tiff + 4, le);
  let x: number | undefined;
  let y: number | undefined;
  let unit = 2;
  for (let i = 0, n = v.getUint16(ifd, le); i < n; i++) {
    const e = ifd + 2 + 12 * i;
    const tag = v.getUint16(e, le);
    if (tag === 0x0128) unit = v.getUint16(e + 8, le);
    if (tag === 0x011a || tag === 0x011b) {
      const at = tiff + v.getUint32(e + 8, le);
      const value = v.getUint32(at, le) / v.getUint32(at + 4, le);
      if (tag === 0x011a) x = value;
      else y = value;
    }
  }
  if (x === undefined || y === undefined) return undefined;
  return toDpi(x, y, unit === 2 ? 1 : unit === 3 ? CM_PER_INCH : undefined);
}

/** Read one segment, treating a segment cut short or malformed as holding nothing. */
function attempt<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

/** A header's DPI, and whether its bytes ran out before the image data, the end or a whole pHYs. */
interface Scan {
  dpi?: { x: number; y: number };
  cut: boolean;
}

/**
 * A JPEG's whole segments up to its image data, each payload's start and length, and how the walk
 * ended: at the image data, at the end marker without any, at a malformed byte, or out of bytes.
 */
export function jpegSegments(bytes: Uint8Array): {
  segments: { marker: number; start: number; length: number }[];
  end: "data" | "end" | "malformed" | "cut";
} {
  const segments: { marker: number; start: number; length: number }[] = [];
  let p = 2;
  while (p < bytes.length) {
    const marker = bytes[p + 1];
    if (bytes[p] !== 0xff) return { segments, end: "malformed" };
    if (marker === undefined) break;
    if (marker === 0xff) {
      p += 1; // fill byte
      continue;
    }
    if (marker === 0xda) return { segments, end: "data" };
    if (marker === 0xd9) return { segments, end: "end" };
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      p += 2; // no length
      continue;
    }
    if (p + 4 > bytes.length) break;
    const length = ((bytes[p + 2] ?? 0) << 8) | (bytes[p + 3] ?? 0);
    if (length < 2) return { segments, end: "malformed" };
    if (p + 2 + length > bytes.length) break;
    segments.push({ marker, start: p + 4, length: length - 2 });
    p += 2 + length;
  }
  return { segments, end: "cut" };
}

/**
 * A PNG's chunks up to its end chunk, each one's data start and length, and whether the end chunk is
 * whole. The last chunk's data may run past the bytes.
 */
export function pngChunks(bytes: Uint8Array): {
  chunks: { type: string; start: number; length: number }[];
  whole: boolean;
} {
  const chunks: { type: string; start: number; length: number }[] = [];
  const head = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  let p = 8;
  while (p + 8 <= bytes.length) {
    const length = head.getUint32(p);
    const type = String.fromCharCode(...bytes.subarray(p + 4, p + 8));
    chunks.push({ type, start: p + 8, length });
    p += 12 + length;
    if (type === "IEND") return { chunks, whole: p <= bytes.length };
  }
  return { chunks, whole: false };
}

function scanJpeg(bytes: Uint8Array): Scan {
  const { segments, end } = jpegSegments(bytes);
  let fromJfif: ReturnType<typeof jfif>;
  let fromExif: ReturnType<typeof exif>;
  for (const { marker, start, length } of segments) {
    const payload = new DataView(bytes.buffer, bytes.byteOffset + start, length);
    if (marker === 0xe0) fromJfif ??= attempt(() => jfif(payload));
    if (marker === 0xe1) fromExif ??= attempt(() => exif(payload));
  }
  return { dpi: fromExif ?? fromJfif, cut: end === "cut" };
}

function scanPng(bytes: Uint8Array): Scan {
  for (const { type, start, length } of pngChunks(bytes).chunks) {
    if (type === "pHYs") {
      if (length < 9) return { cut: false }; // malformed
      if (start + 9 > bytes.length) return { cut: true };
      const v = new DataView(bytes.buffer, bytes.byteOffset + start, 9);
      const perInch = v.getUint8(8) === 1 ? 0.0254 : undefined;
      return { dpi: toDpi(v.getUint32(0), v.getUint32(4), perInch), cut: false };
    }
    if (type === "IDAT" || type === "IEND") return { cut: false };
  }
  return { cut: true };
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export const isJpeg = (bytes: Uint8Array) => bytes[0] === 0xff && bytes[1] === 0xd8;
export const isPng = (bytes: Uint8Array) => PNG_SIGNATURE.every((b, i) => bytes[i] === b);

/** The header scan of a JPEG or a PNG; none for any other format. */
function scan(bytes: Uint8Array): Scan | undefined {
  if (isJpeg(bytes)) return scanJpeg(bytes);
  if (isPng(bytes)) return scanPng(bytes);
  return undefined;
}

/**
 * The DPI a JPEG (EXIF first, else JFIF) or PNG (pHYs) stores in its header, each side to the
 * nearest whole DPI; none for another format, no density, no unit, or a header cut short.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-jpeg-or-png-files-stored-dpi-is-read-from-its-header}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-file-with-no-readable-stored-dpi-gets-none}
 */
export function storedDpi(bytes: Uint8Array): { x: number; y: number } | undefined {
  return scan(bytes)?.dpi;
}

/**
 * Whether a JPEG's or PNG's header runs past the given first bytes, so that a density may sit in the
 * rest; false for a header read to its end or malformed, another format and no bytes.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-header-cut-short-is-told-apart-from-one-with-no-density}
 */
export function headerCut(bytes: Uint8Array): boolean {
  return scan(bytes)?.cut ?? false;
}
