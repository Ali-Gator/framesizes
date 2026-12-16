import type { ArtGroup } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import {
  answer,
  artPrint,
  chartRows,
  CHECKED,
  CUSTOM_PRINT,
  drawnSize,
  EMPTY,
  FACTS,
  frames,
  groupSizes,
  LEAST_SUB,
  NONE_CLOSE,
  type Row,
} from "../copy";

/** A row as the widget shows it: name, sub, inches, cm, pixels, frame. */
const show = (r: Row) => [r.id, r.sub, r.dims.in, r.dims.cm, r.px, r.frame];
const ids = (rows: Row[]) => rows.map((r) => r.id);
const of = (w: number, h: number, id: string) => {
  const a = answer({ width: w, height: h });
  const r = [...a.fits, ...a.others].find((x) => x.id === id);
  if (!r) throw new Error(`${id} is not listed`);
  return frames(r.print);
};
const mats = (f: ReturnType<typeof frames>, unit: "in" | "cm" = "in") =>
  f.mats.map((m) => [m.frame, m.border[unit], m.preCut, m.note[unit]]);

const DEFAULT_FITS = [
  ["4x6", "", "4 × 6 in", "10.2 × 15.2 cm", "1200 × 1800 px", "4x6 frame"],
  ["8x12", "", "8 × 12 in", "20.3 × 30.5 cm", "2400 × 3600 px", "No ready-made frame"],
  ["12x18", "", "12 × 18 in", "30.5 × 45.7 cm", "3600 × 5400 px", "12x18 frame"],
  ["16x24", "", "16 × 24 in", "40.6 × 61 cm", "4800 × 7200 px", "No ready-made frame"],
  ["20x30", "", "20 × 30 in", "50.8 × 76.2 cm", "6000 × 9000 px", "20x30 frame"],
  ["24x36", "", "24 × 36 in", "61 × 91.4 cm", "7200 × 10800 px", "24x36 frame"],
];
const DEFAULT_CLOSE = [
  ["11x17", "cuts 2.9%", "11 × 17 in", "27.9 × 43.2 cm", "3300 × 5100 px", "11x17 frame"],
];

