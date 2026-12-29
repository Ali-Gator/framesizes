/**
 * Q3, changing an image's DPI: a JPEG's or PNG's bytes with a new stored DPI, and nothing else in the
 * file changed. Which program reads which field is checked in the t19-change-dpi-engine change
 * (`verification.md`).
 * @see openspec/specs/size-engine/spec.md
 */
import { isJpeg, isPng, jpegSegments, pngChunks } from "./dpi";

/**
 * The largest DPI that can be set; the smallest is 1, and only whole numbers are taken.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-jpeg-or-png-file-gets-a-new-stored-dpi}
 */
export const MAX_STORED_DPI = 9999;

export type DpiFormat = "jpeg" | "png";

/**
 * Whether a file is a JPEG or a PNG, by its first bytes; none for any other file.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-file-is-told-apart-as-a-jpeg-a-png-or-neither}
 */
export function dpiFormat(bytes: Uint8Array): DpiFormat | undefined {
  if (isJpeg(bytes)) return "jpeg";
  if (isPng(bytes)) return "png";
  return undefined;
}

/**
 * The whole file's bytes storing `dpi` on both sides, as a new array; none for another format, a
 * file cut short or malformed, EXIF with no room or cut off, or a DPI that is not a whole number in range.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-jpeg-or-png-file-gets-a-new-stored-dpi}
 * {@link openspec/specs/size-engine/spec.md#requirement-setting-a-dpi-changes-nothing-else-in-the-file}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-file-or-a-dpi-that-cannot-be-set-gives-no-new-file}
 */
export function setStoredDpi(bytes: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> | undefined {
  if (!Number.isInteger(dpi) || dpi < 1 || dpi > MAX_STORED_DPI) return undefined;
  const format = dpiFormat(bytes);
  if (format === "jpeg") return setJpeg(bytes, dpi);
  if (format === "png") return setPng(bytes, dpi);
  return undefined;
}

const ascii = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));
const startsWith = (bytes: Uint8Array, head: Uint8Array) => head.every((b, i) => bytes[i] === b);
const viewOf = (bytes: Uint8Array) =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function join(parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

// --- EXIF ---

const TIFF_HEADER = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8]; // "MM", 42, IFD0 at 8
const X_RESOLUTION = 0x011a;
const Y_RESOLUTION = 0x011b;
const RESOLUTION_UNIT = 0x0128;
const SHORT = 3;
const RATIONAL = 5;
const INCH = 2;

/** An IFD0 to stand at `at` in its block: the kept entries, the resolution, and its two values. */
function resolutionIfd(kept: Uint8Array[], next: number, at: number, le: boolean, dpi: number) {
  const entries = [...kept];
  const values = at + 2 + 12 * (kept.length + 3) + 4;
  const add = (tag: number, type: number, write: (v: DataView) => void) => {
    const entry = new Uint8Array(12);
    const v = viewOf(entry);
    v.setUint16(0, tag, le);
    v.setUint16(2, type, le);
    v.setUint32(4, 1, le);
    write(v);
    entries.push(entry);
  };
  add(X_RESOLUTION, RATIONAL, (v) => v.setUint32(8, values, le));
  add(Y_RESOLUTION, RATIONAL, (v) => v.setUint32(8, values + 8, le));
  add(RESOLUTION_UNIT, SHORT, (v) => v.setUint16(8, INCH, le));
  const tag = (entry: Uint8Array) => viewOf(entry).getUint16(0, le);
  entries.sort((a, b) => tag(a) - tag(b));

  const count = new Uint8Array(2);
  viewOf(count).setUint16(0, entries.length, le);
  const tail = new Uint8Array(4 + 16);
  const v = viewOf(tail);
  v.setUint32(0, next, le);
  [dpi, 1, dpi, 1].forEach((n, i) => v.setUint32(4 + 4 * i, n, le));
  return join([count, ...entries, tail]);
}

const newExif = (dpi: number) =>
  join([new Uint8Array(TIFF_HEADER), resolutionIfd([], 0, 8, false, dpi)]);

/**
 * A TIFF block with its resolution at `dpi` per inch, in its own byte order; none when it cannot be
 * read, and `cut` when IFD0 counts more entries than the block holds: a viewer may still read an
 * orientation from the ones that fit, so neither a new block nor a repaired one is safe. The resolution is written in place where the block has room for both sides; else a new IFD0
 * goes at the block's end, so that no offset in the block (a maker note's included) moves.
 */
