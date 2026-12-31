import { describe, expect, it } from "vitest";

import {
  caption,
  chipText,
  cornerLabel,
  depthUse,
  drawingLabel,
  facts,
  front,
  printFile,
  threeSeries,
  title,
  tooTallText,
  usualCm,
} from "../copy";
import { canvas, format, INITIAL, type State, view } from "../state";

const see = (over: Partial<State>, wanted: "portrait" | "landscape" = "portrait") =>
  view({ ...INITIAL, wanted: { standard: wanted, artist: wanted }, ...over });
const size = (id: string, over: Partial<State> = {}) => see({ size: id, ...over });
const french = (id: string, way: "portrait" | "landscape" = "portrait") =>
  see({ tab: "artist", format: id }, way);
const fact = (label: string, v: ReturnType<typeof view>, ref: State["reference"] = "sofa") =>
  facts(v, ref).find((f) => f.label === label)?.text;

describe("the result", () => {
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("reads 24x36 in both units", () => {
    const v = size("24x36");
    expect(title(v)).toBe("24x36 canvas");
    expect(front(v)).toEqual({ in: "24 × 36 in", cm: "61 × 91.4 cm" });
    expect(facts(v, "sofa").map((f) => [f.label, f.text.in])).toEqual([
      ["Sold for", "Canvas prints and blank canvas"],
      ["Suits", "One canvas above a sofa or a bed"],
      ["Hangs", "Bottom 42 in from the floor, top 78 in"],
    ]);
    expect(fact("Hangs", v)?.cm).toBe("Bottom 106.7 cm from the floor, top 198.1 cm");
    expect(drawingLabel(v, "sofa")).toBe("24x36 canvas at true scale above a three-seat sofa");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-what-stands-next-to-the-canvas} */
  it("hangs by its centre beside the person and the door", () => {
    for (const reference of ["person", "door"] as const) {
      const v = size("24x36", { reference });
      expect(fact("Hangs", v, reference)).toEqual({
        in: "Centre 57 in from the floor, top 75 in",
        cm: "Centre 144.8 cm from the floor, top 190.5 cm",
      });
      expect(drawingLabel(v, reference)).toBe(`24x36 canvas at true scale next to a ${reference}`);
    }
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-artist-formats-opened-for-the-first-time} */
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-another-series} */
  it("reads the French formats", () => {
    expect(front(french("10F"))).toEqual({ in: "18.1 × 21.7 in", cm: "46 × 55 cm" });
    const p = french("10P", "landscape");
    expect(front(p).cm).toBe("55 × 38 cm");
    expect(facts(p, "sofa").map((f) => [f.label, f.text.in])).toEqual([
      ["Series", "Landscape (Paysage), No. 10"],
      ["Suits", "Landscapes; narrower than Figure"],
      ["Hangs", "Bottom 42 in from the floor, top 57 in"],
    ]);
    expect(fact("Hangs", p)?.cm).toBe("Bottom 106.7 cm from the floor, top 144.7 cm");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-tapping-the-canvas} */
  it("keeps the name and turns the size", () => {
    const v = see({}, "landscape");
    expect([title(v), front(v).in]).toEqual(["24x36 canvas", "36 × 24 in"]);
    expect(fact("Hangs", v)).toEqual({
      in: "Bottom 42 in from the floor, top 66 in",
      cm: "Bottom 106.7 cm from the floor, top 167.6 cm",
    });
    expect(printFile(v.rect, 1.5)).toMatchObject({
      size: { in: "40 × 28 in" },
      pixels: "12000 × 8400",
    });
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-it-stands-up-again} */
  it("puts 40x60's top at 87 in beside the door", () => {
    expect(fact("Hangs", size("40x60", { reference: "door" }), "door")).toEqual({
      in: "Centre 57 in from the floor, top 87 in",
      cm: "Centre 144.8 cm from the floor, top 221 cm",
    });
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-sold-for-prints-only} */
  it("says 16x24 is sold for prints only", () => {
    expect(fact("Sold for", size("16x24"))?.in).toBe("Canvas prints only");
    expect(printFile(canvas("16x24"), 1.5).size.in).toBe("20 × 28 in");
  });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-caption-says-the-scale} */
it("captions each reference in both units", () => {
  expect((["sofa", "person", "door"] as const).map(caption)).toEqual([
    {
      in: "8 in above a sofa 84 in wide. Wall 96 in high.",
      cm: "20 cm above a sofa 213 cm wide. Wall 244 cm high.",
    },
    {
      in: "Next to a person 5 ft 9 in tall. Wall 96 in high.",
      cm: "Next to a person 175 cm tall. Wall 244 cm high.",
    },
    {
      in: "Next to a door 6 ft 8 in tall. Wall 96 in high.",
      cm: "Next to a door 203 cm tall. Wall 244 cm high.",
    },
  ]);
});

/**
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-40x60-above-the-sofa}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-landscape-was-wanted-already}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-a-french-format}
 */
it("says why Portrait is off, the size as it is sold", () => {
  expect(tooTallText(size("40x60"))).toEqual({
    in: "40 × 60 in is too tall above a sofa upright, so it is shown on its side.",
    cm: "101.6 × 152.4 cm is too tall above a sofa upright, so it is shown on its side.",
  });
  expect(tooTallText(see({ size: "40x60" }, "landscape")).in).toBe(
    "40 × 60 in is too tall above a sofa upright.",
  );
  const p = "80P is too tall above a sofa upright, so it is shown on its side.";
  expect(tooTallText(french("80P"))).toEqual({ in: p, cm: p });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-both-depths-of-24x36} */
it("gives the print file at both depths", () => {
  const c = canvas("24x36");
  expect(printFile(c, 1.5)).toEqual({
    size: { in: "28 × 40 in", cm: "71.1 × 101.6 cm" },
    pixels: "8400 × 12000",
    side: { in: "2 in", cm: "5.1 cm" },
  });
  expect(printFile(c, 0.75)).toEqual({
    size: { in: "26 × 38 in", cm: "66 × 96.5 cm" },
    pixels: "7800 × 11400",
    side: { in: "1 in", cm: "2.5 cm" },
  });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-depth-drawing} */
it("names the corner drawing and says what the depth is for", () => {
  expect(cornerLabel(0.75)).toBe(
    "Corner of a canvas with an edge ¾ in (1.9 cm) deep. The picture runs around the edge.",
  );
  expect(cornerLabel(1.5, "the 24x36 canvas")).toBe(
    "Corner of the 24x36 canvas with an edge 1½ in (3.8 cm) deep. The picture runs around the edge.",
  );
  expect([depthUse(0.75), depthUse(1.5)]).toEqual([
    "Slim edge, made to go in a frame.",
    "Deep edge that can hang without a frame.",
  ]);
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-groups-on-a-desktop} */
it("writes a size's button", () => {
  expect(chipText(canvas("24x36"))).toEqual({ name: "24×36", sub: "61×91 cm" });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-number-10-in-the-three-series} */
it("compares one number across the series", () => {
  expect(threeSeries(10).map((t) => `${t.id} ${t.cm} ${t.name}`)).toEqual([
    "10F 46 × 55 cm Figure",
    "10P 55 × 38 cm Landscape (Paysage)",
    "10M 55 × 33 cm Marine",
  ]);
  expect(usualCm(format("10M"))).toBe("55 × 33 cm");
});
