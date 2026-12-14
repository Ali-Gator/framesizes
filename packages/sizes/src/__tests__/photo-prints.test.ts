import { describe, expect, it } from "vitest";

import { CATALOG, findFrame } from "../frames";
import type { Art } from "../mockup";
import { PHOTO_CHECK, PHOTO_PRINTS, photoCrop, type PhotoPrint } from "../photo-prints";
import { POSTERS } from "../poster";
import { POSTER_CHART } from "../poster-sizes";
import { writeSize } from "../units";
import { latestToday } from "./latest-today";

const IDS = [
  "wallet",
  "3.5x5",
  "4x6",
  "5x7",
  "8x10",
  "8.5x11",
  "11x14",
  "12x18",
  "16x20",
  "16x24",
  "20x30",
  "4x4",
  "5x5",
  "8x8",
  "12x12",
];
const SHARED = ["4x6", "5x7", "8x10", "8.5x11", "11x14", "12x18", "16x20", "20x30", "8x8", "12x12"];
const NEW = ["wallet", "3.5x5", "16x24", "4x4", "5x5"];

const chart = (id: string): PhotoPrint => {
  const found = PHOTO_PRINTS.find((p) => p.id === id);
  if (!found) throw new Error(`${id} is not on the chart`);
  return found;
};
const PHONE: Art = { width: 4032, height: 3024 };
const CAMERA: Art = { width: 6000, height: 4000 };
/** The cut as a percent. */
const cutPct = (photo: Art, id: string) => 100 * (photoCrop(photo, chart(id))?.cut ?? NaN);

