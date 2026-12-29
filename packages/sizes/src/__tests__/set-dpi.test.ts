import { crc32 } from "node:zlib";

import { describe, expect, it } from "vitest";

import { headerCut, storedDpi } from "../dpi";
import { dpiFormat, MAX_STORED_DPI, setStoredDpi } from "../set-dpi";

// --- files built as bytes ---

const u16 = (n: number, le = false) => (le ? [n & 0xff, n >> 8] : [n >> 8, n & 0xff]);
const u32 = (n: number, le = false) => {
  const be = [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
  return le ? be.reverse() : be;
};
const text = (s: string) => [...s].map((c) => c.charCodeAt(0));
const zeros = (n: number) => Array<number>(n).fill(0);

const THUMBNAIL = [0xff, 0xd8, 1, 2, 3, 4, 0xff, 0xd9];
const EXPOSURE: [number, number] = [1, 250];

interface Exif {
  le?: boolean;
  x?: number;
  y?: number;
  unit?: number;
  orientation?: number;
  /** A link to camera data (an exposure time) and a thumbnail in a second IFD. */
  camera?: boolean;
}

/** A TIFF block: IFD0 with the given entries, then what they point at. */
function tiff({ le = false, x, y, unit, orientation, camera }: Exif): number[] {
  const n = [x, y, unit, orientation, camera].filter((v) => v !== undefined).length;
  const data: number[] = [];
  const dataAt = 8 + 2 + 12 * n + 4;
  const put = (bytes: number[]) => {
    const at = dataAt + data.length;
    data.push(...bytes);
    return at;
  };
  const entry = (tag: number, type: number, count: number, value: number[]) => [
    ...u16(tag, le),
    ...u16(type, le),
    ...u32(count, le),
    ...value,
  ];
  const short = (tag: number, v: number) => entry(tag, 3, 1, [...u16(v, le), 0, 0]);
  const long = (tag: number, v: number) => entry(tag, 4, 1, u32(v, le));
  const ratio = (tag: number, a: number, b: number) =>
    entry(tag, 5, 1, u32(put([...u32(a, le), ...u32(b, le)]), le));

  const ifd0: number[] = [];
  if (orientation !== undefined) ifd0.push(...short(0x0112, orientation));
  if (x !== undefined) ifd0.push(...ratio(0x011a, x, 1));
  if (y !== undefined) ifd0.push(...ratio(0x011b, y, 1));
  if (unit !== undefined) ifd0.push(...short(0x0128, unit));
  let next = 0;
  if (camera) {
    const exposure = ratio(0x829a, ...EXPOSURE);
    ifd0.push(...long(0x8769, put([...u16(1, le), ...exposure, ...u32(0, le)])));
    const thumbnail = put(THUMBNAIL);
    next = put([
      ...u16(2, le),
      ...long(0x0201, thumbnail),
      ...long(0x0202, THUMBNAIL.length),
      ...u32(0, le),
    ]);
  }
  return [
    ...text(le ? "II" : "MM"),
    ...u16(42, le),
    ...u32(8, le),
    ...u16(n, le),
    ...ifd0,
    ...u32(next, le),
    ...data,
  ];
}

const segment = (marker: number, payload: number[]) => [
  0xff,
  marker,
  ...u16(payload.length + 2),
  ...payload,
];
const jfif = (unit: number, x: number, y = x) =>
  segment(0xe0, [...text("JFIF\0"), 1, 1, unit, ...u16(x), ...u16(y), 0, 0]);
const exif = (block: number[]) => segment(0xe1, [...text("Exif\0\0"), ...block]);
const resource = (id: number, name: string, size: number, data: number[], sign = "8BIM") => [
  ...text(sign),
  ...u16(id),
  name.length,
  ...text(name),
  ...(name.length % 2 ? [] : [0]),
  ...u32(size),
  ...data,
  ...(data.length % 2 ? [0] : []),
];
/** ResolutionInfo per inch, shown in cm, with its width and height units at 3 and 4. */
const resolutionInfo = (dpi: number) => [
  ...u16(dpi),
  0,
  0,
  ...u16(2),
  ...u16(3),
  ...u16(dpi),
  0,
  0,
  ...u16(2),
  ...u16(4),
];
const photoshop = (...resources: number[][]) =>
  segment(0xed, [...text("Photoshop 3.0\0"), ...resources.flat()]);
const xmp = segment(0xe1, text("http://ns.adobe.com/xap/1.0/\0<x tiff:XResolution='72/1'/>"));
const profile = segment(0xe2, [...text("ICC_PROFILE\0"), 1, 1, 9, 8, 7]);
const comment = segment(0xfe, text("a comment"));
const adobeRgb = segment(0xee, [...text("Adobe"), 0, 100, 0, 0, 0, 0, 0]);
const table = segment(0xdb, [0, 1, 2, 3]);
/** Image data, the end marker, and a trailer such as a motion photo's video. */
const image = [
  ...[0xff, 0xda, 0x00, 0x04, 1, 2, 0x55, 0xff, 0x00, 0xaa, 0xff, 0xd9],
  ...text("trailer"),
];

const jpeg = (...segments: number[][]) =>
  new Uint8Array([0xff, 0xd8, ...segments.flat(), ...table, ...image]);

const chunk = (type: string, data: number[]) => {
  const body = [...text(type), ...data];
  return [...u32(data.length), ...body, ...u32(crc32(new Uint8Array(body)))];
};
const png = (...chunks: number[][]) =>
  new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunks.flat()]);