describe("the widget's answer", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("lists the default 2:3 sizes", () => {
    const a = answer({ width: 2, height: 3 });
    expect([a.ratio, a.orientation, a.count]).toEqual([
      "2:3",
      "Portrait",
      "6 sizes fit without cropping",
    ]);
    expect(a.fits.map(show)).toEqual(DEFAULT_FITS);
    expect([a.othersHead, a.othersSub]).toEqual([
      "Close, with a small crop",
      "Up to 3% comes off two sides",
    ]);
    expect(a.others.map(show)).toEqual(DEFAULT_CLOSE);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-phone} */
    expect([a.fitCount, a.phone]).toEqual(["6 sizes", "Portrait artwork, upright sizes."]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-typed-pixels-give-the-chips-list} */
  it("gives typed pixels the chip's list", () => {
    const a = answer({ width: 3000, height: 4500 });
    expect(a.ratio).toBe("2:3");
    expect(a.fits.map(show)).toEqual(DEFAULT_FITS);
    expect(a.others.map(show)).toEqual(DEFAULT_CLOSE);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-picking-the-45-chip} */
  it("lists 4:5", () => {
    const a = answer({ width: 4, height: 5 });
    expect([a.ratio, a.orientation, a.count]).toEqual([
      "4:5",
      "Portrait",
      "4 sizes fit without cropping",
    ]);
    expect(ids(a.fits)).toEqual(["4x5", "8x10", "16x20", "24x30"]);
    expect(a.others.map((r) => [r.id, r.sub])).toEqual([
      ["11x14", "cuts 1.8%"],
      ["22x28", "cuts 1.8%"],
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-landscape-artwork-turns-the-sizes} */
  it("turns the sizes for a landscape artwork", () => {
    const a = answer({ width: 6000, height: 4000 });
    expect([a.ratio, a.orientation, a.count]).toEqual([
      "3:2",
      "Landscape: sizes turn to match",
      "6 sizes fit without cropping",
    ]);
    expect(show(a.fits[1] as Row)).toEqual([
      "8x12",
      "landscape",
      "12 × 8 in",
      "30.5 × 20.3 cm",
      "3600 × 2400 px",
      "No ready-made frame",
    ]);
    expect([a.fits[2]?.dims.in, a.fits[2]?.frame]).toEqual(["18 × 12 in", "12x18 frame"]);
    expect([a.others[0]?.id, a.others[0]?.sub, a.others[0]?.dims.in]).toEqual([
      "11x17",
      "landscape, cuts 2.9%",
      "17 × 11 in",
    ]);
    expect(a.phone).toBe("Landscape artwork: sizes turn to match.");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-an-a4-file} */
  it("lists an A4 file", () => {
    const a = answer({ width: 2480, height: 3508 });
    expect(a.ratio).toBe("1:1.41");
    expect(a.fits.map((r) => [r.id, r.sub, r.dims.in, r.px, r.frame])).toEqual([
      ["A5", "cuts 0.3%", "5.8 × 8.3 in", "1748 × 2480 px", "No ready-made frame"],
      ["A4", "", "8.3 × 11.7 in", "2480 × 3508 px", "A4 frame"],
      ["A3", "", "11.7 × 16.5 in", "3508 × 4961 px", "A3 frame"],
      ["A2", "", "16.5 × 23.4 in", "4961 × 7016 px", "A2 frame"],
      ["A1", "cuts 0.1%", "23.4 × 33.1 in", "7016 × 9933 px", "A1 frame"],
    ]);
    expect(a.others.map((r) => [r.id, r.sub])).toEqual([
      ["5x7", "cuts 1.0%"],
      ["10x14", "cuts 1.0%"],
      ["20x28", "cuts 1.0%"],
    ]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-sizes-in-cm} */
    expect([a.fits[1]?.dims.cm, a.fits[0]?.dims.cm]).toEqual(["21 × 29.7 cm", "14.8 × 21 cm"]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-a-sizes-chip} */
    expect(answer({ width: 210, height: 297 })).toEqual({
      ...a,
      drawingName: expect.any(Function),
    });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-square-artwork} */
  it("lists a square artwork with nothing close", () => {
    const a = answer({ width: 1, height: 1 });
    expect([a.ratio, a.orientation, a.count]).toEqual([
      "1:1",
      "Square",
      "5 sizes fit without cropping",
    ]);
    expect(ids(a.fits)).toEqual(["8x8", "10x10", "12x12", "16x16", "20x20"]);
    expect(a.others).toEqual([]);
    expect(a.noneClose).toBe(true);
    expect(NONE_CLOSE).toBe("No size is close: the next shapes cut more than 3%.");
    expect(a.phone).toBe("Square artwork, upright sizes.");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-letter-shaped-pixels} */
  it("lists letter-shaped pixels", () => {
    const a = answer({ width: 2550, height: 3300 });
    expect(a.ratio).toBe("17:22");
    expect(ids(a.fits)).toEqual(["8.5x11"]);
    expect(a.count).toBe("1 size fits without cropping");
    expect(ids(a.others)).toEqual(["6x8", "9x12", "11x14", "12x16", "18x24", "22x28", "30x40"]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-phone-screenshot} */
  it("names the least-cut sizes when nothing fits", () => {
    const a = answer({ width: 1080, height: 1920 });
    expect([a.ratio, a.orientation, a.count]).toEqual([
      "9:16",
      "Portrait",
      "No standard size fits",
    ]);
    expect([a.least, a.noFit, LEAST_SUB]).toEqual([
      true,
      "No standard size fits 9:16.",
      "The sizes below cut the least.",
    ]);
    expect([a.othersHead, a.othersSub]).toEqual(["Least cut", "A strip comes off two sides"]);
    expect(a.others.map((r) => [r.id, r.sub])).toEqual([["11x17", "cuts 13.1%"]]);
    expect(CUSTOM_PRINT).toBe(
      "Many print shops also print custom sizes cut to your file’s shape, and a custom frame or mat can follow it.",
    );
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-one-field-empty} */
  it("says what to enter while a field is wrong", () => {
    expect(EMPTY).toBe("Enter both sides of your artwork to see the sizes that fit it.");
  });
});

describe("the drawing", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-default-drawing} */
  it("names and captions the default drawing", () => {
    const a = answer({ width: 2, height: 3 });
    expect(a.drawn.map((p) => p.id)).toEqual(["4x6", "8x12", "12x18", "16x24", "20x30", "24x36"]);
    expect(a.drawingName("4x6")).toBe(
      "Art print sizes that fit 2:3, drawn from one corner, 4x6 highlighted",
    );
    expect(a.caption).toBe(
      "Every size that fits 2:3 shares one corner and one diagonal: one file prints at all of them.",
    );
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-drawing-with-nothing-fitting} */
  it("names the least-cut drawing", () => {
    const a = answer({ width: 1080, height: 1920 });
    expect(a.drawn.map((p) => p.id)).toEqual(["11x17"]);
    expect(a.drawingName("11x17")).toBe(
      "Least-cut art print sizes for 9:16, drawn from one corner, 11x17 highlighted",
    );
    expect(a.caption).toBe(
      "These sizes have another shape, so each one cuts a strip off your artwork.",
    );
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-drawing-with-only-close-sizes} */
  it("names the drawing of close sizes", () => {
    const a = answer({ width: 25, height: 34 });
    expect(a.drawn.map((p) => p.id)).toEqual([
      "5x7",
      "6x8",
      "9x12",
      "10x14",
      "12x16",
      "18x24",
      "20x28",
      "30x40",
    ]);
    expect(a.drawingName("5x7")).toBe(
      "Art print sizes close to 1:1.36, drawn from one corner, 5x7 highlighted",
    );
    expect(a.caption).toBe(
      "These sizes have another shape, so each one cuts up to 3% off your artwork.",
    );
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-drawing-of-a-landscape-artwork} */
  it("draws turned sizes", () => {
    const a = answer({ width: 6000, height: 4000 });
    expect(a.drawn.every((p) => p.w > p.h)).toBe(true);
    expect(drawnSize(artPrint("8x12"))).toEqual({ id: "8x12", w: 8, h: 12, major: true });
  });
});

describe("an open size's frames", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-8x12-opened} */
  it("names 8x12's frames", () => {
    const f = of(2, 3, "8x12");
    expect(f.own).toBeNull();
    expect(mats(f)).toEqual([
      ["11x14", "1¾ in at the sides, 1¼ in at the top and bottom", false, "Mat cut to order."],
      [
        "11x17",
        "1¾ in at the sides, 2¾ in at the top and bottom",
        true,
        "Sold with a mat cut for this size.",
      ],
      ["12x16", "2¼ in all round", false, "Mat cut to order."],
      ["12x18", "2¼ in at the sides, 3¼ in at the top and bottom", false, "Mat cut to order."],
    ]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-8x12-in-cm} */
    expect(mats(f, "cm").map((m) => m[1])).toEqual([
      "4.4 cm at the sides, 3.2 cm at the top and bottom",
      "4.4 cm at the sides, 7 cm at the top and bottom",
      "5.7 cm all round",
      "5.7 cm at the sides, 8.3 cm at the top and bottom",
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-size-with-a-frame-of-its-own-size} */
  it("names 12x18's own frame", () => {
    const f = of(2, 3, "12x18");
    expect(f.own).toBe("12x18 frame");
    expect(mats(f).map((m) => [m[0], m[1]])).toEqual([
      ["16x20", "2¼ in at the sides, 1¼ in at the top and bottom"],
      ["18x24", "3¼ in all round"],
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-24x30-opened} */
  it("gives 24x30 a custom frame", () => {
    const f = of(4, 5, "24x30");
    expect([f.own, f.mats]).toEqual([null, []]);
    expect(f.custom?.in).toBe("A 2 in mat needs a 27.5 × 33.5 in frame, made to order.");
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-24x30-in-cm} */
    expect(f.custom?.cm).toBe("A 5.1 cm mat needs a 69.9 × 85.1 cm frame, made to order.");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a4-in-an-11x17-frame-cut-for-8x12} */
  it("names the 8x12 mat an A4 sits in", () => {
    const f = of(2480, 3508, "A4");
    expect(f.own).toBe("A4 frame");
    expect(mats(f)).toEqual([
      ["11x14", "1⅝ in at the sides, 1⅜ in at the top and bottom", false, "Mat cut to order."],
      [
        "11x17",
        "1¾ in at the sides, 2¾ in at the top and bottom",
        true,
        "Mat cut for 8x12: it overlaps the A4 by under ⅛ in at the top and bottom.",
      ],
      ["12x16", "2⅛ in at the sides, 2⅜ in at the top and bottom", false, "Mat cut to order."],
      ["12x18", "2⅛ in at the sides, 3⅜ in at the top and bottom", false, "Mat cut to order."],
    ]);
    expect(f.mats[1]?.note.cm).toBe(
      "Mat cut for 8x12: it overlaps the A4 by under 3 mm at the top and bottom.",
    );
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-landscape-size-opened} */
  it("names frames upright for a landscape size", () => {
    const f = of(6000, 4000, "8x12");
    expect(mats(f).map((m) => m[0])).toEqual(["11x14", "11x17", "12x16", "12x18"]);
    expect(f.mats[0]?.border.in).toBe("1¼ in at the sides, 1¾ in at the top and bottom");
  });
});

describe("the page's numbers", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-chart-in-the-server-html} */
  it("builds the chart", () => {
    const rows = chartRows();
    const sizes = rows.filter((r) => r.group === undefined);
    expect(sizes).toHaveLength(32);
    expect(rows.flatMap((r) => (r.group === undefined ? [] : [r.group]))).toEqual([
      "2:3 · camera photos and most printable art",
      "3:4 · phone photos and digital paintings",
      "4:5 · portraits and the classic 8x10",
      "11:14 · mid-size portrait and art prints",
      "5:7 · cards and small art prints",
      "ISO A · metric paper sizes, A5 to A1",
      "Square · square art and square photos",
      "US paper · letter and tabloid from a home or office printer",
    ]);
    const cells = (id: string) => {
      const r = sizes.find((x) => x.id === id);
      return r && "cells" in r ? r.cells : undefined;
    };
    expect(cells("8x12")).toEqual([
      "8 × 12 in",
      "20.3 × 30.5 cm",
      "2400 × 3600",
      "No ready-made frame",
    ]);
    expect(cells("A4")).toEqual(["8.3 × 11.7 in", "21 × 29.7 cm", "2480 × 3508", "A4 frame"]);
    expect(cells("30x40")).toEqual([
      "30 × 40 in",
      "76.2 × 101.6 cm",
      "9000 × 12000",
      "No ready-made frame",
    ]);
    expect(cells("11x17")).toEqual(["11 × 17 in", "27.9 × 43.2 cm", "3300 × 5100", "11x17 frame"]);
    expect(CHECKED).toBe("December 2026");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-shape-sections-in-the-server-html} */
  it("groups the shape sections", () => {
    const counts = [
      groupSizes("2:3"),
      groupSizes("3:4"),
      groupSizes("4:5"),
      groupSizes("11:14", "5:7"),
      groupSizes("iso"),
      groupSizes("square"),
      groupSizes("paper"),
    ].map((g) => g.length);
    expect(counts).toEqual([6, 5, 4, 5, 5, 5, 2]);
    expect(FACTS.px24x36).toBe("7200 × 10800 px");
    expect(FACTS.cutTabloidOn23).toBe("2.9%");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-cut-section-in-the-server-html} */
  it("works the three cuts", () => {
    expect(FACTS.cut11x14on45).toBe("1.8%");
    expect([FACTS.cutLetterOn34, FACTS.cutTabloidOn23]).toEqual(["2.9%", "2.9%"]);
    expect(FACTS.cutA5onA4).toBe("0.3%");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-questions-in-the-server-html} */
  it("gives the questions their numbers", () => {
    expect(FACTS.cut8x10on23).toBe("16.7%");
    expect(FACTS.pxA4).toBe("2480 × 3508 px");
    expect(FACTS.a5).toEqual({ in: "5.8 × 8.3 in", cm: "14.8 × 21 cm" });
    expect(FACTS.cut5x7onA4).toBe("1%");
  });

  /**
   * {@link openspec/specs/art-print-sizes/spec.md#scenario-the-shape-sections-in-the-server-html}
   * {@link openspec/specs/art-print-sizes/spec.md#scenario-the-questions-in-the-server-html}
   */
  it("backs the copy's frame claims", () => {
    const own = (group: ArtGroup) =>
      chartRows().flatMap((r) =>
        r.group === undefined && r.own && artPrint(r.id).group === group ? [r.id] : [],
      );
    const matsOnly = (id: string) => {
      const f = frames(artPrint(id));
      return f.own === null && f.mats.length > 0;
    };
    const custom = (id: string) => {
      const f = frames(artPrint(id));
      return f.own === null && f.mats.length === 0 && f.custom !== null;
    };
    expect(own("3:4")).toEqual(["12x16", "18x24"]);
    expect([matsOnly("6x8"), matsOnly("9x12"), custom("30x40")]).toEqual([true, true, true]);
    expect(own("4:5")).toEqual(expect.arrayContaining(["8x10", "16x20"]));
    expect(custom("24x30")).toBe(true);
    expect(own("square")).toEqual(groupSizes("square").map((p) => p.id));
    const f = frames(artPrint("8x12"));
    expect(f.own).toBeNull();
    expect(f.mats.map((m) => [m.frame, m.preCut])).toEqual([
      ["11x14", false],
      ["11x17", true],
      ["12x16", false],
      ["12x18", false],
    ]);
  });
});