/** {@link openspec/specs/size-engine/spec.md#requirement-the-photo-print-chart-lists-standard-photo-print-sizes-from-wallet-to-20x30} */
describe("the photo print chart", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-photo-print-list} */
  it("lists four small prints, seven enlargements and four squares, upright", () => {
    expect(PHOTO_PRINTS.map((p) => p.id)).toEqual(IDS);
    expect(PHOTO_PRINTS.map((p) => p.group)).toEqual([
      ...Array<string>(4).fill("small"),
      ...Array<string>(7).fill("enlargement"),
      ...Array<string>(4).fill("square"),
    ]);
    for (const p of PHOTO_PRINTS) {
      expect(p.h, p.id).toBeGreaterThanOrEqual(p.w);
      expect(p.use, p.id).not.toBe("");
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-photo-charts-use-lines} */
  it("gives each size its use", () => {
    expect(PHOTO_PRINTS.map((p) => p.use)).toEqual([
      "Wallets, school photos and keepsakes",
      "Small album prints and photo cards",
      "The everyday snapshot print",
      "Cards, invitations and small frames",
      "Classic portraits and school photos",
      "Letter-size prints from a home printer",
      "Portraits for a wall",
      "Enlargements of camera photos",
      "Family portraits and wall prints",
      "Large prints of camera photos",
      "Statement prints for a large wall",
      "Small square prints of square photos",
      "Square prints for albums and gifts",
      "Square prints for frames and photo books",
      "Large square wall prints",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-photo-charts-use-lines-are-its-own} */
  it("shares no use line with the frame catalog, the poster picker or the poster chart", () => {
    const others = new Set([...CATALOG, ...POSTERS, ...POSTER_CHART].map((s) => s.use));
    for (const p of PHOTO_PRINTS) expect(others.has(p.use), p.use).toBe(false);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-photo-sizes-the-catalog-holds-have-one-value} */
  it("takes the catalog's width and height for the sizes it holds", () => {
    for (const id of SHARED) {
      const frame = findFrame(id);
      expect(frame, id).toBeDefined();
      expect({ w: chart(id).w, h: chart(id).h }, id).toEqual({ w: frame?.w, h: frame?.h });
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-sizes-the-catalog-does-not-hold} */
  it("writes the five new sizes and keeps them out of the catalog", () => {
    expect(NEW.map((id) => [writeSize(chart(id), "in"), writeSize(chart(id), "cm")])).toEqual([
      ["2.5 × 3.5 in", "6.4 × 8.9 cm"],
      ["3.5 × 5 in", "8.9 × 12.7 cm"],
      ["16 × 24 in", "40.6 × 61 cm"],
      ["4 × 4 in", "10.2 × 10.2 cm"],
      ["5 × 5 in", "12.7 × 12.7 cm"],
    ]);
    for (const id of NEW) {
      const { w, h } = chart(id);
      expect(
        CATALOG.some((f) => f.w === w && f.h === h),
        id,
      ).toBe(false);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-other-lists-do-not-change-with-the-photo-list} */
  it("leaves the catalog, the poster picker and the poster chart as they were", () => {
    const sizes = (list: readonly { id: string; w: number; h: number }[]) =>
      list.map(({ id, w, h }) => `${id} ${+w.toFixed(3)}x${+h.toFixed(3)}`);
    expect(sizes(CATALOG)).toEqual([
      "4x6 4x6",
      "5x7 5x7",
      "8x10 8x10",
      "8.5x11 8.5x11",
      "11x14 11x14",
      "11x17 11x17",
      "12x16 12x16",
      "12x18 12x18",
      "16x20 16x20",
      "18x24 18x24",
      "20x24 20x24",
      "20x30 20x30",
      "24x36 24x36",
      "27x40 27x40",
      "8x8 8x8",
      "10x10 10x10",
      "12x12 12x12",
      "16x16 16x16",
      "20x20 20x20",
    ]);
    expect(sizes(POSTERS)).toEqual([
      "11x17 11x17",
      "12x18 12x18",
      "16x20 16x20",
      "18x24 18x24",
      "20x30 20x30",
      "24x36 24x36",
      "27x40 27x40",
      "A3 11.693x16.535",
      "A2 16.535x23.386",
      "A1 23.386x33.11",
    ]);
    expect(sizes(POSTER_CHART)).toEqual([
      "8.5x11 8.5x11",
      "11x17 11x17",
      "12x18 12x18",
      "16x20 16x20",
      "18x24 18x24",
      "20x30 20x30",
      "24x30 24x30",
      "24x36 24x36",
      "27x40 27x40",
      "30x40 30x40",
      "36x48 36x48",
      "A4 8.268x11.693",
      "A3 11.693x16.535",
      "A2 16.535x23.386",
      "A1 23.386x33.11",
      "A0 33.11x46.811",
    ]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-each-photo-print-size-names-its-shape} */
describe("shapes", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-shapes} */
  it("names each size's shape in lowest whole numbers, short side first", () => {
    expect(PHOTO_PRINTS.map((p) => p.shape)).toEqual([
      "5:7",
      "7:10",
      "2:3",
      "5:7",
      "4:5",
      "17:22",
      "11:14",
      "2:3",
      "4:5",
      "2:3",
      "2:3",
      "1:1",
      "1:1",
      "1:1",
      "1:1",
    ]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-photo-print-chart-says-when-and-against-what-it-was-checked} */
describe("the check record", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-photo-charts-check-record} */
  it("holds a past date and two or more photo labs with URLs", () => {
    expect(PHOTO_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(PHOTO_CHECK.date <= latestToday()).toBe(true);
    expect(PHOTO_CHECK.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of PHOTO_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-photo-print-size-says-how-much-of-a-photo-it-cuts} */
describe("the cut", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-phone-photo-landscape} */
  it("turns every size to a landscape phone photo and gives its cut", () => {
    for (const p of PHOTO_PRINTS) {
      const crop = photoCrop(PHONE, p);
      expect(crop?.print, p.id).toMatchObject({ id: p.id, w: p.h, h: p.w });
    }
    expect(photoCrop(PHONE, chart("4x6"))?.print).toMatchObject({ w: 6, h: 4 });
    const expected: Record<string, number> = {
      "4x6": 11.1,
      "12x18": 11.1,
      "16x24": 11.1,
      "20x30": 11.1,
      wallet: 4.8,
      "5x7": 4.8,
      "3.5x5": 6.7,
      "8.5x11": 2.9,
      "11x14": 4.5,
      "4x4": 25,
      "5x5": 25,
      "8x8": 25,
      "12x12": 25,
    };
    for (const [id, pct] of Object.entries(expected))
      expect(cutPct(PHONE, id), id).toBeCloseTo(pct, 1);
    for (const id of ["8x10", "16x20"]) expect(cutPct(PHONE, id), id).toBeCloseTo(6.25, 4);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-camera-photo} */
  it("gives a camera photo's cuts", () => {
    for (const id of ["4x6", "12x18", "16x24", "20x30"]) expect(cutPct(CAMERA, id), id).toBe(0);
    const expected: Record<string, number> = {
      "3.5x5": 4.8,
      "5x7": 6.7,
      "8x10": 16.7,
      "4x4": 33.3,
      "5x5": 33.3,
      "8x8": 33.3,
      "12x12": 33.3,
    };
    for (const [id, pct] of Object.entries(expected))
      expect(cutPct(CAMERA, id), id).toBeCloseTo(pct, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-phone-photo-portrait} */
  it("keeps the print upright for a portrait photo", () => {
    const crop = photoCrop({ width: 3024, height: 4032 }, chart("4x6"));
    expect(crop?.print).toMatchObject({ w: 4, h: 6 });
    expect(100 * (crop?.cut ?? NaN)).toBeCloseTo(11.1, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-wide-photo-and-a-square-photo} */
  it("turns the print for a wide photo and keeps it upright for a square one", () => {
    const wide = photoCrop({ width: 1920, height: 1080 }, chart("4x6"));
    expect(wide?.print).toMatchObject({ w: 6, h: 4 });
    expect(100 * (wide?.cut ?? NaN)).toBeCloseTo(15.6, 1);
    const square = photoCrop({ width: 3024, height: 3024 }, chart("4x6"));
    expect(square?.print).toMatchObject({ w: 4, h: 6 });
    expect(100 * (square?.cut ?? NaN)).toBeCloseTo(33.3, 1);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-part-of-a-photo-a-print-keeps-is-centred-and-follows-a-focus-point} */
describe("the kept part", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-phone-photo-at-4x6-centred} */
  it("centres a phone photo's kept part at 4x6", () => {
    expect(photoCrop(PHONE, chart("4x6"))?.kept).toEqual({ x: 0, y: 168, w: 4032, h: 2688 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-focus-point-moves-a-photos-kept-part} */
  it("slides it with the focus point", () => {
    expect(photoCrop(PHONE, chart("4x6"), 0)?.kept.y).toBe(0);
    expect(photoCrop(PHONE, chart("4x6"), 1)?.kept.y).toBe(336);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-portrait-photo-and-a-square-photo-at-4x6} */
  it("keeps the middle of a portrait photo and of a square photo", () => {
    expect(photoCrop({ width: 3024, height: 4032 }, chart("4x6"))?.kept).toEqual({
      x: 168,
      y: 0,
      w: 2688,
      h: 4032,
    });
    expect(photoCrop({ width: 3024, height: 3024 }, chart("4x6"))?.kept).toEqual({
      x: 504,
      y: 0,
      w: 2016,
      h: 3024,
    });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-photo-with-the-prints-shape} */
  it("keeps the whole photo when it has the print's shape", () => {
    expect(photoCrop(CAMERA, chart("4x6"))?.kept).toEqual({ x: 0, y: 0, w: 6000, h: 4000 });
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-photo-or-print-that-is-not-a-positive-size-gets-no-crop-answer} */
describe("no crop answer", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-no-crop-answer} */
  it("gives none for a bad photo or a bad print", () => {
    expect(photoCrop({ width: 0, height: 3024 }, chart("4x6"))).toBeUndefined();
    expect(photoCrop({ width: 4032, height: NaN }, chart("4x6"))).toBeUndefined();
    expect(photoCrop(PHONE, { w: -4, h: 6 })).toBeUndefined();
  });
});
