import { TEMPLATES } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import {
  drawingLabel,
  FOOT,
  framesLabel,
  groupOf,
  GAP_OPTIONS,
  LABELS,
  NOTE_OPEN,
  PLANNER,
  readout,
  STEP,
  WHERE,
} from "../answer";
import { DEFAULT_PICKS, type Picks } from "../picks";

const TWO_ROWS_OPEN: Picks = { layout: "two-rows", spot: "open", gap: 2 };

/** {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-visitor-picks-a-layout-a-spot-and-a-gap} */
describe("the frames label", () => {
  it("counts each template's frames, the single size first, Two rows by its rows", () => {
    expect(TEMPLATES.map((t) => framesLabel(t.id))).toEqual([
      "3 × 11x14",
      "4 × 11x14",
      "9 × 8x10",
      "18x24 + 4 × 8x10",
      "11x14, 16x20, 11x14 over 3 × 10x8",
    ]);
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-mini-planner-in-the-server-html} */
describe("the default readout", () => {
  const a = readout(DEFAULT_PICKS);

  it("reads the canvas's default in inches", () => {
    expect(a.heading.in).toBe("One big, two on each side, 3 in gaps");
    expect(a.fit.in).toBe("46 in wide, about 55% of the sofa");
    expect(a.small).toBe(false);
    expect(a.rows.map((r) => [r.k, r.v.in])).toEqual([
      ["Frames", "18x24 + 4 × 8x10"],
      ["Group", "46 × 27 in"],
      ["Above the sofa", "8 in"],
      ["Bottom edge", "42 in from the floor"],
      ["Top edge", "69 in from the floor"],
    ]);
    expect(a.note.in).toBe(
      "Two-thirds of this sofa is 56 in. For a wider group, use bigger frames in the planner.",
    );
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-default-in-cm} */
  it("reads the spec's cm strings", () => {
    expect(a.fit.cm).toBe("116.8 cm wide, about 55% of the sofa");
    expect(a.rows.map((r) => r.v.cm)).toEqual([
      "18x24 + 4 × 8x10",
      "116.8 × 68.6 cm",
      "20.3 cm",
      "106.7 cm from the floor",
      "175.3 cm from the floor",
    ]);
    expect(a.note.cm).toContain("142.2 cm");
    expect(a.heading.cm).toBe("One big, two on each side, 7.6 cm gaps");
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-two-rows-on-an-open-wall-with-a-2-in-gap} */
describe("Two rows on an open wall at 2 in", () => {
  it("drops the sofa row and centres on the 57 in line", () => {
    const a = readout(TWO_ROWS_OPEN);
    expect(a.heading.in).toBe("Two rows, 2 in gaps");
    expect(a.fit.in).toBe("Centre 57 in from the floor");
    expect(a.rows.map((r) => [r.k, r.v.in])).toEqual([
      ["Frames", "11x14, 16x20, 11x14 over 3 × 10x8"],
      ["Group", "48 × 34 in"],
      ["Bottom edge", "40 in from the floor"],
      ["Top edge", "74 in from the floor"],
    ]);
    expect(a.note).toEqual({ in: NOTE_OPEN, cm: NOTE_OPEN });
    expect(NOTE_OPEN).toBe("On an open wall the group is centred across the wall.");
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-gap-changes-the-width} */
describe("the default at 2 in", () => {
  it("is 44 in wide", () => {
    const a = readout({ ...DEFAULT_PICKS, gap: 2 });
    expect(a.fit.in).toBe("44 in wide, about 52% of the sofa");
    expect(a.rows.find((r) => r.k === "Group")?.v.in).toBe("44 × 26 in");
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#requirement-a-layout-under-half-the-sofa-says-so} */
describe("the fit line", () => {
  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-grid-of-four-over-the-sofa} */
  it("says Grid of four at 3 in is under half the sofa", () => {
    const a = readout({ layout: "grid-of-four", spot: "sofa", gap: 3 });
    expect(a.fit.in).toBe("29 in wide, about 35% of the sofa: under half, so it looks small here.");
    expect(a.small).toBe(true);
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-layout-at-half-or-more} */
  it("says nothing more for Row of three at 2 in", () => {
    const a = readout({ layout: "row-of-three", spot: "sofa", gap: 2 });
    expect(a.fit.in).toBe("43 in wide, about 51% of the sofa");
    expect(a.small).toBe(false);
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-group-is-drawn-at-true-scale-in-the-room} */
describe("every template, gap and spot", () => {
  // The designer prompt's engine table; Grid of nine at 2 in is 40% (34 / 84).
  const TABLE: [string, number, string, number, number, number, number, number][] = [
    // id, gap, size, sofa bottom, sofa top, share, open bottom, open top
    ["row-of-three", 2, "43 × 16 in", 42, 58, 51, 49, 65],
    ["row-of-three", 3, "45 × 16 in", 42, 58, 54, 49, 65],
    ["grid-of-four", 2, "28 × 34 in", 42, 76, 33, 40, 74],
    ["grid-of-four", 3, "29 × 35 in", 42, 77, 35, 39.5, 74.5],
    ["grid-of-nine", 2, "34 × 40 in", 42, 82, 40, 37, 77],
    ["grid-of-nine", 3, "36 × 42 in", 42, 84, 43, 36, 78],
    ["one-big-two-each-side", 2, "44 × 26 in", 42, 68, 52, 44, 70],
    ["one-big-two-each-side", 3, "46 × 27 in", 42, 69, 55, 43.5, 70.5],
    ["two-rows", 2, "48 × 34 in", 42, 76, 57, 40, 74],
    ["two-rows", 3, "50 × 35 in", 42, 77, 60, 39.5, 74.5],
  ];

  it("matches the engine table", () => {
    for (const [layout, g, size, sb, st, share, ob, ot] of TABLE) {
      const gap = g as 2 | 3;
      const sofa = readout({ layout, spot: "sofa", gap });
      const open = readout({ layout, spot: "open", gap });
      const row = (a: typeof sofa, k: string) => a.rows.find((r) => r.k === k)?.v.in;
      expect(row(sofa, "Group"), layout).toBe(size);
      expect(row(open, "Group"), layout).toBe(size);
      expect(row(sofa, "Bottom edge"), layout).toBe(`${sb} in from the floor`);
      expect(row(sofa, "Top edge"), layout).toBe(`${st} in from the floor`);
      expect(row(open, "Bottom edge"), layout).toBe(`${ob} in from the floor`);
      expect(row(open, "Top edge"), layout).toBe(`${ot} in from the floor`);
      expect(sofa.fit.in, layout).toContain(`about ${share}% of the sofa`);
      expect(sofa.small, layout).toBe(share < 50);
      expect(groupOf({ layout, spot: "sofa", gap }).frames.length).toBeGreaterThan(2);
    }
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#requirement-lengths-follow-the-unit} */
describe("the unit", () => {
  it("labels the drawing in the shown unit", () => {
    expect(drawingLabel(DEFAULT_PICKS, "in")).toBe(
      "One big, two on each side, 46 in wide and 27 in high, 8 in above an 84 in sofa",
    );
    expect(drawingLabel(DEFAULT_PICKS, "cm")).toBe(
      "One big, two on each side, 116.8 cm wide and 68.6 cm high, 20.3 cm above a 213.4 cm sofa",
    );
    expect(drawingLabel(TWO_ROWS_OPEN, "in")).toBe(
      "Two rows, 48 in wide and 34 in high, centred 57 in from the floor on an open wall",
    );
  });

  it("writes the options and the foot line in both units", () => {
    expect(WHERE).toEqual({ in: "Above an 84 in sofa", cm: "Above a 213.4 cm sofa" });
    expect(GAP_OPTIONS).toEqual([
      { gap: 2, in: "2 in", cm: "5.1 cm" },
      { gap: 3, in: "3 in", cm: "7.6 cm" },
    ]);
    expect(FOOT.in).toBe(
      "Frames drawn at their outside size, with a 1 in moulding, on a 144 × 96 in (12 × 8 ft) wall.",
    );
    expect(FOOT.cm).toBe(
      "Frames drawn at their outside size, with a 2.5 cm moulding, on a 365.8 × 243.8 cm (12 × 8 ft) wall.",
    );
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-whole-number-of-cm} */
  it("drops a trailing .0 in cm", () => {
    expect(STEP.threeQuarters.cm).toBe("160 cm");
    expect(STEP.eighteen.cm).toBe("50.8 × 66 cm");
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-steps-numbers} */
describe("the steps' numbers", () => {
  it("come from the engine", () => {
    const inches = Object.fromEntries(Object.entries(STEP).map(([k, v]) => [k, v.in]));
    expect(inches).toEqual({
      sofa: "84 in",
      twoThirds: "56 in",
      half: "42 in",
      threeQuarters: "63 in",
      fitRange: "42 to 63 in",
      moulding: "1 in",
      eight: "10 × 12 in",
      eighteen: "20 × 26 in",
      gaps: "2 to 3 in",
      gapMin: "2 in",
      gapMax: "3 in",
      groupMin: "44 in",
      groupMax: "46 in",
      centre: "57 in",
      above: "8 to 10 in",
      aboveSofa: "8 in",
      sofaBack: "34 in",
      bottom: "42 in",
    });
    expect(STEP.eight.cm).toBe("25.4 × 30.5 cm");
    expect(STEP.gaps.cm).toBe("5.1 to 7.6 cm");
    expect(STEP.above.cm).toBe("20.3 to 25.4 cm");
    expect(STEP.centre.cm).toBe("144.8 cm");
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-step-pictures-labels} */
describe("the step labels", () => {
  it("say what the hands do, without lengths, all different", () => {
    expect(Object.values(LABELS)).toEqual([
      "Measuring the sofa and the wall with a tape measure",
      "Holding an 8x10 and an 18x24 frame side by side to compare their outside sizes",
      "Checking the gaps between the frames with a ruler",
      "Taping paper templates to the wall above the sofa",
      "Measuring up from the floor to the bottom of the group",
      "Checking the big frame with a level while the paper templates stay up around it",
    ]);
    expect(new Set(Object.values(LABELS)).size).toBe(6);
    for (const l of Object.values(LABELS)) expect(l).not.toMatch(/\d+ (in|cm)\b/);
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-planner-link} */
describe("the planner link", () => {
  it("opens the planner's start", () => {
    expect(PLANNER).toEqual({
      href: "/gallery-wall-planner",
      text: "Open in the planner",
      hint: "Move frames, change sizes, try a photo of your own wall and get the nail marks.",
    });
  });
});
