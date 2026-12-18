import { describe, expect, it } from "vitest";

import { ART_GROUPS } from "../art-prints";
import { CATALOG } from "../frames";
import { PHOTO_PRINTS } from "../photo-prints";
import {
  DEFAULT_DPI,
  DPI_CHECK,
  DPI_PRESETS,
  PIXEL_CHART,
  pixelsOf,
  printSize,
  readPixels,
  writeConverted,
  writeLength,
} from "../pixels";
import { POSTERS } from "../poster";
import { POSTER_BOARDS } from "../poster-board";
import { POSTER_CHART, pixelSize } from "../poster-sizes";
import type { Size } from "../units";
import { latestToday } from "./latest-today";

const px = (w: number, h: number): Size => ({ w, h });
const size = (s: Size | undefined): Size => {
  if (!s) throw new Error("no answer");
  return s;
};

/** {@link openspec/specs/size-engine/spec.md#requirement-a-pixel-size-at-a-print-resolution-gives-its-print-size-in-inches-or-centimetres} */
describe("printSize", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-wide-banner-at-the-three-presets} */
  it("gives 1800 × 600 px at 300, 150 and 72 DPI", () => {
    expect(printSize(px(1800, 600), 300, "in")).toEqual({ w: 6, h: 2 });
    expect(printSize(px(1800, 600), 150, "in")).toEqual({ w: 12, h: 4 });
    const at72 = size(printSize(px(1800, 600), 72, "in"));
    expect(at72.w).toBe(25);
    expect(at72.h).toBeCloseTo(25 / 3, 10);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-camera-photo-at-300-dpi} */
  it("gives 6000 × 4000 px at 300 DPI in inches and cm", () => {
    const inches = size(printSize(px(6000, 4000), 300, "in"));
    expect(inches.w).toBe(20);
    expect(inches.h).toBeCloseTo(40 / 3, 10);
    const cm = size(printSize(px(6000, 4000), 300, "cm"));
    expect(cm.w).toBeCloseTo(50.8, 10);
    expect(cm.h).toBeCloseTo((40 / 3) * 2.54, 10);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-an-a4-file-at-300-dpi} */
  it("gives an A4 file at 300 DPI the A4 sheet", () => {
    const inches = size(printSize(px(2480, 3508), 300, "in"));
    expect(inches.w).toBeCloseTo(2480 / 300, 10);
    expect(inches.h).toBeCloseTo(3508 / 300, 10);
    expect(writeConverted(inches, "in")).toBe("8.27 × 11.69 in");
    expect(writeConverted(size(printSize(px(2480, 3508), 300, "cm")), "cm")).toBe("21 × 29.7 cm");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-typed-resolution} */
  it("works at a typed 96 DPI", () => {
    expect(printSize(px(1800, 600), 96, "in")).toEqual({ w: 18.75, h: 6.25 });
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-converted-length-is-written-to-the-hundredth} */
describe("writeLength and writeConverted", () => {
  const at300 = (w: number, h: number, unit: "in" | "cm") =>
    writeConverted(size(printSize(px(w, h), 300, unit)), unit);

  /** {@link openspec/specs/size-engine/spec.md#scenario-one-written-length} */
  it("writes 1920 px at 300 DPI as one length", () => {
    expect(writeLength(size(printSize(px(1920, 1920), 300, "in")).w, "in")).toBe("6.4 in");
    expect(writeLength(size(printSize(px(1920, 1920), 300, "cm")).w, "cm")).toBe("16.26 cm");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-written-lengths-in-inches} */
  it("writes pairs in inches", () => {
    expect(at300(1000, 1000, "in")).toBe("3.33 × 3.33 in");
    expect(at300(1800, 600, "in")).toBe("6 × 2 in");
    expect(at300(1950, 1200, "in")).toBe("6.5 × 4 in");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-written-lengths-in-centimetres} */
  it("writes pairs in centimetres", () => {
    expect(at300(1000, 1000, "cm")).toBe("8.47 × 8.47 cm");
    expect(at300(1800, 600, "cm")).toBe("15.24 × 5.08 cm");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-length-under-a-hundredth} */
  it("writes a length under half a hundredth as under 0.01", () => {
    expect(at300(1, 1, "in")).toBe("under 0.01 × under 0.01 in");
    expect(at300(1, 1, "cm")).toBe("0.01 × 0.01 cm");
    expect(writeLength(0.004, "in")).toBe("under 0.01 in");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-half-hundredth-rounds-up} */
  it("rounds 1.905 cm half up to 1.91 cm", () => {
    expect(writeLength(size(printSize(px(54, 54), 72, "cm")).w, "cm")).toBe("1.91 cm");
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-size-typed-in-centimetres-converts-to-pixels-through-inches} */
describe("pixelsOf", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a4-typed-in-centimetres} */
  it("gives A4 typed in cm the A4 pixels", () => {
    expect(pixelsOf(px(21, 29.7), 300, "cm")).toEqual({ w: 2480, h: 3508 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-4x6-in-both-units} */
  it("gives 4x6 the same pixels in both units", () => {
    expect(pixelsOf(px(4, 6), 300, "in")).toEqual({ w: 1200, h: 1800 });
    expect(pixelsOf(px(10.16, 15.24), 300, "cm")).toEqual({ w: 1200, h: 1800 });
  });

  it("is pixelSize for inches on every P1 chart size", () => {
    for (const p of POSTER_CHART) {
      for (const dpi of [300, 150]) expect(pixelsOf(p, dpi, "in")).toEqual(pixelSize(p, dpi));
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-pixel-size-converts-to-inches-and-back-unchanged} */
describe("the round trip", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-round-trip-at-the-presets-and-a-typed-resolution} */
  it("gives back every pixel count to 20000 at five resolutions, in inches and cm", () => {
    const drift: string[] = [];
    for (const dpi of [72, 96, 150, 300, 299.7]) {
      for (const unit of ["in", "cm"] as const) {
        for (let n = 1; n <= 20000; n++) {
          const back = pixelsOf(size(printSize(px(n, n), dpi, unit)), dpi, unit);
          if (back?.w !== n || back.h !== n) drift.push(`${n} px at ${dpi} ${unit}`);
        }
      }
    }
    expect(drift).toEqual([]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-written-length-does-not-round-trip} */
  it("does not round-trip the written 3.33 in", () => {
    expect(pixelsOf(px(3.33, 3.33), 300, "in")).toEqual({ w: 999, h: 999 });
    expect(pixelsOf(size(printSize(px(1000, 1000), 300, "in")), 300, "in")).toEqual({
      w: 1000,
      h: 1000,
    });
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-converter-offers-dpi-presets-with-a-use-each-and-300-dpi-as-the-default} */
describe("DPI_PRESETS", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-dpi-presets} */
  it("lists 72, 96, 150 and 300 with their uses, 96 on wide screens only, 300 the default", () => {
    expect(DPI_PRESETS).toEqual([
      { dpi: 72, use: "The old screen default, still in many web images", desktopOnly: false },
      { dpi: 96, use: "The CSS pixel and the Windows screen default", desktopOnly: true },
      { dpi: 150, use: "Large prints seen from a few feet away", desktopOnly: false },
      { dpi: 300, use: "Photo and art prints seen up close", desktopOnly: false },
    ]);
    expect(DEFAULT_DPI).toBe(300);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-preset-uses-are-their-own} */
  it("shares no use with the other lists", () => {
    const others = new Set(
      [CATALOG, PHOTO_PRINTS, ART_GROUPS, POSTERS, POSTER_CHART, POSTER_BOARDS].flatMap((l) =>
        l.map((x) => x.use),
      ),
    );
    for (const p of DPI_PRESETS) expect(others.has(p.use)).toBe(false);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-presets-say-when-and-against-what-they-were-checked} */
describe("DPI_CHECK", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-dpi-check-record} */
  it("holds a date not in the future and two or more sources with URLs", () => {
    expect(DPI_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(DPI_CHECK.date <= latestToday()).toBe(true);
    expect(DPI_CHECK.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of DPI_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-pixels-that-are-not-whole-or-a-resolution-that-is-not-positive-get-no-print-size} */
describe("refusals", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-no-print-size-for-bad-pixels} */
  it("gives no print size for bad pixels", () => {
    for (const p of [px(1200.5, 800), px(0, 800), px(-10, 800), px(NaN, 800), px(1800, Infinity)])
      expect(printSize(p, 300, "in")).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-print-size-for-a-bad-resolution} */
  it("gives no print size for a bad resolution", () => {
    for (const dpi of [0, -72, NaN, Infinity])
      expect(printSize(px(1800, 600), dpi, "in")).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-pixel-size-for-a-bad-centimetre-size} */
  it("gives no pixel size for a bad centimetre size or resolution", () => {
    for (const s of [px(0, 29.7), px(-21, 29.7), px(21, NaN)])
      expect(pixelsOf(s, 300, "cm")).toBeUndefined();
    expect(pixelsOf(px(21, 29.7), 0, "cm")).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-pixel-size-for-a-side-under-half-a-pixel} */
  it("gives no pixel size for a side under half a pixel", () => {
    expect(pixelsOf(px(0.001, 5), 300, "in")).toBeUndefined();
    expect(pixelsOf(px(0.001, 12.7), 300, "cm")).toBeUndefined();
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-converters-chart-lists-its-pixel-lengths} */
describe("PIXEL_CHART", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-pixel-lengths} */
  it("lists the twelve pixel lengths in order", () => {
    expect(PIXEL_CHART).toEqual([
      600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000, 6000,
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-chart-row-at-the-presets} */
  it("writes 1920 px at 72, 150 and 300 DPI", () => {
    const row = [72, 150, 300].map((dpi) =>
      writeLength(size(printSize(px(1920, 1920), dpi, "in")).w, "in"),
    );
    expect(row).toEqual(["26.67 in", "12.8 in", "6.4 in"]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-typed-pixel-count-is-read-as-whole-pixels} */
describe("readPixels", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-plain-and-grouped-pixel-counts} */
  it("reads plain and comma-grouped counts", () => {
    expect(readPixels("1920")).toEqual({ px: 1920, grouped: false });
    expect(readPixels(" 1920 ")).toEqual({ px: 1920, grouped: false });
    expect(readPixels("1,920")).toEqual({ px: 1920, grouped: true });
    expect(readPixels("10,000")).toEqual({ px: 10000, grouped: true });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-pixel-count-with-a-fraction} */
  it("refuses a fraction, naming the whole numbers around it", () => {
    expect(readPixels("1200.5")).toEqual({ error: "notWhole", below: 1200, above: 1201 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-empty-under-one-and-not-a-number} */
  it("refuses empty, under one and not a number", () => {
    expect(readPixels("")).toEqual({ error: "empty" });
    for (const t of ["0", "0.4"]) expect(readPixels(t)).toEqual({ error: "under1" });
    for (const t of ["abc", "1,92", "-10", "1e3"])
      expect(readPixels(t)).toEqual({ error: "notNumber" });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-pixel-count-too-large-to-count} */
  it("refuses a count too large to count exactly", () => {
    expect(readPixels("9".repeat(400))).toEqual({ error: "notNumber" });
    expect(readPixels("9007199254740992")).toEqual({ error: "notNumber" });
    expect(readPixels("9007199254740991")).toEqual({ px: 9007199254740991, grouped: false });
  });
});
