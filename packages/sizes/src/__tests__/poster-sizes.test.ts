import { describe, expect, it } from "vitest";

import { CATALOG, findFrame } from "../frames";
import { A_FRAMES, POSTERS } from "../poster";
import {
  comparePosters,
  pixelSize,
  POSTER_CHART,
  POSTER_CHECK,
  posterScene,
  type ChartPoster,
} from "../poster-sizes";
import { type Rect, REFERENCE_IDS, REFERENCES, wallScene, WALL_HEIGHT } from "../scene";
import { ACTUAL_SIZES, writeActual } from "../screen";
import type { Size } from "../units";
import { writeSize } from "../units";
import { latestToday } from "./latest-today";

const chart = (id: string): ChartPoster => {
  const found = POSTER_CHART.find((p) => p.id === id);
  if (!found) throw new Error(`${id} is not on the chart`);
  return found;
};
const turn = <T extends Size>(p: T): T => ({ ...p, w: p.h, h: p.w });
const px = (size: Size, dpi = 300) => {
  const found = pixelSize(size, dpi);
  return found && `${found.w} × ${found.h}`;
};
const top = (r: Rect) => r.y + r.h;
const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the poster size chart", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-poster-list} */
  it("lists eleven US sizes, then five A-series sizes", () => {
    expect(POSTER_CHART.map((p) => p.id)).toEqual([
      "8.5x11",
      "11x17",
      "12x18",
      "16x20",
      "18x24",
      "20x30",
      "24x30",
      "24x36",
      "27x40",
      "30x40",
      "36x48",
      "A4",
      "A3",
      "A2",
      "A1",
      "A0",
    ]);
    expect(POSTER_CHART.slice(0, 11).every((p) => p.group === "us")).toBe(true);
    expect(POSTER_CHART.slice(11).every((p) => p.group === "a-series")).toBe(true);
    for (const p of POSTER_CHART) expect(p.h, p.id).toBeGreaterThanOrEqual(p.w);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-use-lines} */
  it("gives each size its use", () => {
    expect(POSTER_CHART.map((p) => p.use)).toEqual([
      "Flyers and letter-size prints",
      "Event posters and tabloid prints",
      "Small wall posters",
      "Art and photo posters",
      "Medium wall posters",
      "Large photo posters",
      "Large art posters",
      "The standard large poster",
      "Movie theater posters",
      "Extra-large wall posters",
      "Trade show and research posters",
      "Flyers and small metric prints",
      "Metric event posters",
      "Medium metric wall posters",
      "Large metric wall posters",
      "Metric research and display posters",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-use-lines-are-its-own} */
  it("shares no use line with the poster frame picker or the catalog", () => {
    const others = new Set([...POSTERS.map((p) => p.use), ...CATALOG.map((f) => f.use)]);
    for (const p of POSTER_CHART) expect(others.has(p.use), p.use).toBe(false);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-shared-sizes-have-one-value} */
  it("takes shared sizes from the engine's other records", () => {
    for (const id of ["8.5x11", "11x17", "12x18", "16x20", "18x24", "20x30", "24x36", "27x40"]) {
      const frame = findFrame(id);
      expect({ w: chart(id).w, h: chart(id).h }, id).toEqual({ w: frame?.w, h: frame?.h });
    }
    for (const [id, list] of [
      ["A4", ACTUAL_SIZES],
      ["A3", ACTUAL_SIZES],
      ["A2", A_FRAMES],
      ["A1", A_FRAMES],
    ] as const) {
      const held = list.find((s) => s.id === id);
      expect({ w: chart(id).w, h: chart(id).h }, id).toEqual({ w: held?.w, h: held?.h });
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-a-series-sizes-from-their-millimetre-sizes} */
  it("writes the A-series sizes in both units", () => {
    const ids = ["A4", "A3", "A2", "A1", "A0"];
    expect(ids.map((id) => writeSize(chart(id), "cm"))).toEqual([
      "21 × 29.7 cm",
      "29.7 × 42 cm",
      "42 × 59.4 cm",
      "59.4 × 84.1 cm",
      "84.1 × 118.9 cm",
    ]);
    expect(ids.map((id) => writeActual(chart(id), "in"))).toEqual([
      "8.3 × 11.7 in",
      "11.7 × 16.5 in",
      "16.5 × 23.4 in",
      "23.4 × 33.1 in",
      "33.1 × 46.8 in",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-sizes-past-the-catalog} */
  it("writes the sizes past the catalog, which stay out of it", () => {
    expect(
      ["24x30", "30x40", "36x48"].map((id) => [
        id,
        writeSize(chart(id), "in"),
        writeSize(chart(id), "cm"),
        findFrame(id),
      ]),
    ).toEqual([
      ["24x30", "24 × 30 in", "61 × 76.2 cm", undefined],
      ["30x40", "30 × 40 in", "76.2 × 101.6 cm", undefined],
      ["36x48", "36 × 48 in", "91.4 × 121.9 cm", undefined],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-other-lists-do-not-change} */
  it("leaves the poster frame picker and the catalog as they are", () => {
    const sizes = (list: readonly (Size & { id: string })[]) =>
      list.map((p) => `${p.id} ${p.w.toFixed(3)} ${p.h.toFixed(3)}`);
    expect(sizes(POSTERS)).toEqual([
      "11x17 11.000 17.000",
      "12x18 12.000 18.000",
      "16x20 16.000 20.000",
      "18x24 18.000 24.000",
      "20x30 20.000 30.000",
      "24x36 24.000 36.000",
      "27x40 27.000 40.000",
      "A3 11.693 16.535",
      "A2 16.535 23.386",
      "A1 23.386 33.110",
    ]);
    expect(sizes(CATALOG).map((line) => line.split(" ")[0])).toEqual([
      "4x6",
      "5x7",
      "8x10",
      "8.5x11",
      "11x14",
      "11x17",
      "12x16",
      "12x18",
      "16x20",
      "18x24",
      "20x24",
      "20x30",
      "24x36",
      "27x40",
      "8x8",
      "10x10",
      "12x12",
      "16x16",
      "20x20",
    ]);
    for (const f of CATALOG) expect(f.id, f.id).toBe(`${f.w}x${f.h}`);
  });
});

describe("the chart's check record", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-check-record} */
  it("holds a past date and named sources, one for the A-series", () => {
    expect(POSTER_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(POSTER_CHECK.date <= latestToday()).toBe(true);
    expect(POSTER_CHECK.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of POSTER_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
    expect(POSTER_CHECK.sources.some((s) => s.name.includes("ISO 216"))).toBe(true);
  });
});

describe("pixel sizes", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-us-poster-sizes-at-300-dpi} */
  it("gives US poster sizes at 300 DPI", () => {
    expect(
      ["11x17", "18x24", "24x30", "24x36", "30x40", "36x48"].map((id) => px(chart(id))),
    ).toEqual([
      "3300 × 5100",
      "5400 × 7200",
      "7200 × 9000",
      "7200 × 10800",
      "9000 × 12000",
      "10800 × 14400",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-series-sizes-at-300-dpi} */
  it("gives A-series sizes at 300 DPI", () => {
    expect(["A4", "A3", "A2", "A1", "A0"].map((id) => px(chart(id)))).toEqual([
      "2480 × 3508",
      "3508 × 4961",
      "4961 × 7016",
      "7016 × 9933",
      "9933 × 14043",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-lower-resolution} */
  it("gives sizes at 150 DPI", () => {
    expect([px(chart("24x36"), 150), px(chart("A1"), 150)]).toEqual(["3600 × 5400", "3508 × 4967"]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-turned-size-in-pixels} */
  it("keeps a turned size turned", () => {
    expect(px({ w: 36, h: 24 })).toBe("10800 × 7200");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-binary-half-rounds-up} */
  it("rounds a side that is exactly half a pixel up, despite the binary error", () => {
    expect(px({ w: 1.13, h: 1.13 }, 150)).toBe("170 × 170");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-pixel-size} */
  it("gives no pixel size for a size or resolution that is not positive", () => {
    expect(pixelSize({ w: 0, h: 36 }, 300)).toBeUndefined();
    expect(pixelSize({ w: 24, h: 36 }, 0)).toBeUndefined();
    expect(pixelSize({ w: 24, h: 36 }, Number.NaN)).toBeUndefined();
  });
});

describe("posters on the wall", () => {
  const hang = (ids: string[], reference: (typeof REFERENCE_IDS)[number]) => {
    const scene = posterScene(ids.map(chart), reference);
    if (!scene) throw new Error(`no scene for ${ids.join(", ")}`);
    return scene;
  };

  /** {@link openspec/specs/size-engine/spec.md#scenario-18x24-and-24x36-above-the-sofa} */
  it("hangs 18x24 and 24x36 above the sofa on one bottom line", () => {
    const scene = hang(["18x24", "24x36"], "sofa");
    expect(scene.map((p) => p.id)).toEqual(["24x36", "18x24"]);
    expect(scene.map((p) => p.rect.y)).toEqual([42, 42]);
    expect(scene.map((p) => top(p.rect))).toEqual([78, 66]);
    for (const p of scene) expect(p.rect.x + p.rect.w / 2).toBe(0);
    const frame = wallScene({ frame: { w: 16, h: 20 }, reference: "sofa" }).frame.outside;
    expect(frame.x + frame.w / 2).toBe(0);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-18x24-and-24x36-beside-a-person} */
  it("centres 18x24 and 24x36 57 in from the floor beside a person", () => {
    const scene = hang(["18x24", "24x36"], "person");
    expect(scene.map((p) => [p.id, p.rect.y, top(p.rect)])).toEqual([
      ["24x36", 39, 75],
      ["18x24", 45, 69],
    ]);
    for (const p of scene) expect(p.rect.x + p.rect.w / 2).toBe(10);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-three-posters-beside-the-door} */
  it("hangs three posters beside the door, largest first", () => {
    const scene = hang(["11x17", "18x24", "24x36"], "door");
    expect(scene.map((p) => p.id)).toEqual(["24x36", "18x24", "11x17"]);
    for (const p of scene) {
      expect(p.rect.y + p.rect.h / 2).toBe(57);
      expect(p.rect.x + p.rect.w / 2).toBe(14);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-every-chart-size-fits-the-wall} */
  it("keeps every chart size on the wall and clear of the reference", () => {
    for (const turned of [false, true]) {
      const sizes = POSTER_CHART.map((p) => (turned ? turn(p) : p));
      for (const reference of REFERENCE_IDS) {
        for (const a of sizes) {
          for (const b of [undefined, ...sizes]) {
            const scene = posterScene(b ? [a, b] : [a], reference);
            if (!scene) throw new Error(`no scene for ${a.id}`);
            for (const p of scene) {
              const where = `${p.id}${turned ? " turned" : ""} by the ${reference}`;
              expect(p.rect.y, where).toBeGreaterThanOrEqual(0);
              expect(top(p.rect), where).toBeLessThanOrEqual(WALL_HEIGHT);
              if (reference !== "sofa")
                expect(overlaps(p.rect, REFERENCES[reference].box), where).toBe(false);
            }
          }
        }
      }
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-wall-scene-for-one-frame-is-unchanged} */
  it("leaves the wall scene for one frame as it was", () => {
    const scene = wallScene({ frame: { w: 16, h: 20 }, reference: "sofa" });
    expect(scene.frame.outside.y).toBe(42);
    expect(top(scene.frame.outside)).toBe(64);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-scene} */
  it("gives no scene for none, four, or a negative size", () => {
    expect(posterScene([], "sofa")).toBeUndefined();
    expect(posterScene(["8.5x11", "11x17", "18x24", "24x36"].map(chart), "sofa")).toBeUndefined();
    expect(posterScene([{ w: -18, h: 24 }], "person")).toBeUndefined();
  });
});

describe("compared posters", () => {
  const compare = (ids: string[]) => {
    const found = comparePosters(ids.map(chart));
    if (!found) throw new Error(`no comparison for ${ids.join(", ")}`);
    return found;
  };

  /** {@link openspec/specs/size-engine/spec.md#scenario-18x24-and-24x36} */
  it("says 24x36 is 2 times 18x24, 6 in wider and 12 in taller", () => {
    expect(compare(["24x36", "18x24"]).map((p) => [p.id, p.times, p.wider, p.taller])).toEqual([
      ["18x24", 1, 0, 0],
      ["24x36", 2, 6, 12],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-three-posters-compared} */
  it("compares three posters against the smallest", () => {
    expect(compare(["11x17", "18x24", "24x36"]).map((p) => [p.id, p.times])).toEqual([
      ["11x17", 1],
      ["18x24", 2.3],
      ["24x36", 4.6],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-us-size-and-an-a-series-size} */
  it("compares 18x24 with A2", () => {
    const [first, second] = compare(["18x24", "A2"]);
    expect([first?.id, second?.id, second?.times]).toEqual(["A2", "18x24", 1.1]);
    expect(second?.wider).toBeCloseTo(1.46, 2);
    expect(second?.taller).toBeCloseTo(0.61, 2);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-wider-size-that-is-shorter} */
  it("gives a negative width for a narrower size", () => {
    const [first, second] = compare(["A4", "8.5x11"]);
    expect([first?.id, second?.id, second?.times]).toEqual(["8.5x11", "A4", 1]);
    expect(second?.wider).toBeCloseTo(-0.23, 2);
    expect(second?.taller).toBeCloseTo(0.69, 2);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-comparison} */
  it("gives no comparison for one, four, a size that is not positive, or mixed orientations", () => {
    expect(comparePosters([chart("24x36")])).toBeUndefined();
    expect(comparePosters(["8.5x11", "11x17", "18x24", "24x36"].map(chart))).toBeUndefined();
    expect(comparePosters([chart("24x36"), { w: 18, h: Number.NaN }])).toBeUndefined();
    expect(comparePosters([chart("18x24"), turn(chart("18x24"))])).toBeUndefined();
    expect(comparePosters([{ w: 12, h: 12 }, turn(chart("18x24"))])).toHaveLength(2);
  });
});
