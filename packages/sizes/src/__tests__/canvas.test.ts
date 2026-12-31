import { describe, expect, it } from "vitest";

import { ART_GROUPS, ART_PRINTS } from "../art-prints";
import {
  CANVAS_CHECK,
  CANVAS_DEPTHS,
  CANVAS_GROUPS,
  CANVAS_SIZES,
  canvasOnWall,
  type CanvasSize,
  FRENCH_FORMATS,
  FRENCH_SERIES,
  type FrenchFormat,
  shownCanvas,
  wrapFile,
} from "../canvas";
import { CATALOG, findFrame } from "../frames";
import { PHOTO_PRINTS } from "../photo-prints";
import { POSTERS } from "../poster";
import { POSTER_BOARDS } from "../poster-board";
import { pixelSize, POSTER_CHART } from "../poster-sizes";
import { type Rect, REFERENCE_IDS, REFERENCES, WALL_HEIGHT } from "../scene";
import { oneDecimal } from "../screen";
import { type Size, writeSize } from "../units";
import { latestToday } from "./latest-today";

const OTHER_LISTS = [CATALOG, PHOTO_PRINTS, ART_PRINTS, POSTERS, POSTER_CHART, POSTER_BOARDS];
const FROM_CATALOG = [
  "5x7",
  "8x10",
  "11x14",
  "12x16",
  "16x20",
  "18x24",
  "20x24",
  "20x30",
  "24x36",
  "8x8",
  "10x10",
  "12x12",
  "16x16",
  "20x20",
];
const NEW = ["40x60", "24x24", "30x30", "36x36", "10x20", "12x24", "12x36"];

const canvas = (id: string): CanvasSize => {
  const found = CANVAS_SIZES.find((s) => s.id === id);
  if (!found) throw new Error(`${id} is not a canvas size`);
  return found;
};
const french = (id: string): FrenchFormat => {
  const found = FRENCH_FORMATS.find((f) => f.id === id);
  if (!found) throw new Error(`${id} is not a French format`);
  return found;
};
const turn = <T extends Size>(s: T): T => ({ ...s, w: s.h, h: s.w });
const top = (rect: Rect | undefined) => (rect ? rect.y + rect.h : NaN);
const EVERY = [...CANVAS_SIZES, ...FRENCH_FORMATS];
const NOT_POSITIVE: Size[] = [
  { w: 0, h: 20 },
  { w: -16, h: 20 },
  { w: 16, h: NaN },
  { w: 16, h: Infinity },
];