const ihdr = chunk("IHDR", [...u32(40), ...u32(30), 8, 2, 0, 0, 0]);
const idat = chunk("IDAT", [1, 2, 3, 4, 5]);
const note = chunk("tEXt", text("Title\0A wall"));
const iend = chunk("IEND", []);
const phys = (perMetre: number, unit = 1) =>
  chunk("pHYs", [...u32(perMetre), ...u32(perMetre), unit]);
const exifChunk = (block: number[]) => chunk("eXIf", block);

const gif = new Uint8Array([...text("GIF89a"), 40, 0, 30, 0]);
const webp = new Uint8Array([...text("RIFF"), 0, 0, 0, 0, ...text("WEBPVP8 ")]);
const heic = new Uint8Array([0, 0, 0, 24, ...text("ftypheic")]);
const empty = new Uint8Array([]);

// --- a reader of its own, so a wrong write cannot hide behind the engine's reader ---

const viewOf = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.length);
const be16 = (b: Uint8Array, at: number) => viewOf(b).getUint16(at);
const be32 = (b: Uint8Array, at: number) => viewOf(b).getUint32(at);
/** The value at `i`, which the test expects to be there. */
function nth<T>(list: readonly T[], i: number): T {
  const value = list[i];
  if (value === undefined) throw new Error(`nothing at ${i}`);
  return value;
}

function segments(file: Uint8Array) {
  const out: { marker: number; at: number; data: Uint8Array }[] = [];
  let p = 2;
  while (file[p + 1] !== 0xda) {
    const length = be16(file, p + 2);
    out.push({
      marker: viewOf(file).getUint8(p + 1),
      at: p,
      data: file.slice(p + 4, p + 2 + length),
    });
    p += 2 + length;
  }
  return { list: out, image: file.slice(p) };
}
const starts = (data: Uint8Array, s: string) => text(s).every((c, i) => data[i] === c);
const exifBlocks = (file: Uint8Array) =>
  segments(file)
    .list.filter((s) => s.marker === 0xe1 && starts(s.data, "Exif\0\0"))
    .map((s) => s.data.slice(6));

function chunks(file: Uint8Array) {
  const out: { type: string; data: Uint8Array; crcOk: boolean }[] = [];
  for (let p = 8; p < file.length;) {
    const length = be32(file, p);
    out.push({
      type: String.fromCharCode(...file.slice(p + 4, p + 8)),
      data: file.slice(p + 8, p + 8 + length),
      crcOk: be32(file, p + 8 + length) === crc32(file.slice(p + 4, p + 8 + length)),
    });
    p += 12 + length;
  }
  return out;
}
const types = (file: Uint8Array) => chunks(file).map((c) => c.type);
const dataOf = (file: Uint8Array, type: string) =>
  chunks(file)
    .filter((c) => c.type === type)
    .map((c) => c.data);

