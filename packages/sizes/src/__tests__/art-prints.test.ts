import { describe, expect, it } from "vitest";

import {
  ART_CHECK,
  ART_GROUPS,
  ART_PRINTS,
  type ArtFit,
  artFits,
  artFrames,
  type ArtPrint,
  ratioName,
} from "../art-prints";
import { CATALOG, findFrame } from "../frames";
import { type Art, cutOf } from "../mockup";
import { PHOTO_PRINTS } from "../photo-prints";
import { A_FRAMES, POSTERS, posterFrames } from "../poster";
import { POSTER_BOARDS } from "../poster-board";
import { POSTER_CHART } from "../poster-sizes";
import { ACTUAL_SIZES } from "../screen";
import { writeSize } from "../units";
import { latestToday } from "./latest-today";

const NEW = ["8x12", "6x8", "9x12", "4x5", "10x14", "20x28", "A5"];
const FROM_CATALOG = [
  "4x6",
  "12x18",
  "20x30",
  "24x36",
  "12x16",
  "18x24",
  "8x10",
  "16x20",
  "11x14",
  "5x7",
  "8x8",
  "10x10",
  "12x12",
  "16x16",
  "20x20",
  "8.5x11",
  "11x17",
];
const TWO_THREE = ["4x6", "8x12", "12x18", "16x24", "20x30", "24x36"];

const list = (id: string): ArtPrint => {
  const found = ART_PRINTS.find((p) => p.id === id);
  if (!found) throw new Error(`${id} is not an art print size`);
  return found;
};
const turn = (p: ArtPrint): ArtPrint => ({ ...p, w: p.h, h: p.w });
const fits = (art: Art) => {
  const found = artFits(art);
  if (!found) throw new Error(`no answer for ${art.width} by ${art.height}`);
  return found;
};
const ids = (l: readonly ArtFit[]) => l.map((f) => f.print.id);
const pct = (l: readonly ArtFit[], id: string) =>
  100 * (l.find((f) => f.print.id === id)?.cut ?? NaN);
const art = (width: number, height: number): Art => ({ width, height });

