import { POSTER_CHART } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import {
  answer,
  caption,
  chipText,
  comparison,
  count,
  DPI_NOTE,
  drawingLabel,
  HINT,
  listRows,
  noteText,
  wallLine,
} from "../answer";
import { chartPoster, posters, turned } from "../state";

const pick = (ids: string[], landscape = false) => posters({ picks: ids, landscape });

describe("chips", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-chip-labels} */
  it("name each poster with whole cm, or mm for an A-series size", () => {
    expect(chipText(chartPoster("18x24"))).toEqual({ name: "18×24", sub: "46×61 cm" });
    expect(chipText(chartPoster("A2"))).toEqual({ name: "A2", sub: "420×594 mm" });
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-landscape} */
  it("turn in landscape; A2 keeps its name and swaps its mm", () => {
    expect(chipText(turned(chartPoster("18x24"), true))).toEqual({
      name: "24×18",
      sub: "61×46 cm",
    });
    expect(chipText(turned(chartPoster("A2"), true))).toEqual({ name: "A2", sub: "594×420 mm" });
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("come in the chart's order", () => {
    expect(POSTER_CHART.map((p) => chipText(p).name)).toEqual([
      "8.5×11",
      "11×17",
      "12×18",
      "16×20",
      "18×24",
      "20×30",
      "24×30",
      "24×36",
      "27×40",
      "30×40",
      "36×48",
      "A4",
      "A3",
      "A2",
      "A1",
      "A0",
    ]);
    expect(count(2)).toBe("2 of 3 picked");
    expect(HINT).toBe("Tap up to three sizes. Tap a picked size to take it off.");
  });
});

describe("comparison lines", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-rounded-differences-in-centimetres} */
  it("18x24 and 24x36: exact in inches, about in cm", () => {
    const ps = pick(["18x24", "24x36"]);
    expect(comparison(ps, "in")).toEqual([
      "24x36 is 2 times the area of 18x24: 6 in wider, 12 in taller.",
    ]);
    expect(comparison(ps, "cm")).toEqual([
      "24x36 is 2 times the area of 18x24: about 15.2 cm wider, 30.5 cm taller.",
    ]);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-third-pick} */
  it("three picks against the smallest", () => {
    expect(comparison(pick(["18x24", "24x36", "11x17"]), "in")).toEqual([
      "18x24 is 2.3 times the area of 11x17: 7 in wider, 7 in taller.",
      "24x36 is 4.6 times the area of 11x17: 13 in wider, 19 in taller.",
    ]);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-us-size-compared-with-an-a-series-size} */
  it("18x24 and A2, A2 the base", () => {
    const ps = pick(["18x24", "A2"]);
    expect(comparison(ps, "in")).toEqual([
      "18x24 is 1.1 times the area of A2: about 1½ in wider, ⅝ in taller.",
    ]);
    expect(comparison(ps, "cm")).toEqual([
      "18x24 is 1.1 times the area of A2: about 3.7 cm wider, 1.6 cm taller.",
    ]);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-near-twins} */
  it("near twins: almost the same area, narrower", () => {
    expect(comparison(pick(["8.5x11", "A4"]), "in")).toEqual([
      "A4 is almost the same area as 8.5x11: about ¼ in narrower, ¾ in taller.",
    ]);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#requirement-each-pick-after-the-smallest-says-how-much-bigger-it-is} */
  it("leads with about when a side rounds to the same width", () => {
    const base = chartPoster("18x24");
    const near = { ...base, id: "near", w: 18.03, h: 26 };
    expect(comparison([base, near], "in")).toEqual([
      "18.03x26 is 1.1 times the area of 18x24: about the same width, 2 in taller.",
    ]);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-taking-a-pick-off} */
  it("none for one pick", () => {
    expect(comparison(pick(["24x36"]), "in")).toEqual([]);
  });
});

describe("wall lines", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-above-the-sofa} */
  it("above the sofa, tops largest first", () => {
    const ps = pick(["18x24", "24x36"]);
    expect(wallLine(ps, "sofa", "in")).toBe(
      "Above the sofa, every bottom edge is 42 in from the floor. Tops: 24x36 at 78 in, 18x24 at 66 in.",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-centimetres} */
  it("above the sofa in cm", () => {
    expect(wallLine(pick(["18x24", "24x36"]), "sofa", "cm")).toBe(
      "Above the sofa, every bottom edge is 106.7 cm from the floor. Tops: 24x36 at 198.1 cm, 18x24 at 167.6 cm.",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-next-to-a-person} */
  it("next to a person or a door, every span", () => {
    const line =
      "Every centre is 57 in from the floor. 24x36 runs from 39 in to 75 in, 18x24 runs from 45 in to 69 in.";
    expect(wallLine(pick(["18x24", "24x36"]), "person", "in")).toBe(line);
    expect(wallLine(pick(["18x24", "24x36"]), "door", "in")).toBe(line);
    // The centre height in cm matches the caption's whole cm.
    expect(wallLine(pick(["18x24", "24x36"]), "person", "cm")).toBe(
      "Every centre is 145 cm from the floor. 24x36 runs from 99.1 cm to 190.5 cm, 18x24 runs from 114.3 cm to 175.3 cm.",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-one-pick} */
  it("one pick", () => {
    expect(wallLine(pick(["24x36"]), "sofa", "in")).toBe(
      "Above the sofa, every bottom edge is 42 in from the floor. The top is at 78 in.",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-largest-sizes} */
  it("36x48 and A0", () => {
    expect(wallLine(pick(["36x48", "A0"]), "sofa", "in")).toBe(
      "Above the sofa, every bottom edge is 42 in from the floor. Tops: 36x48 at 90 in, A0 at 88.8 in.",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-landscape} */
  it("landscape", () => {
    expect(wallLine(pick(["18x24", "24x36"], true), "sofa", "in")).toBe(
      "Above the sofa, every bottom edge is 42 in from the floor. Tops: 36x24 at 66 in, 24x18 at 60 in.",
    );
  });
});

describe("captions", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-above-the-sofa} */
  it("name the reference and the wall in both units", () => {
    expect(caption("sofa", "in")).toBe(
      "Bottom edges 8 in above a sofa 84 in wide. Wall 96 in (8 ft) high. Posters drawn without frames.",
    );
    expect(caption("sofa", "cm")).toBe(
      "Bottom edges 20 cm above a sofa 213 cm wide. Wall 244 cm high. Posters drawn without frames.",
    );
    expect(caption("person", "in")).toBe(
      "Centred 57 in from the floor, next to a person 5 ft 9 in tall. Wall 96 in (8 ft) high. Posters drawn without frames.",
    );
    expect(caption("door", "in")).toMatch(
      /^Centred 57 in from the floor, next to a door 6 ft 8 in tall\. /,
    );
    expect(caption("person", "cm")).toBe(
      "Centred 145 cm from the floor, next to a person 175 cm tall. Wall 244 cm high. Posters drawn without frames.",
    );
  });
});

describe("drawing labels", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-next-to-a-door} */
  it("name the picks smallest first and the reference", () => {
    expect(drawingLabel(pick(["24x36", "18x24"]), "sofa")).toBe(
      "18x24 and 24x36 posters at true scale above a three-seat sofa",
    );
    expect(drawingLabel(pick(["18x24", "24x36"]), "door")).toBe(
      "18x24 and 24x36 posters at true scale next to a door",
    );
    expect(drawingLabel(pick(["18x24", "24x36"]), "person")).toBe(
      "18x24 and 24x36 posters at true scale next to a person",
    );
    expect(drawingLabel(pick(["24x36"]), "sofa")).toBe(
      "24x36 poster at true scale above a three-seat sofa",
    );
    expect(drawingLabel(pick(["24x36", "11x17", "18x24"]), "sofa")).toBe(
      "11x17, 18x24 and 24x36 posters at true scale above a three-seat sofa",
    );
  });
});

describe("the list", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-us-size-and-an-a-series-size} */
  it("18x24 and A2, smallest first", () => {
    expect(listRows(pick(["18x24", "A2"]))).toEqual([
      {
        id: "A2",
        title: "A2 (420 × 594 mm)",
        size: { in: "16.5 × 23.4 in", cm: "42 × 59.4 cm" },
        pixels: "4961 × 7016 px",
        use: "Medium metric wall posters",
      },
      {
        id: "18x24",
        title: "18x24",
        size: { in: "18 × 24 in", cm: "45.7 × 61 cm" },
        pixels: "5400 × 7200 px",
        use: "Medium wall posters",
      },
    ]);
    expect(DPI_NOTE).toBe(
      "Large posters seen from a few feet away print well at 150 DPI, half these pixels.",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-landscape} */
  it("landscape names and A2 with its mm turned", () => {
    expect(listRows(pick(["18x24", "24x36", "A2"], true)).map((r) => r.title)).toEqual([
      "A2 (594 × 420 mm)",
      "24x18",
      "36x24",
    ]);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-centimetres} */
  it("keeps the pixels in either unit", () => {
    const a = answer(pick(["18x24", "24x36"]), "sofa");
    expect(a.list.map((r) => [r.size.cm, r.pixels])).toEqual([
      ["45.7 × 61 cm", "5400 × 7200 px"],
      ["61 × 91.4 cm", "7200 × 10800 px"],
    ]);
  });
});

describe("notes", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-fourth-tap} */
  it("say which pick came off", () => {
    expect(noteText({ kind: "replaced", out: "18x24", in: "36x48" }, false)).toBe(
      "Compare up to three sizes. 18x24 came off to make room for 36x48.",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-last-pick} */
  it("say why the last pick stays", () => {
    expect(noteText({ kind: "last", id: "24x36" }, false)).toBe(
      "One size always stays on the wall. Pick another size first, then take 24x36 off.",
    );
  });
});