function withResolution(block: Uint8Array, dpi: number): Uint8Array | "cut" | undefined {
  if (block.length < 8) return undefined;
  const out = new Uint8Array(block);
  const v = viewOf(out);
  const le = v.getUint16(0) === 0x4949;
  if (!le && v.getUint16(0) !== 0x4d4d) return undefined;
  if (v.getUint16(2, le) !== 42) return undefined;
  const ifd = v.getUint32(4, le);
  if (ifd < 8 || ifd + 2 > out.length) return undefined;
  const count = v.getUint16(ifd, le);
  const end = ifd + 2 + 12 * count;
  if (end > out.length) return "cut";

  const entries = Array.from({ length: count }, (_, i) => ifd + 2 + 12 * i);
  const tagged = (tag: number) => entries.filter((e) => v.getUint16(e, le) === tag);
  const sides = [...tagged(X_RESOLUTION), ...tagged(Y_RESOLUTION)];
  const [x = 0, y = 0] = sides.map((e) => v.getUint32(e + 8, le));
  const inPlace =
    (x === y || Math.abs(x - y) >= 8) &&
    tagged(X_RESOLUTION).length === 1 &&
    tagged(Y_RESOLUTION).length === 1 &&
    sides.every((e) => {
      const value = v.getUint32(e + 8, le);
      return (
        v.getUint16(e + 2, le) === RATIONAL &&
        v.getUint32(e + 4, le) === 1 &&
        value + 8 <= out.length &&
        // Clear of the header and of IFD0, which a malformed offset may point into.
        value >= 8 &&
        (value + 8 <= ifd || value >= end + 4)
      );
    });
  if (inPlace) {
    for (const e of sides) {
      v.setUint32(v.getUint32(e + 8, le), dpi, le);
      v.setUint32(v.getUint32(e + 8, le) + 4, 1, le);
    }
    for (const e of tagged(RESOLUTION_UNIT)) {
      v.setUint16(e + 2, SHORT, le);
      v.setUint32(e + 4, 1, le);
      v.setUint16(e + 8, INCH, le);
      v.setUint16(e + 10, 0, le);
    }
    return out;
  }

  const kept = entries
    .filter((e) => ![X_RESOLUTION, Y_RESOLUTION, RESOLUTION_UNIT].includes(v.getUint16(e, le)))
    .map((e) => out.subarray(e, e + 12));
  const next = end + 4 <= out.length ? v.getUint32(end, le) : 0; // the thumbnail hangs on it
  const pad = out.length % 2;
  const at = out.length + pad;
  v.setUint32(4, at, le);
  return join([out, new Uint8Array(pad), resolutionIfd(kept, next, at, le, dpi)]);
}

// --- JPEG ---

const JFIF = ascii("JFIF\0");
const EXIF = ascii("Exif\0\0");
const PHOTOSHOP = ascii("Photoshop 3.0\0");
const RESOURCES = ["8BIM", "MeSa", "AgHg", "PHUT", "DCSR"].map(ascii);
const RESOLUTION_INFO = 1005;
const MAX_PAYLOAD = 65_533;

/**
 * {@link openspec/specs/size-engine/spec.md#requirement-every-density-a-common-reader-uses-says-the-new-dpi}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-jfif-header-is-never-added}
 */
function setJpeg(bytes: Uint8Array, dpi: number) {
  const { segments, end } = jpegSegments(bytes);
  if (end !== "data") return undefined;

  // EXIF: the first block, or a new one after the leading APP0 segments when it cannot be read.
  const old = segments.find(
    (s) => s.marker === 0xe1 && startsWith(bytes.subarray(s.start, s.start + s.length), EXIF),
  );
  const changed =
    old && withResolution(bytes.subarray(old.start + EXIF.length, old.start + old.length), dpi);
  if (changed === "cut") return undefined;
  let from = 2;
  for (const { marker, start, length } of segments) {
    if (marker !== 0xe0) break;
    from = start + length;
  }
  let to = from;
  if (old && changed) {
    from = old.start - 4;
    to = old.start + old.length;
  }
  const block = changed ?? newExif(dpi);
  const length = EXIF.length + block.length;
  if (length > MAX_PAYLOAD) return undefined;
  const head = new Uint8Array([0xff, 0xe1, (length + 2) >> 8, (length + 2) & 0xff]);
  const out = join([bytes.subarray(0, from), head, EXIF, block, bytes.subarray(to)]);

  // JFIF and Photoshop: in place, where the file has them.
  const photoshop: Uint8Array[] = [];
  for (const { marker, start, length } of jpegSegments(out).segments) {
    const payload = out.subarray(start, start + length);
    if (marker === 0xe0) setJfif(payload, dpi);
    if (marker === 0xed && startsWith(payload, PHOTOSHOP)) {
      photoshop.push(payload.subarray(PHOTOSHOP.length));
    }
  }
  // A resource may run on into the next segment, so they are read as one.
  const resources = join(photoshop);
  setPhotoshop(resources, dpi);
  let at = 0;
  for (const part of photoshop) {
    part.set(resources.subarray(at, at + part.length));
    at += part.length;
  }
  return out;
}