/** {@link openspec/specs/size-engine/spec.md#requirement-the-art-print-list-groups-standard-art-print-sizes-by-shape} */
describe("the art print list", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-art-print-list} */
  it("lists 32 sizes in eight shape groups, upright", () => {
    expect(ART_PRINTS.map((p) => `${p.group} ${p.id}`)).toEqual([
      ...TWO_THREE.map((id) => `2:3 ${id}`),
      ...["6x8", "9x12", "12x16", "18x24", "30x40"].map((id) => `3:4 ${id}`),
      ...["4x5", "8x10", "16x20", "24x30"].map((id) => `4:5 ${id}`),
      ...["11x14", "22x28"].map((id) => `11:14 ${id}`),
      ...["5x7", "10x14", "20x28"].map((id) => `5:7 ${id}`),
      ...["A5", "A4", "A3", "A2", "A1"].map((id) => `iso ${id}`),
      ...["8x8", "10x10", "12x12", "16x16", "20x20"].map((id) => `square ${id}`),
      ...["8.5x11", "11x17"].map((id) => `paper ${id}`),
    ]);
    for (const p of ART_PRINTS) expect(p.h, p.id).toBeGreaterThanOrEqual(p.w);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-art-print-groups} */
  it("labels each group and gives it a use", () => {
    expect(ART_GROUPS.map((g) => g.id)).toEqual([
      "2:3",
      "3:4",
      "4:5",
      "11:14",
      "5:7",
      "iso",
      "square",
      "paper",
    ]);
    expect(ART_GROUPS.map((g) => g.label)).toEqual([
      "2:3",
      "3:4",
      "4:5",
      "11:14",
      "5:7",
      "ISO A",
      "Square",
      "US paper",
    ]);
    expect(ART_GROUPS.map((g) => g.use)).toEqual([
      "Camera photos and most printable art",
      "Phone photos and digital paintings",
      "Portraits and the classic 8x10",
      "Mid-size portrait and art prints",
      "Cards and small art prints",
      "Metric paper sizes, A5 to A1",
      "Square art and square photos",
      "Letter and tabloid from a home or office printer",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-art-print-uses-are-their-own} */
  it("shares no use with the catalog, the photo chart, the poster picker, chart or boards", () => {
    const others = new Set(
      [...CATALOG, ...PHOTO_PRINTS, ...POSTERS, ...POSTER_CHART, ...POSTER_BOARDS].map(
        (s) => s.use,
      ),
    );
    for (const g of ART_GROUPS) expect(others.has(g.use), g.use).toBe(false);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-art-print-sizes-held-elsewhere-have-one-value} */
  it("takes the width and height of the records that hold a size", () => {
    const same = (id: string, size: { w: number; h: number } | undefined) => {
      expect(size, id).toBeDefined();
      expect({ w: list(id).w, h: list(id).h }, id).toEqual({ w: size?.w, h: size?.h });
    };
    for (const id of FROM_CATALOG) same(id, findFrame(id));
    same(
      "16x24",
      PHOTO_PRINTS.find((p) => p.id === "16x24"),
    );
    for (const id of ["24x30", "30x40"])
      same(
        id,
        POSTER_CHART.find((p) => p.id === id),
      );
    same(
      "22x28",
      POSTER_BOARDS.find((p) => p.id === "22x28"),
    );
    for (const id of ["A4", "A3", "A2", "A1"])
      same(
        id,
        [...ACTUAL_SIZES, ...A_FRAMES].find((s) => s.id === id),
      );
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-art-print-sizes-no-other-list-holds} */
  it("writes the seven new sizes and keeps them out of the catalog", () => {
    expect(NEW.map((id) => [writeSize(list(id), "in"), writeSize(list(id), "cm")])).toEqual([
      ["8 × 12 in", "20.3 × 30.5 cm"],
      ["6 × 8 in", "15.2 × 20.3 cm"],
      ["9 × 12 in", "22.9 × 30.5 cm"],
      ["4 × 5 in", "10.2 × 12.7 cm"],
      ["10 × 14 in", "25.4 × 35.6 cm"],
      ["20 × 28 in", "50.8 × 71.1 cm"],
      [writeSize(list("A5"), "in"), "14.8 × 21 cm"],
    ]);
    expect([list("A5").w * 25.4, list("A5").h * 25.4].map((n) => +n.toFixed(6))).toEqual([
      148, 210,
    ]);
    for (const id of NEW) {
      const { w, h } = list(id);
      expect(
        CATALOG.some((f) => Math.abs(f.w - w) < 1e-9 && Math.abs(f.h - h) < 1e-9),
        id,
      ).toBe(false);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-other-lists-do-not-change-with-the-art-print-list} */
  it("leaves the catalog, photo chart, poster picker, poster chart and boards as they were", () => {
    const sizes = (l: readonly { id: string; w: number; h: number }[]) =>
      l.map(({ id, w, h }) => `${id} ${+w.toFixed(3)}x${+h.toFixed(3)}`);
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
    expect(sizes(PHOTO_PRINTS)).toEqual([
      "wallet 2.5x3.5",
      "3.5x5 3.5x5",
      "4x6 4x6",
      "5x7 5x7",
      "8x10 8x10",
      "8.5x11 8.5x11",
      "11x14 11x14",
      "12x18 12x18",
      "16x20 16x20",
      "16x24 16x24",
      "20x30 20x30",
      "4x4 4x4",
      "5x5 5x5",
      "8x8 8x8",
      "12x12 12x12",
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
    expect(sizes(POSTER_BOARDS)).toEqual([
      "22x28 22x28",
      "14x22 14x22",
      "16x20 16x20",
      "20x30 20x30",
      "24x36 24x36",
      "30x40 30x40",
      "48x36 48x36",
      "40x28 40x28",
    ]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-art-print-list-says-when-and-against-what-it-was-checked} */
describe("the art print check record", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-art-print-check-record} */
  it("holds a past date and two or more art print sellers with URLs", () => {
    expect(ART_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(ART_CHECK.date <= latestToday()).toBe(true);
    expect(ART_CHECK.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of ART_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-gets-the-art-print-sizes-that-fit-it-without-cropping} */
describe("sizes that fit without cropping", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-23-artwork} */
  it("fits the 2:3 sizes to a 2000 by 3000 artwork, upright, cutting nothing", () => {
    const { fit } = fits(art(2000, 3000));
    expect(ids(fit)).toEqual(TWO_THREE);
    for (const f of fit) {
      expect(f.print.h).toBeGreaterThan(f.print.w);
      expect(f.cut).toBeCloseTo(0, 9);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-landscape-32-artwork} */
  it("turns the 2:3 sizes for a 6000 by 4000 artwork", () => {
    const { fit } = fits(art(6000, 4000));
    expect(ids(fit)).toEqual(TWO_THREE);
    expect(fit.map((f) => `${f.print.w}x${f.print.h}`)).toEqual([
      "6x4",
      "12x8",
      "18x12",
      "24x16",
      "30x20",
      "36x24",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-34-a-45-and-a-square-artwork} */
  it("fits the 3:4, 4:5 and square sizes to their artworks", () => {
    expect(ids(fits(art(3000, 4000)).fit)).toEqual(["6x8", "9x12", "12x16", "18x24", "30x40"]);
    expect(ids(fits(art(2400, 3000)).fit)).toEqual(["4x5", "8x10", "16x20", "24x30"]);
    expect(ids(fits(art(3000, 3000)).fit)).toEqual(["8x8", "10x10", "12x12", "16x16", "20x20"]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-an-a4-file-fits-every-a-size} */
  it("fits every A size to an A4 file, A5 cutting 0.3%", () => {
    const { fit } = fits(art(2480, 3508));
    expect(ids(fit)).toEqual(["A5", "A4", "A3", "A2", "A1"]);
    expect(pct(fit, "A5")).toBeCloseTo(0.3, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-edge-of-fitting} */
  it("fits 4x6 at a 0.4% cut and not at 0.7%", () => {
    const first = fits(art(1000, 1494));
    expect(pct(first.fit, "4x6")).toBeCloseTo(0.4, 1);
    const second = fits(art(1000, 1490));
    expect(ids(second.fit)).not.toContain("4x6");
    expect(pct(second.close, "4x6")).toBeCloseTo(0.7, 1);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-gets-the-art-print-sizes-that-come-close} */
describe("sizes that come close", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-close-sizes-for-common-shapes} */
  it("names the near shapes with their cuts", () => {
    const two = fits(art(2000, 3000)).close;
    expect(ids(two)).toEqual(["11x17"]);
    expect(pct(two, "11x17")).toBeCloseTo(2.9, 1);
    const four = fits(art(2400, 3000)).close;
    expect(ids(four)).toEqual(["11x14", "22x28"]);
    for (const id of ["11x14", "22x28"]) expect(pct(four, id)).toBeCloseTo(1.8, 1);
    const three = fits(art(3000, 4000)).close;
    expect(ids(three)).toEqual(["8.5x11"]);
    expect(pct(three, "8.5x11")).toBeCloseTo(2.9, 1);
    const iso = fits(art(2480, 3508)).close;
    expect(ids(iso)).toEqual(["5x7", "10x14", "20x28"]);
    for (const id of ["5x7", "10x14", "20x28"]) expect(pct(iso, id)).toBeCloseTo(1.0, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-past-close} */
  it("leaves out 8.5x11 for a 4:5 artwork at a 3.4% cut", () => {
    expect(ids(fits(art(2400, 3000)).close)).not.toContain("8.5x11");
    expect(100 * cutOf(art(2400, 3000), list("8.5x11"))).toBeCloseTo(3.4, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-close-sizes-from-several-shapes-smallest-first} */
  it("lists close sizes from several shapes smallest first", () => {
    const { close } = fits(art(2550, 3300));
    expect(ids(close)).toEqual(["6x8", "9x12", "11x14", "12x16", "18x24", "22x28", "30x40"]);
    for (const id of ["11x14", "22x28"]) expect(pct(close, id)).toBeCloseTo(1.7, 1);
    for (const id of ["6x8", "9x12", "12x16", "18x24", "30x40"])
      expect(pct(close, id)).toBeCloseTo(2.9, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-1000-by-1490-artwork} */
  it("names the 2:3 sizes close to a 1000 by 1490 artwork", () => {
    const { close } = fits(art(1000, 1490));
    expect(ids(close)).toEqual(TWO_THREE);
    for (const id of TWO_THREE) expect(pct(close, id)).toBeCloseTo(0.7, 1);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-nothing-fits-gets-the-sizes-that-cut-least} */
describe("sizes that cut least", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-169-artwork} */
  it("names 11x17 for a 16:9 artwork", () => {
    const { fit, close, closest } = fits(art(1080, 1920));
    expect(fit).toEqual([]);
    expect(close).toEqual([]);
    expect(ids(closest)).toEqual(["11x17"]);
    expect(pct(closest, "11x17")).toBeCloseTo(13.1, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-12-artwork} */
  it("names 11x17 for a 1:2 artwork", () => {
    const { closest } = fits(art(1000, 2000));
    expect(ids(closest)).toEqual(["11x17"]);
    expect(pct(closest, "11x17")).toBeCloseTo(22.7, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-least-cut-sizes-least-cut-first} */
  it("lists the least cut first, then ties smallest first", () => {
    const { closest } = fits(art(1000, 5000));
    expect(ids(closest)).toEqual(["11x17", ...TWO_THREE]);
    expect(pct(closest, "11x17")).toBeCloseTo(69.1, 1);
    for (const id of TWO_THREE) expect(pct(closest, id)).toBeCloseTo(70.0, 1);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-an-artwork-with-a-fit} */
  it("names none when a size fits", () => {
    expect(fits(art(2000, 3000)).closest).toEqual([]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-an-artworks-ratio-has-a-name} */
describe("ratio names", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-whole-number-ratios} */
  it("names whole-number ratios in lowest terms, width first", () => {
    const named = (
      [
        [2000, 3000],
        [6000, 4000],
        [1920, 1080],
        [3024, 4032],
        [2550, 3300],
        [3000, 3000],
        [8.5, 11],
        [4.5, 6],
      ] as [number, number][]
    ).map(([w, h]) => ratioName(art(w, h)));
    expect(named).toEqual(["2:3", "3:2", "16:9", "3:4", "17:22", "1:1", "17:22", "3:4"]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-ratios-written-with-decimals} */
  it("writes other ratios as 1 to two decimals", () => {
    const named = (
      [
        [2480, 3508],
        [3508, 2480],
        [1000, 1494],
        [1000, 1403],
        [8.267, 11.693],
      ] as [number, number][]
    ).map(([w, h]) => ratioName(art(w, h)));
    expect(named).toEqual(["1:1.41", "1.41:1", "1:1.49", "1:1.4", "1:1.41"]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-an-art-print-size-names-the-frames-that-match-it} */
describe("frames to match", () => {
  const frames = (p: ArtPrint) => {
    const found = artFrames(p);
    if (!found) throw new Error(`no frames for ${p.id}`);
    return found;
  };
  const borders = (p: ArtPrint) =>
    frames(p).matted.map((m) => `${m.frame.id} ${m.side}/${m.top}${m.preCut ? " pre-cut" : ""}`);

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-size-with-no-ready-made-frame-of-its-own} */
  it("names no own frame for 8x12 and four frames with a mat", () => {
    expect(frames(list("8x12")).own).toBeNull();
    expect(borders(list("8x12"))).toEqual([
      "11x14 1.75/1.25",
      "11x17 1.75/2.75 pre-cut",
      "12x16 2.25/2.25",
      "12x18 2.25/3.25",
    ]);
    const preCut = frames(list("8x12")).matted.find((m) => m.preCut);
    expect(preCut?.print).toEqual({ w: 8, h: 12 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-size-with-its-own-frame} */
  it("names 12x18's own frame, upright and turned", () => {
    const up = frames(list("12x18"));
    expect(up.own).toEqual({ id: "12x18", w: 12, h: 18 });
    expect(up.matted.map((m) => m.frame.id)).toEqual(["16x20", "18x24"]);
    expect(frames(turn(list("12x18"))).own).toEqual({ id: "18x12", w: 18, h: 12 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-series-sizes} */
  it("names the A4 and A2 frames, and none for A5", () => {
    const a4 = frames(list("A4")).own;
    expect(a4?.id).toBe("A4");
    expect({ w: a4?.w, h: a4?.h }).toEqual({ w: list("A4").w, h: list("A4").h });
    expect(frames(list("A2")).own?.id).toBe("A2");
    expect(frames(turn(list("A2"))).own).toEqual({
      id: "A2",
      w: list("A2").h,
      h: list("A2").w,
    });
    const a5 = frames(list("A5"));
    expect(a5.own).toBeNull();
    expect(a5.matted.map((m) => m.frame.id)).toEqual(["8x10", "8.5x11", "11x14"]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-large-sizes-with-no-standard-frame} */
  it("names the frame a 2 in mat needs for 24x30 and 30x40", () => {
    const a = frames(list("24x30"));
    const b = frames(list("30x40"));
    expect([a.own, b.own]).toEqual([null, null]);
    expect([a.matted, b.matted]).toEqual([[], []]);
    expect(a.customFrame).toEqual({ w: 27.5, h: 33.5 });
    expect(b.customFrame).toEqual({ w: 33.5, h: 43.5 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-frames-with-a-mat-follow-the-poster-frame-picker} */
  it("follows the poster frame picker for every size, upright and turned", () => {
    for (const p of ART_PRINTS)
      for (const size of [p, turn(p)]) {
        const poster = posterFrames(size);
        expect(frames(size).matted, `${size.w}x${size.h}`).toEqual(poster?.matted);
        expect(frames(size).customFrame).toEqual(poster?.customFrame);
      }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-is-not-a-usable-size-gets-no-art-print-answer} */
describe("no answer", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-not-a-positive-size} */
  it("refuses an artwork whose side is not a positive finite number", () => {
    for (const a of [art(0, 3000), art(2000, NaN), art(-2, 3), art(2, Infinity)]) {
      expect(artFits(a)).toBeUndefined();
      expect(ratioName(a)).toBeUndefined();
    }
    expect(artFrames({ id: "0x5", group: "2:3", w: 0, h: 5 })).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-too-long-and-thin} */
  it("refuses past ten to one and answers at ten to one", () => {
    expect(artFits(art(1, 11))).toBeUndefined();
    expect(ratioName(art(1, 11))).toBeUndefined();
    const ten = fits(art(1, 10));
    expect(ten.fit).toEqual([]);
    expect(ten.close).toEqual([]);
  });
});