function readTiff(block: Uint8Array) {
  const le = block[0] === 0x49;
  const v = viewOf(block);
  const ifd = (at: number) => {
    const n = v.getUint16(at, le);
    const entries = Array.from({ length: n }, (_, i) => {
      const e = at + 2 + 12 * i;
      const type = v.getUint16(e + 2, le);
      const to = v.getUint32(e + 8, le);
      const value =
        type === 3
          ? v.getUint16(e + 8, le)
          : type === 5
            ? [v.getUint32(to, le), v.getUint32(to + 4, le)]
            : to;
      return { tag: v.getUint16(e, le), type, count: v.getUint32(e + 4, le), value };
    });
    return {
      tags: entries.map((e) => e.tag),
      get: (tag: number) => entries.find((e) => e.tag === tag)?.value,
      full: (tag: number) => {
        const e = nth(
          entries.filter((entry) => entry.tag === tag),
          0,
        );
        return [e.type, e.count, e.value];
      },
      next: v.getUint32(at + 2 + 12 * n, le),
    };
  };
  const ifd0 = ifd(v.getUint32(4, le));
  return { le, ifd0, ifd };
}
/** A TIFF block's resolution, both sides and the unit, each as its type, count and value. */
function resolution(block: Uint8Array) {
  const { ifd0 } = readTiff(block);
  return [ifd0.full(0x011a), ifd0.full(0x011b), ifd0.full(0x0128)];
}
const perInch = (dpi: number) => [
  [5, 1, [dpi, 1]],
  [5, 1, [dpi, 1]],
  [3, 1, 2],
];

/** Set a DPI and expect a new file, and the old one as it was. */
function set(file: Uint8Array, dpi: number) {
  const before = file.slice();
  const out = setStoredDpi(file, dpi);
  expect(file).toEqual(before);
  if (!out) throw new Error("no new file");
  return out;
}

