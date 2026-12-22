import { describe, expect, it } from "vitest";

import {
  DPI_SIZES,
  headerCut,
  largestSharp,
  printDpi,
  storedDpi,
  VERDICT_CHECK,
  VERDICTS,
  writeDpi,
} from "../dpi";
import { CATALOG } from "../frames";
import { PHOTO_PRINTS, photoCrop } from "../photo-prints";
import { DPI_PRESETS, printSize, writeConverted } from "../pixels";
import { POSTER_CHART } from "../poster-sizes";
import type { Size } from "../units";
import { latestToday } from "./latest-today";

const px = (w: number, h: number): Size => ({ w, h });
const PHONE = px(4032, 3024);

function listed(id: string) {
  const s = DPI_SIZES.find((x) => x.id === id);
  if (!s) throw new Error(`${id} is not listed`);
  return s;
}

function dpiAt(pixels: Size, print: Size, unit?: "in" | "cm") {
  const r = printDpi(pixels, print, unit);
  if (!r) throw new Error("no answer");
  return r;
}

/** {@link openspec/specs/size-engine/spec.md#requirement-a-files-pixel-size-at-a-print-size-gives-its-dpi} */
describe("printDpi", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-phone-photo-at-three-print-sizes} */
  it("turns the print to a wide file and divides the kept pixels by its inches", () => {
    const at8x10 = dpiAt(PHONE, listed("8x10"));
    expect(at8x10.print).toMatchObject({ w: 10, h: 8 });
    expect(at8x10.dpi).toBe(378);
    expect(at8x10.cut).toBeCloseTo(0.0625, 12);
    expect(dpiAt(PHONE, listed("16x20"))).toMatchObject({ print: { w: 20, h: 16 }, dpi: 189 });
    expect(dpiAt(PHONE, listed("4x6"))).toMatchObject({ print: { w: 6, h: 4 }, dpi: 672 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-same-photo-held-upright} */
  it("keeps the print upright for a tall file", () => {
    expect(dpiAt(px(3024, 4032), listed("8x10"))).toMatchObject({
      print: { w: 8, h: 10 },
      dpi: 378,
    });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-square-file-and-a-square-print} */
  it("gives a square file and a square print their DPI", () => {
    expect(dpiAt(px(3000, 3000), listed("8x10")).dpi).toBe(300);
    expect(dpiAt(PHONE, listed("8x8")).dpi).toBe(378);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-cut-matches-the-photo-print-chart} */
  it("cuts the same share as the photo print chart for every size", () => {
    for (const p of PHOTO_PRINTS) {
      expect(dpiAt(PHONE, p).cut).toBe(photoCrop({ width: 4032, height: 3024 }, p)?.cut);
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-dpi-is-written-as-a-whole-number-rounded-down} */
describe("writeDpi", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-fraction-is-dropped-not-rounded-up} */
  it("drops the fraction", () => {
    const r = dpiAt(PHONE, listed("11x14"));
    expect(r.dpi).toBeCloseTo(274.909, 3);
    expect(writeDpi(r.dpi)).toBe("274 DPI");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-an-exact-dpi-stays-exact} */
  it("keeps an exact DPI exact", () => {
    for (const [pixels, id] of [
      [px(1500, 2100), "5x7"],
      [px(2400, 3000), "8x10"],
    ] as const) {
      const r = dpiAt(pixels, listed(id));
      expect(writeDpi(r.dpi)).toBe("300 DPI");
      expect(r.verdict).toBe("close");
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-every-dpi-gets-one-of-three-verdicts-with-a-word-each} */
describe("verdicts", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-verdicts-for-one-phone-photo} */
  it("judges one phone photo at four sizes", () => {
    const got = ["8x10", "11x14", "16x20", "24x36"].map((id) => {
      const r = dpiAt(PHONE, listed(id));
      return [r.verdict, writeDpi(r.dpi)];
    });
    expect(got).toEqual([
      ["close", "378 DPI"],
      ["far", "274 DPI"],
      ["far", "189 DPI"],
      ["soft", "112 DPI"],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-edges} */
  it("puts each edge in the better verdict and 299.9 below it", () => {
    const square = px(10, 10);
    const at = (pixels: number) => dpiAt(px(pixels, pixels), square);
    expect([3000, 2999, 1500, 1499].map((p) => [at(p).dpi, at(p).verdict])).toEqual([
      [300, "close"],
      [299.9, "far"],
      [150, "far"],
      [149.9, "soft"],
    ]);
    expect(writeDpi(at(2999).dpi)).toBe("299 DPI");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-words} */
  it("lists the three verdicts with their words, echoing the converter's use lines", () => {
    expect(VERDICTS).toEqual([
      { id: "close", min: 300, word: "Sharp up close" },
      { id: "far", min: 150, word: "Sharp from a few feet away" },
      { id: "soft", min: 0, word: "May look soft" },
    ]);
    const use = (dpi: number) => DPI_PRESETS.find((p) => p.dpi === dpi)?.use ?? "";
    expect(VERDICTS[0]?.word).toContain("up close");
    expect(use(300)).toContain("up close");
    expect(VERDICTS[1]?.word).toContain("a few feet away");
    expect(use(150)).toContain("a few feet away");
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-typed-print-size-gets-the-same-dpi-as-a-listed-one} */
describe("typed print sizes", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-10x11-print} */
  it("gives 10 × 11 in, 11 × 10 in and 25.4 × 27.94 cm the same DPI", () => {
    for (const r of [
      dpiAt(PHONE, px(10, 11)),
      dpiAt(PHONE, px(11, 10)),
      dpiAt(PHONE, px(25.4, 27.94), "cm"),
    ]) {
      expect(writeDpi(r.dpi)).toBe("302 DPI");
      expect(r.verdict).toBe("close");
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-typed-size-that-is-on-the-list} */
  it("gives a typed 8 × 10 in the listed 8x10's answer", () => {
    const typed = dpiAt(PHONE, px(8, 10));
    const list = dpiAt(PHONE, listed("8x10"));
    expect([typed.dpi, typed.cut, typed.verdict]).toEqual([list.dpi, list.cut, list.verdict]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-pixels-that-are-not-whole-or-a-print-size-that-is-not-positive-get-no-dpi} */
describe("refusals", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-bad-pixels} */
  it("gives no DPI and no largest size for bad pixels", () => {
    for (const bad of [1200.5, 0, -10, NaN, Infinity]) {
      for (const p of [px(bad, 3024), px(4032, bad)]) {
        expect(printDpi(p, listed("8x10"))).toBeUndefined();
        expect(largestSharp(p, "in")).toBeUndefined();
      }
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-bad-print-sizes} */
  it("gives no DPI for a bad print side", () => {
    for (const bad of [0, -8, NaN, Infinity]) {
      expect(printDpi(PHONE, px(bad, 10))).toBeUndefined();
      expect(printDpi(PHONE, px(8, bad))).toBeUndefined();
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-checker-lists-its-print-sizes} */
describe("DPI_SIZES", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-list-in-order} */
  it("lists the 18 sizes in order, upright", () => {
    expect(DPI_SIZES.map((s) => s.id)).toEqual([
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
    ]);
    for (const s of DPI_SIZES) expect(s.w).toBeLessThanOrEqual(s.h);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-sizes-match-their-records} */
  it("takes its sizes from their records", () => {
    const pick = (s: Size | undefined) => s && { w: s.w, h: s.h };
    expect(pick(listed("wallet"))).toEqual(pick(PHOTO_PRINTS.find((s) => s.id === "wallet")));
    expect(pick(listed("8x10"))).toEqual(pick(CATALOG.find((s) => s.id === "8x10")));
    expect(pick(listed("A4"))).toEqual(pick(POSTER_CHART.find((s) => s.id === "A4")));
    expect(pick(listed("wallet"))).toEqual({ w: 2.5, h: 3.5 });
    expect(pick(listed("8x10"))).toEqual({ w: 8, h: 10 });
    expect(listed("A4").w).toBeCloseTo(210 / 25.4, 12);
    expect(listed("A4").h).toBeCloseTo(297 / 25.4, 12);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-file-gets-the-largest-listed-size-that-stays-sharp} */
describe("largestSharp", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-phone-photo} */
  it("gives a phone photo A4 up close, 18x24 from a few feet and its whole size", () => {
    const r = largestSharp(PHONE, "in");
    expect(r?.close?.print).toMatchObject({ id: "A4" });
    expect(writeDpi(r?.close?.dpi ?? 0)).toBe("344 DPI");
    expect(r?.far?.print).toMatchObject({ id: "18x24" });
    expect(writeDpi(r?.far?.dpi ?? 0)).toBe("168 DPI");
    expect(writeConverted(r?.at300 ?? px(0, 0), "in")).toBe("13.44 × 10.08 in");
    expect(writeConverted(r?.at150 ?? px(0, 0), "in")).toBe("26.88 × 20.16 in");
    expect(largestSharp(PHONE, "cm")?.at300).toEqual(printSize(PHONE, 300, "cm"));
    expect(largestSharp(PHONE, "cm")?.at150).toEqual(printSize(PHONE, 150, "cm"));
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-small-web-image} */
  it("gives a small web image no size up close", () => {
    const r = largestSharp(px(800, 600), "in");
    expect(r).toBeDefined();
    expect(r?.close).toBeUndefined();
    expect(writeDpi(dpiAt(px(800, 600), listed("wallet")).dpi)).toBe("228 DPI");
    expect(writeConverted(r?.at300 ?? px(0, 0), "in")).toBe("2.67 × 2 in");
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-verdicts-say-when-and-against-what-they-were-checked} */
describe("VERDICT_CHECK", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-verdict-check-record} */
  it("holds a date not in the future and two sources for each edge", () => {
    expect(VERDICT_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(VERDICT_CHECK.date <= latestToday()).toBe(true);
    for (const s of VERDICT_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.backs.length).toBeGreaterThan(0);
    }
    for (const edge of [300, 150] as const) {
      expect(
        VERDICT_CHECK.sources.filter((s) => s.backs.includes(edge)).length,
      ).toBeGreaterThanOrEqual(2);
    }
  });
});

// --- header fixtures, built as bytes ---

const u16 = (n: number, le = false) => (le ? [n & 0xff, n >> 8] : [n >> 8, n & 0xff]);
const u32 = (n: number, le = false) => {
  const be = [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
  return le ? be.reverse() : be;
};
const text = (s: string) => [...s].map((c) => c.charCodeAt(0));
const segment = (marker: number, payload: number[]) => [
  0xff,
  marker,
  ...u16(payload.length + 2),
  ...payload,
];

const jpeg = (...segments: number[][]) =>
  new Uint8Array([0xff, 0xd8, ...segments.flat(), 0xff, 0xda, 0x00, 0x02, 0xff, 0xd9]);

const jfifApp0 = (unit: number, x: number, y: number) =>
  segment(0xe0, [...text("JFIF\0"), 1, 1, unit, ...u16(x), ...u16(y), 0, 0]);

/** An EXIF APP1 whose IFD0 holds the given XResolution, YResolution and ResolutionUnit. */
function exifApp1(
  le: boolean,
  { x, y, unit }: { x?: [number, number]; y?: [number, number]; unit?: number },
) {
  const entries: [tag: number, type: number, value: [number, number] | number][] = [];
  if (x) entries.push([0x011a, 5, x]);
  if (y) entries.push([0x011b, 5, y]);
  if (unit !== undefined) entries.push([0x0128, 3, unit]);
  const ifdEnd = 8 + 2 + 12 * entries.length + 4;
  let data: number[] = [];
  const ifd = entries.flatMap(([tag, type, value]) => {
    let field: number[];
    if (typeof value === "number") {
      field = [...u16(value, le), 0, 0];
    } else {
      field = u32(ifdEnd + data.length, le);
      data = [...data, ...u32(value[0], le), ...u32(value[1], le)];
    }
    return [...u16(tag, le), ...u16(type, le), ...u32(1, le), ...field];
  });
  const tiff = [...text(le ? "II" : "MM"), ...u16(42, le), ...u32(8, le)];
  return segment(0xe1, [
    ...text("Exif\0\0"),
    ...tiff,
    ...u16(entries.length, le),
    ...ifd,
    ...u32(0, le),
    ...data,
  ]);
}

const chunk = (type: string, data: number[]) => [
  ...u32(data.length),
  ...text(type),
  ...data,
  0,
  0,
  0,
  0,
];
const png = (...chunks: number[][]) =>
  new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunks.flat()]);
const ihdr = chunk("IHDR", [...u32(40), ...u32(30), 8, 2, 0, 0, 0]);
const iend = chunk("IEND", []);
const phys = (x: number, y: number, unit: number) => chunk("pHYs", [...u32(x), ...u32(y), unit]);

/** {@link openspec/specs/size-engine/spec.md#requirement-a-jpeg-or-png-files-stored-dpi-is-read-from-its-header} */
describe("storedDpi", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-jpeg-headers} */
  it("reads JFIF and EXIF densities, EXIF first", () => {
    expect(storedDpi(jpeg(jfifApp0(1, 72, 72)))).toEqual({ x: 72, y: 72 });
    expect(storedDpi(jpeg(jfifApp0(2, 118, 118)))).toEqual({ x: 300, y: 300 });
    for (const le of [false, true]) {
      expect(storedDpi(jpeg(exifApp1(le, { x: [300, 1], y: [300, 1], unit: 2 })))).toEqual({
        x: 300,
        y: 300,
      });
    }
    expect(
      storedDpi(jpeg(jfifApp0(1, 72, 72), exifApp1(false, { x: [300, 1], y: [300, 1], unit: 2 }))),
    ).toEqual({ x: 300, y: 300 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-png-headers} */
  it("reads a PNG's pHYs in pixels per metre", () => {
    expect(storedDpi(png(ihdr, phys(2835, 2835, 1), iend))).toEqual({ x: 72, y: 72 });
    expect(storedDpi(png(ihdr, phys(11811, 11811, 1), iend))).toEqual({ x: 300, y: 300 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-unequal-sides} */
  it("keeps unequal sides", () => {
    expect(storedDpi(jpeg(exifApp1(true, { x: [300, 1], y: [150, 1], unit: 2 })))).toEqual({
      x: 300,
      y: 150,
    });
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-file-with-no-readable-stored-dpi-gets-none} */
describe("storedDpi refusals", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-no-answer} */
  it("gives no answer, without throwing, for unreadable headers", () => {
    const cutPng = png(ihdr, phys(2835, 2835, 1)).slice(0, 8 + ihdr.length + 8 + 5);
    for (const bytes of [
      jpeg(jfifApp0(0, 1, 1)),
      jpeg(segment(0xdb, [0, 1, 2, 3])),
      png(ihdr, iend),
      new Uint8Array([...text("GIF89a"), 40, 0, 30, 0]),
      new Uint8Array([]),
      jpeg(exifApp1(false, { x: [300, 0], y: [300, 0], unit: 2 })),
      cutPng,
      jpeg(exifApp1(false, { x: [300, 1], y: [300, 1], unit: 1 })),
      png(ihdr, phys(2835, 2835, 0), iend),
      jpeg(jfifApp0(1, 0, 0)),
    ]) {
      expect(() => storedDpi(bytes)).not.toThrow();
      expect(storedDpi(bytes)).toBeUndefined();
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-density-with-no-unit-gives-way-to-the-other} */
  it("lets a JPEG's density with a unit answer when the other has none", () => {
    expect(
      storedDpi(jpeg(jfifApp0(0, 1, 1), exifApp1(false, { x: [72, 1], y: [72, 1], unit: 2 }))),
    ).toEqual({ x: 72, y: 72 });
    expect(
      storedDpi(jpeg(jfifApp0(1, 150, 150), exifApp1(true, { x: [300, 1], y: [300, 1], unit: 1 }))),
    ).toEqual({ x: 150, y: 150 });
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-header-cut-short-is-told-apart-from-one-with-no-density} */
describe("headerCut", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-density-past-the-bytes-read} */
  it("is true when the density may sit past the bytes read", () => {
    const zeros = (n: number) => Array<number>(n).fill(0);
    const longPng = png(ihdr, chunk("iCCP", zeros(300_000)), phys(11811, 11811, 1), iend);
    const longJpeg = jpeg(
      ...Array.from({ length: 5 }, () => segment(0xe2, zeros(65_000))),
      jfifApp0(1, 300, 300),
    );
    for (const whole of [longPng, longJpeg]) {
      const part = whole.slice(0, 256 * 1024);
      expect(storedDpi(whole)).toEqual({ x: 300, y: 300 });
      expect(headerCut(whole)).toBe(false);
      expect(storedDpi(part)).toBeUndefined();
      expect(headerCut(part)).toBe(true);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-header-read-to-its-end} */
  it("is false for a header read to its end, another format and no bytes", () => {
    for (const bytes of [
      png(ihdr, iend),
      png(ihdr, phys(11811, 11811, 1)),
      png(ihdr, phys(2835, 2835, 0)),
      jpeg(segment(0xdb, [0, 1, 2, 3])),
      new Uint8Array([...text("RIFF"), 0, 0, 0, 0, ...text("WEBP")]),
      new Uint8Array([]),
    ]) {
      expect(headerCut(bytes)).toBe(false);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-header-cut-short-is-told-apart-from-one-with-no-density} */
  it("tells a cut from an end at the last bytes", () => {
    const soi = [0xff, 0xd8];
    const cut = [
      png(ihdr, phys(2835, 2835, 1)).slice(0, 8 + ihdr.length + 8 + 5), // inside pHYs
      png(ihdr), // between chunks
      new Uint8Array([...soi, ...jfifApp0(1, 72, 72).slice(0, 10)]), // inside JFIF
      new Uint8Array([...soi, 0xff]), // half a marker
      new Uint8Array([...soi, 0xff, 0xe0, 0]), // half a length
    ];
    const ended = [
      new Uint8Array([...soi, 0xff, 0xda]), // image data, its length not read
      new Uint8Array([...soi, 0xff, 0xff, 0xff, 0xd0, 0xff, 0xd9]), // fill, no length, end
      new Uint8Array([...soi, 0x00]), // not a marker
      new Uint8Array([...soi, 0xff, 0xe0, 0, 1]), // a length below 2
    ];
    expect(cut.map(headerCut)).toEqual(cut.map(() => true));
    expect(ended.map(headerCut)).toEqual(ended.map(() => false));
  });
});