/** {@link openspec/specs/size-engine/spec.md#requirement-the-canvas-list-holds-standard-canvas-sizes-for-prints-and-painting} */
describe("the canvas list", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-canvas-sizes} */
  it("lists 26 sizes in five groups, upright", () => {
    expect(CANVAS_SIZES.map((s) => `${s.group} ${s.id}`)).toEqual([
      ...["5x7", "8x10", "9x12", "11x14", "12x16"].map((id) => `small ${id}`),
      ...["16x20", "16x24", "18x24", "20x24"].map((id) => `medium ${id}`),
      ...["20x30", "24x30", "24x36", "30x40", "36x48", "40x60"].map((id) => `large ${id}`),
      ...["8x8", "10x10", "12x12", "16x16", "20x20", "24x24", "30x30", "36x36"].map(
        (id) => `square ${id}`,
      ),
      ...["10x20", "12x24", "12x36"].map((id) => `panoramic ${id}`),
    ]);
    for (const s of CANVAS_SIZES) {
      expect(writeSize(s, "search")).toBe(s.id);
      expect(s.h, s.id).toBeGreaterThanOrEqual(s.w);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-canvas-groups} */
  it("labels each group and gives it a use", () => {
    expect(CANVAS_GROUPS).toEqual([
      { id: "small", label: "Small", use: "Studies, gifts and groups of canvases" },
      { id: "medium", label: "Medium", use: "Portraits and one canvas on a small wall" },
      { id: "large", label: "Large", use: "One canvas above a sofa or a bed" },
      { id: "square", label: "Square", use: "Square photos, abstracts and sets" },
      { id: "panoramic", label: "Panoramic", use: "Skylines, beaches and long narrow walls" },
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-canvas-uses-are-their-own} */
  it("shares no use with the other lists", () => {
    const others = new Set(
      [
        ...CATALOG,
        ...PHOTO_PRINTS,
        ...ART_GROUPS,
        ...POSTERS,
        ...POSTER_CHART,
        ...POSTER_BOARDS,
      ].map((s) => s.use),
    );
    for (const g of CANVAS_GROUPS) expect(others.has(g.use), g.use).toBe(false);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-canvas-sizes-held-elsewhere-have-one-value} */
  it("takes the width and height of the records that hold a size", () => {
    const same = (id: string, size: Size | undefined) => {
      expect(size, id).toBeDefined();
      expect({ w: canvas(id).w, h: canvas(id).h }, id).toEqual({ w: size?.w, h: size?.h });
    };
    const inList = (list: readonly (Size & { id: string })[], id: string) =>
      list.find((s) => s.id === id);
    for (const id of FROM_CATALOG) same(id, findFrame(id));
    same("16x24", inList(PHOTO_PRINTS, "16x24"));
    same("9x12", inList(ART_PRINTS, "9x12"));
    for (const id of ["24x30", "30x40", "36x48"]) same(id, inList(POSTER_CHART, id));
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-canvas-sizes-no-other-list-holds} */
  it("writes the seven new sizes and keeps them out of the other lists", () => {
    expect(NEW.map((id) => [writeSize(canvas(id), "in"), writeSize(canvas(id), "cm")])).toEqual([
      ["40 × 60 in", "101.6 × 152.4 cm"],
      ["24 × 24 in", "61 × 61 cm"],
      ["30 × 30 in", "76.2 × 76.2 cm"],
      ["36 × 36 in", "91.4 × 91.4 cm"],
      ["10 × 20 in", "25.4 × 50.8 cm"],
      ["12 × 24 in", "30.5 × 61 cm"],
      ["12 × 36 in", "30.5 × 91.4 cm"],
    ]);
    for (const id of NEW) {
      const { w, h } = canvas(id);
      const held = OTHER_LISTS.flat().some(
        (s) => Math.min(s.w, s.h) === w && Math.max(s.w, s.h) === h,
      );
      expect(held, id).toBe(false);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-other-lists-do-not-change-with-the-canvas-list} */
  it("leaves the other lists as they were", () => {
    expect(OTHER_LISTS.map((l) => l.length)).toEqual([19, 15, 32, 10, 16, 8]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-each-canvas-size-says-what-it-is-sold-for} */
describe("what a canvas is sold for", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-what-each-canvas-size-is-sold-for} */
  it("is prints only for 16x24 and both for the rest", () => {
    expect(CANVAS_SIZES.filter((s) => s.sold === "prints").map((s) => s.id)).toEqual(["16x24"]);
    expect(CANVAS_SIZES.filter((s) => s.sold === "both")).toHaveLength(25);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-six-canvas-sizes-are-marked-common} */
describe("the common canvas sizes", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-common-canvas-sizes} */
  it("are six, each sold for prints and for painting", () => {
    const common = CANVAS_SIZES.filter((s) => s.common);
    expect(common.map((s) => s.id)).toEqual(["8x10", "11x14", "16x20", "18x24", "24x36", "30x40"]);
    for (const s of common) expect(s.sold, s.id).toBe("both");
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-canvas-list-says-when-and-against-what-it-was-checked} */
describe("the canvas check record", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-canvas-check-record} */
  it("holds a past date, two print sellers and two blank canvas sellers", () => {
    expect(CANVAS_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(CANVAS_CHECK.date).toISOString().slice(0, 10)).toBe(CANVAS_CHECK.date);
    expect(CANVAS_CHECK.date <= latestToday()).toBe(true);
    for (const sells of ["prints", "blank"] as const) {
      const sellers = CANVAS_CHECK.sources.filter((s) => s.sells === sells);
      expect(new Set(sellers.map((s) => s.name)).size, sells).toBeGreaterThanOrEqual(2);
    }
    for (const s of CANVAS_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-the-french-canvas-formats-run-from-0-to-120-in-three-series} */
describe("the French formats", () => {
  const NUMBERS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120];

  /** {@link openspec/specs/size-engine/spec.md#scenario-sixty-formats} */
  it("are sixty, twenty in each series, in number order", () => {
    expect(FRENCH_FORMATS).toHaveLength(60);
    for (const series of ["F", "P", "M"] as const) {
      const formats = FRENCH_FORMATS.filter((f) => f.series === series);
      expect(formats.map((f) => f.number)).toEqual(NUMBERS);
      expect(formats.map((f) => f.id)).toEqual(NUMBERS.map((n) => `${n}${series}`));
    }
    expect(new Set(FRENCH_FORMATS.map((f) => f.id)).size).toBe(60);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-formats-in-centimetres} */
  it("are written in centimetres", () => {
    const ids = ["0F", "10F", "10P", "10M", "30F", "120F", "120P", "120M"];
    expect(ids.map((id) => writeSize(french(id), "cm"))).toEqual([
      "14 × 18 cm",
      "46 × 55 cm",
      "38 × 55 cm",
      "33 × 55 cm",
      "73 × 92 cm",
      "130 × 195 cm",
      "114 × 195 cm",
      "97 × 195 cm",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-every-formats-size} */
  it("have the published size, all sixty", () => {
    // Number, long side, then the short side in Figure, Landscape and Marine.
    const table = [
      [0, 18, 14, 12, 10],
      [1, 22, 16, 14, 12],
      [2, 24, 19, 16, 14],
      [3, 27, 22, 19, 16],
      [4, 33, 24, 22, 19],
      [5, 35, 27, 24, 22],
      [6, 41, 33, 27, 24],
      [8, 46, 38, 33, 27],
      [10, 55, 46, 38, 33],
      [12, 61, 50, 46, 38],
      [15, 65, 54, 50, 46],
      [20, 73, 60, 54, 50],
      [25, 81, 65, 60, 54],
      [30, 92, 73, 65, 60],
      [40, 100, 81, 73, 65],
      [50, 116, 89, 81, 73],
      [60, 130, 97, 89, 81],
      [80, 146, 114, 97, 89],
      [100, 162, 130, 114, 97],
      [120, 195, 130, 114, 97],
    ];
    const cm = (inches: number) => Math.round(inches * 2.54);
    expect(
      NUMBERS.map((n) => {
        const [f, p, m] = [french(`${n}F`), french(`${n}P`), french(`${n}M`)];
        return [n, cm(f.h), cm(f.w), cm(p.w), cm(m.w)];
      }),
    ).toEqual(table);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-every-format-is-whole-centimetres} */
  it("are whole centimetres, every one", () => {
    for (const f of FRENCH_FORMATS) {
      expect(writeSize(f, "cm"), f.id).toMatch(/^\d+ × \d+ cm$/);
      for (const cm of [f.w * 2.54, f.h * 2.54]) expect(cm, f.id).toBeCloseTo(Math.round(cm), 9);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-formats-in-inches} */
  it("are written in inches to one decimal", () => {
    const inches = ({ w, h }: Size) => `${oneDecimal(w)} × ${oneDecimal(h)} in`;
    expect(["10F", "30F", "120F"].map((id) => inches(french(id)))).toEqual([
      "18.1 × 21.7 in",
      "28.7 × 36.2 in",
      "51.2 × 76.8 in",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-figure-is-the-widest} */
  it("share the long side at each number, Figure widest and Marine narrowest", () => {
    for (const n of NUMBERS) {
      const [f, p, m] = [french(`${n}F`), french(`${n}P`), french(`${n}M`)];
      expect([p.h, m.h], String(n)).toEqual([f.h, f.h]);
      expect(f.h, String(n)).toBeGreaterThan(f.w);
      expect(f.w, String(n)).toBeGreaterThan(p.w);
      expect(p.w, String(n)).toBeGreaterThan(m.w);
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-each-french-series-has-a-use-and-a-usual-orientation} */
describe("the French series", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-three-series} */
  it("have a label, a French name, a use and an orientation", () => {
    expect(FRENCH_SERIES).toEqual([
      {
        id: "F",
        label: "Figure",
        french: "Figure",
        use: "Portraits; the widest shape at each number",
        orientation: "portrait",
      },
      {
        id: "P",
        label: "Landscape",
        french: "Paysage",
        use: "Landscapes; narrower than Figure",
        orientation: "landscape",
      },
      {
        id: "M",
        label: "Marine",
        french: "Marine",
        use: "Seascapes; the narrowest of the three",
        orientation: "landscape",
      },
    ]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-canvases-come-in-two-depths} */
describe("the canvas depths", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-canvas-depths} */
  it("are three quarters of an inch and an inch and a half", () => {
    expect(CANVAS_DEPTHS).toEqual([
      { depth: 0.75, wrap: 1, use: "Slim edge, made to go in a frame" },
      { depth: 1.5, wrap: 2, use: "Deep edge that can hang without a frame" },
    ]);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-wrapped-canvas-print-needs-a-file-larger-than-its-front} */
describe("the print file", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-16x20-canvas-at-both-depths} */
  it("adds the wrap on every side of a 16x20", () => {
    expect(wrapFile(canvas("16x20"), 0.75)).toEqual({ side: 1, file: { w: 18, h: 22 } });
    expect(wrapFile(canvas("16x20"), 1.5)).toEqual({ side: 2, file: { w: 20, h: 24 } });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-file-in-pixels} */
  it("is 6000 by 7200 pixels at 300 DPI", () => {
    const wrapped = wrapFile(canvas("16x20"), 1.5);
    expect(wrapped && pixelSize(wrapped.file, 300)).toEqual({ w: 6000, h: 7200 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-canvas-on-its-side} */
  it("follows a canvas on its side", () => {
    expect(wrapFile({ w: 36, h: 24 }, 1.5)?.file).toEqual({ w: 40, h: 28 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-every-canvas-size-has-a-file} */
  it("exists for every canvas size at both depths", () => {
    for (const s of CANVAS_SIZES)
      for (const { depth, wrap } of CANVAS_DEPTHS)
        expect(wrapFile(s, depth)?.file, `${s.id} ${depth}`).toEqual({
          w: s.w + 2 * wrap,
          h: s.h + 2 * wrap,
        });
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-on-the-wall-scene-says-whether-it-clears-the-ceiling} */
describe("a canvas on the wall", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-24x36-canvas-above-the-sofa} */
  it("hangs a 24x36 above the sofa, centred, under the ceiling", () => {
    expect(canvasOnWall(canvas("24x36"), "sofa")).toEqual({
      rect: { x: -12, y: 42, w: 24, h: 36 },
      clears: true,
    });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-canvas-too-tall-above-the-sofa} */
  it("says a 40x60 is too tall upright and fits on its side", () => {
    const upright = canvasOnWall(canvas("40x60"), "sofa");
    const side = canvasOnWall(turn(canvas("40x60")), "sofa");
    expect([top(upright?.rect), upright?.clears]).toEqual([102, false]);
    expect([top(side?.rect), side?.clears]).toEqual([82, true]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-canvas-that-touches-the-ceiling} */
  it("clears the ceiling when its top edge just touches it", () => {
    const touching = canvasOnWall({ w: 24, h: 54 }, "sofa");
    expect([top(touching?.rect), touching?.clears]).toEqual([96, true]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-which-sizes-are-too-tall} */
  it("finds only ten canvases too tall, all upright above the sofa", () => {
    const tooTall = EVERY.flatMap((s) =>
      REFERENCE_IDS.flatMap((ref) => [
        ...(canvasOnWall(s, ref)?.clears === false ? [`${s.id} upright ${ref}`] : []),
        ...(canvasOnWall(turn(s), ref)?.clears === false ? [`${s.id} side ${ref}`] : []),
      ]),
    );
    const ids = ["40x60", "80F", "80P", "80M", "100F", "100P", "100M", "120F", "120P", "120M"];
    expect(tooTall.sort()).toEqual(ids.map((id) => `${id} upright sofa`).sort());
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-beside-a-person-or-a-door} */
  it("centres every canvas at 57 inches, clear of the floor, the person and the door", () => {
    for (const ref of ["person", "door"] as const) {
      const { box } = REFERENCES[ref];
      for (const s of EVERY.flatMap((e) => [e, turn(e)])) {
        const rect = canvasOnWall(s, ref)?.rect;
        const name = `${s.id} ${s.w} wide, ${ref}`;
        if (!rect) throw new Error(name);
        expect(rect.y + rect.h / 2, name).toBeCloseTo(57, 9);
        expect(rect.y, name).toBeGreaterThan(0);
        expect(rect.x, name).toBeGreaterThanOrEqual(box.x + box.w);
      }
    }
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-too-tall-upright-is-shown-on-its-side} */
describe("which way round a canvas is shown", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-turned-above-the-sofa} */
  it("turns a 40x60 above the sofa", () => {
    const shown = shownCanvas(canvas("40x60"), "portrait", "sofa");
    expect(shown).toMatchObject({ orientation: "landscape", tooTall: true });
    expect(shown?.rect).toMatchObject({ w: 60, h: 40 });
    expect(top(shown?.rect)).toBe(82);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-upright-again-beside-the-person-or-the-door} */
  it("stands big canvases up beside the person and the door", () => {
    for (const shown of [
      shownCanvas(canvas("40x60"), "portrait", "person"),
      shownCanvas(french("120F"), "portrait", "door"),
    ]) {
      expect(shown).toMatchObject({ orientation: "portrait", tooTall: false });
      expect(shown?.rect.h).toBeGreaterThan(shown?.rect.w ?? NaN);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-already-on-its-side} */
  it("keeps 80P on its side and still says upright is too tall", () => {
    expect(shownCanvas(french("80P"), "landscape", "sofa")).toMatchObject({
      orientation: "landscape",
      tooTall: true,
    });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-canvas-that-fits-either-way} */
  it("shows a 24x36 as wanted, however it is passed in", () => {
    for (const size of [canvas("24x36"), turn(canvas("24x36"))]) {
      const upright = shownCanvas(size, "portrait", "sofa");
      const side = shownCanvas(size, "landscape", "sofa");
      expect(upright).toMatchObject({ orientation: "portrait", tooTall: false });
      expect(upright?.rect).toMatchObject({ w: 24, h: 36 });
      expect(side).toMatchObject({ orientation: "landscape", tooTall: false });
      expect(side?.rect).toMatchObject({ w: 36, h: 24 });
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-what-is-shown-always-clears-the-ceiling} */
  it("always shows a canvas under the ceiling", () => {
    for (const s of EVERY)
      for (const wanted of ["portrait", "landscape"] as const)
        for (const ref of REFERENCE_IDS)
          expect(
            top(shownCanvas(s, wanted, ref)?.rect),
            `${s.id} ${wanted} ${ref}`,
          ).toBeLessThanOrEqual(WALL_HEIGHT);
  });
});

/** {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-that-is-not-a-positive-size-or-a-depth-that-is-not-offered-gets-no-answer} */
describe("no canvas answer", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-not-a-positive-canvas} */
  it("for a side that is not a positive number", () => {
    for (const s of NOT_POSITIVE) {
      const name = `${s.w} by ${s.h}`;
      expect(wrapFile(s, 1.5), name).toBeUndefined();
      expect(canvasOnWall(s, "sofa"), name).toBeUndefined();
      expect(shownCanvas(s, "portrait", "sofa"), name).toBeUndefined();
      expect(shownCanvas(s, "landscape", "door"), name).toBeUndefined();
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-not-an-offered-depth} */
  it("for a depth the engine does not offer", () => {
    for (const depth of [0, -1.5, 1, 2.5, NaN, Infinity])
      expect(wrapFile(canvas("16x20"), depth), String(depth)).toBeUndefined();
  });
});