/** {@link openspec/specs/size-engine/spec.md#requirement-a-file-is-told-apart-as-a-jpeg-a-png-or-neither} */
describe("dpiFormat", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-formats} */
  it("tells a JPEG and a PNG from any other file", () => {
    expect(dpiFormat(jpeg())).toBe("jpeg");
    expect(dpiFormat(png(ihdr, idat, iend))).toBe("png");
    for (const other of [gif, webp, heic, empty]) expect(dpiFormat(other)).toBeUndefined();
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-jpeg-or-png-file-gets-a-new-stored-dpi} */
describe("setStoredDpi", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-jpeg-set-from-72-to-300} */
  it("sets a JPEG from 72 to 300 and leaves the original alone", () => {
    const file = jpeg(jfif(1, 72));
    expect(storedDpi(set(file, 300))).toEqual({ x: 300, y: 300 });
    expect(storedDpi(file)).toEqual({ x: 72, y: 72 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-png-set-to-300} */
  it("sets a PNG that stores 72 and one that stores none to 300", () => {
    for (const file of [png(ihdr, phys(2835), idat, iend), png(ihdr, idat, iend)]) {
      const out = set(file, 300);
      expect(storedDpi(out)).toEqual({ x: 300, y: 300 });
      expect(dataOf(out, "pHYs")).toEqual([new Uint8Array([...u32(11811), ...u32(11811), 1])]);
      expect(types(out)).toEqual(["IHDR", "pHYs", "eXIf", "IDAT", "IEND"]);
      expect(dataOf(out, "eXIf").map(resolution)).toEqual([perInch(300)]);
      expect(chunks(out).every((c) => c.crcOk)).toBe(true);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-file-with-no-dpi-unequal-sides-or-no-unit} */
  it("sets a file with no DPI, unequal sides, centimetres or no unit to 240", () => {
    for (const file of [
      jpeg(),
      jpeg(exif(tiff({ x: 300, y: 150, unit: 2 }))),
      jpeg(jfif(2, 118)),
      jpeg(jfif(0, 1)),
      jpeg(exif(tiff({ le: true, x: 118, y: 118, unit: 3 }))),
      jpeg(exif(tiff({ x: 72, y: 72 }))),
      jpeg(exif(tiff({ x: 72, unit: 2 }))),
      jpeg(exif(tiff({ y: 72, unit: 2 }))),
    ]) {
      expect(storedDpi(set(file, 240))).toEqual({ x: 240, y: 240 });
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-ends-of-the-range} */
  it("reads back exactly what was set across the range", () => {
    for (const file of [jpeg(jfif(1, 72)), png(ihdr, phys(2835), idat, iend)]) {
      for (const dpi of [1, 96, 299, MAX_STORED_DPI]) {
        expect(storedDpi(set(file, dpi))).toEqual({ x: dpi, y: dpi });
      }
    }
    expect(MAX_STORED_DPI).toBe(9999);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-every-density-a-common-reader-uses-says-the-new-dpi} */
describe("every stored density", () => {
  const info300 = [
    ...[...u16(300), 0, 0, ...u16(1), ...u16(3)],
    ...[...u16(300), 0, 0, ...u16(1), ...u16(4)],
  ];

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-jpeg-that-stores-its-dpi-three-times} */
  it("changes JFIF, EXIF and the Photoshop resolution", () => {
    const file = jpeg(
      jfif(1, 72),
      exif(tiff({ x: 72, y: 72, unit: 2 })),
      photoshop(
        resource(1028, "odd", 3, [1, 2, 3]),
        resource(1005, "", 16, resolutionInfo(72)),
        resource(1030, "even", 2, [4, 5]),
      ),
    );
    expect(set(file, 300)).toEqual(
      jpeg(
        jfif(1, 300),
        exif(tiff({ x: 300, y: 300, unit: 2 })),
        photoshop(
          resource(1028, "odd", 3, [1, 2, 3]),
          resource(1005, "", 16, info300),
          resource(1030, "even", 2, [4, 5]),
        ),
      ),
    );
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-every-density-a-common-reader-uses-says-the-new-dpi} */
  it("turns a JFIF density per centimetre or with no unit into one per inch", () => {
    for (const old of [jfif(2, 118), jfif(0, 4, 3)]) {
      const { list } = segments(set(jpeg(old), 300));
      expect(nth(list, 0).data).toEqual(new Uint8Array(jfif(1, 300).slice(4)));
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-every-density-a-common-reader-uses-says-the-new-dpi} */
  it("leaves a JFIF header or a Photoshop resolution too short to hold a density", () => {
    const next = resource(1030, "", 4, [6, 6, 6, 6]);
    for (const short of [
      segment(0xe0, text("JFIF\0")),
      photoshop(resource(1005, "", 4, [0, 72, 0, 0]), next),
      photoshop(resource(1005, "", 90_000, [0, 72, 0, 0])),
      photoshop(resource(1005, "", 16, []).slice(0, 9)),
      photoshop([...text("8BIM"), ...u16(1005), 200, ...zeros(9)]), // a name past the end
    ]) {
      const out = set(jpeg(short), 300);
      const kept = segments(out).list.filter((s) => s.marker === short[1]);
      expect(kept.map((s) => s.data)).toEqual([new Uint8Array(short.slice(4))]);
      expect(storedDpi(out)).toEqual({ x: 300, y: 300 });
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-photoshop-data-that-runs-past-its-segment} */
  it("changes the resolution ahead of a resource that runs past the segment", () => {
    const withInfo = (info: number[]) =>
      photoshop(resource(1005, "", 16, info), resource(1036, "", 90_000, [7, 7, 7, 7]));
    const out = set(jpeg(withInfo(resolutionInfo(72))), 300);
    expect(segments(out).list.filter((s) => s.marker === 0xed)).toMatchObject([
      { data: new Uint8Array(withInfo(info300).slice(4)) },
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-photoshop-data-split-over-two-segments} */
  it("changes the resolution past a rarer signature and a split at any byte", () => {
    const resources = (info: number[]) => [
      ...resource(7000, "", 2, [1, 2], "MeSa"),
      ...resource(1028, "", 20, zeros(20)),
      ...resource(1005, "", 16, info),
      ...resource(1030, "", 2, [4, 5]),
    ];
    const split = (info: number[], at: number) => {
      const all = resources(info);
      return jpeg(photoshop(all.slice(0, at)), comment, photoshop(all.slice(at)));
    };
    for (let at = 0; at <= resources(info300).length; at++) {
      const { list } = segments(set(split(resolutionInfo(72), at), 300));
      expect(list.slice(1), `${at}`).toEqual(
        segments(split(info300, at)).list.map((s) => ({ ...s, at: expect.any(Number) as number })),
      );
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-jpeg-with-only-a-jfif-header} */
  it("adds EXIF right after JFIF", () => {
    const { list, image: rest } = segments(set(jpeg(jfif(1, 72), profile), 300));
    expect(list.map((s) => s.marker)).toEqual([0xe0, 0xe1, 0xe2, 0xdb]);
    expect(list[0]?.data).toEqual(new Uint8Array(jfif(1, 300).slice(4)));
    expect(resolution(nth(list, 1).data.slice(6))).toEqual(perInch(300));
    expect(rest).toEqual(new Uint8Array(image));
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-jfif-header-is-never-added} */
describe("a JPEG with no JFIF header", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-jpeg-stored-as-rgb-with-no-jfif-header} */
  it("gets EXIF and no JFIF when stored as RGB", () => {
    const out = set(jpeg(adobeRgb), 300);
    expect(segments(out).list.map((s) => s.marker)).toEqual([0xe1, 0xee, 0xdb]);
    expect(exifBlocks(out).map(resolution)).toEqual([perInch(300)]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-png-holds-one-physical-size-and-one-exif-chunk} */
describe("a PNG's chunks", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-png-with-an-old-exif-chunk} */
  it("holds one pHYs and one eXIf, both new and with valid checksums", () => {
    const old = exifChunk(tiff({ x: 72, y: 72, unit: 2 }));
    for (const file of [
      png(ihdr, phys(2835), old, idat, iend),
      png(ihdr, phys(2835), old, phys(1000), old, idat, iend),
    ]) {
      const out = set(file, 300);
      expect(types(out)).toEqual(["IHDR", "pHYs", "eXIf", "IDAT", "IEND"]);
      expect(storedDpi(out)).toEqual({ x: 300, y: 300 });
      expect(dataOf(out, "eXIf").map(resolution)).toEqual([perInch(300)]);
      expect(chunks(out).every((c) => c.crcOk)).toBe(true);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-an-exif-chunk-after-the-image-data} */
  it("changes an eXIf after the image data where it stands", () => {
    const late = exifChunk(tiff({ x: 72, y: 72, unit: 2, orientation: 6 }));
    const out = set(png(ihdr, idat, late, iend), 300);
    expect(types(out)).toEqual(["IHDR", "pHYs", "IDAT", "eXIf", "IEND"]);
    const block = nth(dataOf(out, "eXIf"), 0);
    expect(resolution(block)).toEqual(perInch(300));
    expect(readTiff(block).ifd0.get(0x0112)).toBe(6);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-png-whose-exif-cannot-be-read} */
  it("replaces an eXIf it cannot read", () => {
    const out = set(png(ihdr, exifChunk(text("not a tiff block")), idat, iend), 300);
    expect(types(out)).toEqual(["IHDR", "pHYs", "eXIf", "IDAT", "IEND"]);
    expect(dataOf(out, "eXIf").map(resolution)).toEqual([perInch(300)]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-png-holds-one-physical-size-and-one-exif-chunk} */
describe("a PNG's EXIF label", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-png-whose-exif-starts-with-a-jpegs-exif-label} */
  it("keeps the label and what follows it", () => {
    const label = text("Exif\0\0");
    const old = exifChunk([...label, ...tiff({ x: 72, y: 72, unit: 2, orientation: 6 })]);
    const block = nth(dataOf(set(png(ihdr, old, idat, iend), 300), "eXIf"), 0);
    expect([...block.slice(0, 6)]).toEqual(label);
    expect(resolution(block.slice(6))).toEqual(perInch(300));
    expect(readTiff(block.slice(6)).ifd0.get(0x0112)).toBe(6);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-setting-a-dpi-changes-nothing-else-in-the-file} */
describe("everything else in the file", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-image-data-is-untouched} */
  it("keeps the image data and what follows it", () => {
    expect(segments(set(jpeg(jfif(1, 72)), 300)).image).toEqual(new Uint8Array(image));
    const trailer = text("after the end");
    const out = set(png(ihdr, note, idat, idat, iend, trailer), 300);
    const kept = new Uint8Array([...note, ...idat, ...idat, ...iend, ...trailer]);
    expect(out.slice(-kept.length)).toEqual(kept);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-colour-profile-and-other-segments-stay} */
  it("keeps the profile, the XMP packet and the comment in order", () => {
    const out = set(jpeg(jfif(1, 72), profile, xmp, comment), 300);
    const kept = new Uint8Array([...profile, ...xmp, ...comment, ...table, ...image]);
    expect(out.slice(-kept.length)).toEqual(kept);
    expect(segments(out).list).toHaveLength(6);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-setting-a-dpi-changes-nothing-else-in-the-file} */
  it("keeps fill bytes and markers with no length", () => {
    const odd = [0xff, 0xff, ...comment, 0xff, 0x01];
    const out = set(jpeg(jfif(1, 72), odd), 300);
    const kept = new Uint8Array([...odd, ...table, ...image]);
    expect(out.slice(-kept.length)).toEqual(kept);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-exif-with-an-orientation-and-no-resolution} */
  it("adds a resolution to EXIF and keeps its order, camera data and thumbnail", () => {
    for (const le of [false, true]) {
      const file = jpeg(exif(tiff({ le, orientation: 6, camera: true })));
      const blocks = exifBlocks(set(file, 300));
      expect(blocks).toHaveLength(1);
      const block = nth(blocks, 0);
      const read = readTiff(block);
      expect(read.le).toBe(le);
      expect(read.ifd0.tags).toEqual([0x0112, 0x011a, 0x011b, 0x0128, 0x8769]);
      expect(resolution(block)).toEqual(perInch(300));
      expect(read.ifd0.get(0x0112)).toBe(6);
      expect(read.ifd(read.ifd0.get(0x8769) as number).get(0x829a)).toEqual(EXPOSURE);
      const second = read.ifd(read.ifd0.next);
      const at = second.get(0x0201) as number;
      expect(second.get(0x0202)).toBe(THUMBNAIL.length);
      expect([...block.slice(at, at + THUMBNAIL.length)]).toEqual(THUMBNAIL);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-setting-a-dpi-changes-nothing-else-in-the-file} */
  it("writes no value over the EXIF header or its entries", () => {
    // Both resolutions point at the block's first byte, or at IFD0 itself.
    for (const to of [0, 8]) {
      const block = tiff({ x: 72, y: 72, unit: 2, orientation: 6 });
      for (const entry of [1, 2]) block.splice(8 + 2 + 12 * entry + 8, 4, ...u32(to));
      const out = nth(exifBlocks(set(jpeg(exif(block)), 300)), 0);
      expect(resolution(out)).toEqual(perInch(300));
      expect(readTiff(out).ifd0.get(0x0112)).toBe(6);
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-every-density-a-common-reader-uses-says-the-new-dpi} */
describe("malformed EXIF", () => {
  // IFD0 holds the orientation, the two resolutions and the unit, at 10, 22, 34 and 46.
  const whole = tiff({ x: 72, y: 72, unit: 2, orientation: 6 });
  const patched = (at: number, bytes: number[]) => {
    const block = [...whole];
    block.splice(at, bytes.length, ...bytes);
    return block;
  };

  /** {@link openspec/specs/size-engine/spec.md#requirement-every-density-a-common-reader-uses-says-the-new-dpi} */
  it("rebuilds a resolution or a unit of the wrong shape", () => {
    for (const block of [
      patched(22 + 2, u16(10)), // a signed ratio
      patched(34 + 4, u32(2)), // two values
      patched(22 + 8, u32(whole.length + 50)), // a value past the block
      patched(34, u16(0x011a)), // the width twice, no height
      patched(34 + 8, u32(62 + 4)), // a height that starts inside the width
      patched(10, u16(0x011a)), // the width twice, one without its value
      patched(46 + 2, [...u16(4), ...u32(1), ...u32(3)]), // a long unit
    ]) {
      const blocks = exifBlocks(set(jpeg(exif(block)), 300));
      expect(blocks).toHaveLength(1);
      const { tags } = readTiff(nth(blocks, 0)).ifd0;
      expect(resolution(nth(blocks, 0))).toEqual(perInch(300));
      expect(tags.filter((tag) => tag === 0x011a || tag === 0x011b)).toHaveLength(2);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-exif-whose-entries-run-past-its-end} */
  it("gives no new file when the entries run past the block", () => {
    for (const count of [5, 500]) {
      const block = patched(8, u16(count));
      const cut = count === 5 ? block.slice(0, 10 + 12 * 5 - 1) : block;
      expect(setStoredDpi(jpeg(exif(cut)), 300)).toBeUndefined();
      expect(setStoredDpi(png(ihdr, exifChunk(cut), idat, iend), 300)).toBeUndefined();
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-exif-that-cannot-be-read} */
  it("puts new EXIF ahead of an unreadable block that a readable one follows", () => {
    const broken = text("no byte order");
    const out = exifBlocks(set(jpeg(exif(broken), exif(whole)), 300));
    expect(out).toHaveLength(3);
    expect(resolution(nth(out, 0))).toEqual(perInch(300));
    expect(out.slice(1)).toEqual([new Uint8Array(broken), new Uint8Array(whole)]);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-every-density-a-common-reader-uses-says-the-new-dpi} */
  it("starts the new IFD0 at an even offset", () => {
    const out = nth(exifBlocks(set(jpeg(exif([...tiff({ orientation: 6 }), 0])), 300)), 0);
    expect(be32(out, 4) % 2).toBe(0);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-exif-that-cannot-be-read} */
  it("keeps a block with no readable IFD0, after a new one", () => {
    for (const block of [
      patched(2, u16(43)), // not a TIFF
      patched(4, u32(4)), // IFD0 inside the header
      patched(4, u32(whole.length - 1)), // no room for a count
      patched(4, u32(0xffffffff)),
      whole.slice(0, 5),
      [],
    ]) {
      const blocks = exifBlocks(set(jpeg(exif(block)), 300));
      expect(blocks).toHaveLength(2);
      expect(resolution(nth(blocks, 0))).toEqual(perInch(300));
      expect(nth(blocks, 1)).toEqual(new Uint8Array(block));
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-setting-a-dpi-is-repeatable} */
describe("setting a DPI again", () => {
  const files = [
    jpeg(),
    jpeg(jfif(1, 72), profile),
    jpeg(exif(tiff({ orientation: 6, camera: true }))),
    jpeg(exif([...tiff({ le: true, orientation: 6 }), 0])), // an odd length
    jpeg(exif(text("no byte order"))),
    png(ihdr, idat, iend),
    png(ihdr, note, idat, exifChunk(tiff({ orientation: 6 })), iend),
  ];

  /** {@link openspec/specs/size-engine/spec.md#scenario-set-twice} */
  it("gives the same bytes the second time", () => {
    for (const file of files) {
      const once = set(file, 300);
      expect(set(once, 300)).toEqual(once);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-set-to-300-then-to-72} */
  it("gives 72 the same bytes whether or not 300 came first", () => {
    for (const file of files) expect(set(set(file, 300), 72)).toEqual(set(file, 72));
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-file-or-a-dpi-that-cannot-be-set-gives-no-new-file} */
describe("refusals", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-files-it-cannot-change} */
  it("gives no new file for a file it cannot change", () => {
    const photo = jpeg(exif(tiff({ x: 72, y: 72, unit: 2 })));
    const picture = png(ihdr, idat, iend);
    for (const file of [
      gif,
      webp,
      empty,
      photo.slice(0, 30),
      new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 1, ...image]),
      picture.slice(0, 8 + ihdr.length + 10),
      new Uint8Array([0xff, 0xd8, ...jfif(1, 72), 0xff, 0xd9]), // no image data
      png(idat, iend), // no header chunk
    ]) {
      expect(setStoredDpi(file, 300)).toBeUndefined();
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-file-cut-at-any-byte} */
  it("never throws on a cut file, and gives none back before the image data or the end", () => {
    const photo = jpeg(
      jfif(1, 72),
      exif(tiff({ x: 72, y: 72, unit: 2, orientation: 6, camera: true })),
      photoshop(resource(1005, "", 16, resolutionInfo(72))),
    );
    const data = photo.length - image.length;
    for (let n = 0; n < photo.length; n++) {
      const cut = photo.slice(0, n);
      // The image data starts with its two-byte marker.
      if (n < data + 2) expect(setStoredDpi(cut, 300), `${n}`).toBeUndefined();
      else expect(storedDpi(set(cut, 300)), `${n}`).toEqual({ x: 300, y: 300 });
    }
    const picture = png(ihdr, phys(2835), exifChunk(tiff({ x: 72, y: 72 })), idat, iend);
    for (let n = 0; n < picture.length; n++) {
      expect(setStoredDpi(picture.slice(0, n), 300), `${n}`).toBeUndefined();
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-exif-with-no-room-left} */
  it("gives no new file when the EXIF has no room for a resolution", () => {
    const block = tiff({ orientation: 6 });
    const full = [...block, ...zeros(65_533 - 6 - block.length)];
    expect(setStoredDpi(jpeg(exif(full)), 300)).toBeUndefined();
    // The rebuilt IFD0 takes 2 + 4 × 12 + 4 + 16 bytes: the last length that fits, and one past it.
    const room = 70;
    const fits = [...block, ...zeros(65_533 - 6 - 1 - room - block.length)];
    expect(storedDpi(set(jpeg(exif(fits)), 300))).toEqual({ x: 300, y: 300 });
    expect(setStoredDpi(jpeg(exif([...fits, 0, 0])), 300)).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-exif-that-cannot-be-read} */
  it("puts new EXIF ahead of EXIF it cannot read", () => {
    const broken = exif(text("no byte order"));
    const out = set(jpeg(jfif(1, 72), broken), 300);
    expect(storedDpi(out)).toEqual({ x: 300, y: 300 });
    const blocks = exifBlocks(out);
    expect(blocks).toHaveLength(2);
    expect(resolution(nth(blocks, 0))).toEqual(perInch(300));
    expect(blocks[1]).toEqual(new Uint8Array(text("no byte order")));
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-dpi-out-of-range} */
  it("gives no new file for a DPI out of range", () => {
    for (const dpi of [0, -72, 72.5, 10_000, NaN, Infinity]) {
      expect(setStoredDpi(jpeg(jfif(1, 72)), dpi)).toBeUndefined();
      expect(setStoredDpi(png(ihdr, idat, iend), dpi)).toBeUndefined();
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-file-or-a-dpi-that-cannot-be-set-gives-no-new-file} */
  it("reads a file that is a view into a larger buffer", () => {
    const file = jpeg(jfif(1, 72));
    const buffer = new Uint8Array([9, 9, 9, ...file, 9, 9]);
    const out = set(buffer.subarray(3, 3 + file.length), 300);
    expect(out).toEqual(set(file, 300));
    expect(headerCut(out)).toBe(false);
  });
});