/** JFIF APP0 payload: the unit at 7 (1 is inch), then the two densities. */
function setJfif(payload: Uint8Array, dpi: number) {
  if (payload.length < 12 || !startsWith(payload, JFIF)) return;
  const v = viewOf(payload);
  v.setUint8(7, 1);
  v.setUint16(8, dpi);
  v.setUint16(10, dpi);
}

/** Photoshop's resources, each a signature, an id, a padded name, a size and padded data. */
function setPhotoshop(resources: Uint8Array, dpi: number) {
  const v = viewOf(resources);
  let p = 0;
  while (
    p + 12 <= resources.length &&
    RESOURCES.some((signature) => startsWith(resources.subarray(p), signature))
  ) {
    const id = v.getUint16(p + 4);
    const name = 1 + v.getUint8(p + 6);
    const sizeAt = p + 6 + name + (name % 2);
    if (sizeAt + 4 > resources.length) return;
    const size = v.getUint32(sizeAt);
    const data = sizeAt + 4;
    if (data + size > resources.length) return;
    if (id === RESOLUTION_INFO && size >= 16) {
      // Each side: 16.16 fixed-point pixels per inch, then the unit it is shown in (1 is inch).
      for (const side of [data, data + 8]) {
        v.setUint32(side, dpi * 0x10000);
        v.setUint16(side + 4, 1);
      }
    }
    p = data + size + (size % 2);
  }
}

// --- PNG ---

/** {@link openspec/specs/size-engine/spec.md#requirement-a-png-holds-one-physical-size-and-one-exif-chunk} */
function setPng(bytes: Uint8Array, dpi: number) {
  const { chunks, whole } = pngChunks(bytes);
  const [first, ...rest] = chunks;
  if (!whole || first?.type !== "IHDR") return undefined;

  const phys = new Uint8Array(9);
  const v = viewOf(phys);
  const perMetre = Math.round(dpi / 0.0254);
  v.setUint32(0, perMetre);
  v.setUint32(4, perMetre);
  v.setUint8(8, 1);

  const old = rest.find((c) => c.type === "eXIf");
  const data = old ? bytes.subarray(old.start, old.start + old.length) : new Uint8Array(0);
  // Some writers put a JPEG's label first; without it, macOS would start to apply the orientation.
  const label = startsWith(data, EXIF) ? EXIF : new Uint8Array(0);
  const block = withResolution(data.subarray(label.length), dpi);
  if (block === "cut") return undefined;
  const exif = pngChunk("eXIf", block ? join([label, block]) : newExif(dpi));

  let p = first.start + first.length + 4;
  const parts = [bytes.subarray(0, p), pngChunk("pHYs", phys)];
  if (!old) parts.push(exif);
  for (const c of rest) {
    p = c.start + c.length + 4;
    if (c === old) parts.push(exif);
    else if (c.type !== "pHYs" && c.type !== "eXIf") parts.push(bytes.subarray(c.start - 8, p));
  }
  parts.push(bytes.subarray(p)); // anything after the end chunk
  return join(parts);
}

function pngChunk(type: string, data: Uint8Array) {
  const body = join([ascii(type), data]);
  const ends = new Uint8Array(8);
  viewOf(ends).setUint32(0, data.length);
  viewOf(ends).setUint32(4, crc32(body));
  return join([ends.subarray(0, 4), body, ends.subarray(4)]);
}

/** The PNG checksum, bit by bit: the chunks made here are tiny. */
function crc32(bytes: Uint8Array) {
  let crc = ~0;
  for (const b of bytes) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
