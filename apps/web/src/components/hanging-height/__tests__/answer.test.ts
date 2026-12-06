import { toCm, type Unit } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import { copyNumbers, furnitureName, type HangView, len, view } from "../answer";
import { type Action, type Field, INITIAL, reducer, type State } from "../state";

const run = (...actions: Action[]) => actions.reduce(reducer, INITIAL);
const type = (field: Field, text: string): Action => ({ type: "type", field, text });
const above: Action = { type: "spot", spot: "above" };
const rings: Action = { type: "hanger", hanger: "two" };
const at = (ceiling: 96 | 108 | 120): Action => ({ type: "ceiling", ceiling });

/** The rows as `key: value` in one unit. */
const rows = (v: HangView, u: Unit = "in") => v.rows.map((r) => `${r.k}: ${r.v[u]}`);
const answer = (v: HangView, u: Unit = "in") => {
  const a = v.answer;
  if (a.kind === "ok") return [a.label, a.value[u], a.sub[u]];
  if (a.kind === "pending") return ["Nail height", "–", a.line];
  return ["No nail height", a.line[u]];
};
const show = (s: State, unit: Unit = "in") => view(s, unit);

describe("the default state", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-widget-in-the-server-html} */
  it("asks for the drop with the frame placed", () => {
    const v = show(INITIAL);
    expect(answer(v)).toEqual(["Nail height", "–", "Type the drop to get the nail height"]);
    expect(rows(v)).toEqual([
      "Top of the frame: 68 in",
      "Centre: 57 in",
      "Bottom: 46 in",
      "Room under the ceiling: 28 in",
    ]);
    expect(v.label.in).toBe("A 22 in frame on the wall, from 46 in to 68 in");
    expect(v.invalid).toEqual({});
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-default-drawing} */
  it("captions the drawing with the width sentence", () => {
    expect(show(INITIAL).caption).toEqual({
      in: "Drawn to scale, floor to ceiling. The dashed line is 57 in from the floor. The frame's width is a guess until you type it.",
      cm: "Drawn to scale, floor to ceiling. The dashed line is 144.8 cm from the floor. The frame's width is a guess until you type it.",
    });
    expect(show(run(type("width", "18"))).caption.in).toBe(
      "Drawn to scale, floor to ceiling. The dashed line is 57 in from the floor.",
    );
  });
});

describe("answers", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-open-wall-nail-answered} */
  it("open wall", () => {
    const v = show(run(type("drop", "2")));
    expect(answer(v)).toEqual(["Nail height", "66 in", "above the floor, at the frame's centre"]);
    expect(rows(v)).toEqual([
      "Top of the frame: 68 in",
      "Centre: 57 in",
      "Bottom: 46 in",
      "Room under the ceiling: 28 in",
    ]);
    expect(v.label.in).toBe("A 22 in frame on the wall, from 46 in to 68 in, nail at 66 in");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-answer-in-centimetres} */
  it("open wall in centimetres", () => {
    const v = show(run(type("drop", "2")));
    expect(answer(v, "cm").slice(0, 2)).toEqual(["Nail height", "167.6 cm"]);
    expect(rows(v, "cm")).toEqual([
      "Top of the frame: 172.7 cm",
      "Centre: 144.8 cm",
      "Bottom: 116.8 cm",
      "Room under the ceiling: 71.1 cm",
    ]);
    const typedCm = run(type("drop", "2"), { type: "unit", from: "in", to: "cm" });
    expect(answer(show(typedCm, "cm"), "cm")[1]).toBe("167.6 cm");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-over-a-34-in-sofa} */
  it("over a 34 in sofa", () => {
    const v = show(run(type("drop", "2"), above));
    expect(answer(v)[1]).toBe("62 in");
    expect(rows(v)).toEqual([
      "Top of the frame: 64 in",
      "Centre: 53 in",
      "Bottom: 42 in",
      "Gap above the sofa: 8 in",
      "Room under the ceiling: 32 in",
    ]);
    expect(v.name).toBe("sofa");
    expect(v.caption.in).toBe(
      "Drawn to scale, floor to ceiling. The frame's bottom sits 8 in above the sofa. The frame's width is a guess until you type it.",
    );
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-over-a-48-in-headboard} */
  it("over a 48 in headboard", () => {
    const v = show(run(type("drop", "2"), above, { type: "chip", chip: "headboard", unit: "in" }));
    expect(answer(v)[1]).toBe("76 in");
    expect(rows(v)).toEqual([
      "Top of the frame: 78 in",
      "Centre: 67 in",
      "Bottom: 56 in",
      "Gap above the headboard: 8 in",
      "Room under the ceiling: 18 in",
    ]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-whole-number-of-centimetres} */
  it("writes a whole number of centimetres bare", () => {
    const v = show(run(type("drop", "2"), above, { type: "chip", chip: "headboard", unit: "in" }));
    expect(answer(v, "cm")[1]).toBe("193 cm");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-other-furniture} */
  it("other furniture", () => {
    const v = show(run(type("drop", "2"), above, type("furniture", "30")));
    expect(answer(v)[1]).toBe("58 in");
    expect(rows(v)).toContain("Gap above the furniture: 8 in");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-20--26-in-frame-on-two-d-rings} */
  it("two D-rings", () => {
    const v = show(
      run(rings, type("height", "26"), type("width", "20"), type("drop", "3"), type("inset", "4")),
    );
    expect(answer(v)).toEqual([
      "Both nails at",
      "67 in",
      "above the floor, 12 in apart: 6 in left and right of the centre",
    ]);
    expect(rows(v).slice(0, 3)).toEqual([
      "Top of the frame: 70 in",
      "Centre: 57 in",
      "Bottom: 44 in",
    ]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-fraction} */
  it("a fraction", () => {
    const v = show(run(type("height", "22 1/2"), type("drop", "2")));
    expect(rows(v)[0]).toBe("Top of the frame: 68¼ in");
    expect(answer(v)[1]).toBe("66¼ in");
  });
});

describe("no nail yet", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-no-nail-lines} */
  it.each<[string, Action[], string, Field | null]>([
    ["drop empty", [], "Type the drop to get the nail height", null],
    ["drop not a number", [type("drop", "abc")], "The drop must be a number, 0 or more", "drop"],
    ["drop below 0", [type("drop", "-1")], "The drop must be a number, 0 or more", "drop"],
    [
      "drop at the height",
      [type("drop", "22")],
      "The drop must be less than the frame's height",
      "drop",
    ],
    [
      "no width",
      [rings, type("height", "26"), type("drop", "3"), type("inset", "4")],
      "Type the frame's width to place both nails",
      null,
    ],
    [
      "bad width",
      [rings, type("height", "26"), type("width", "x"), type("drop", "3"), type("inset", "4")],
      "Type the frame's width to place both nails",
      "width",
    ],
    [
      "no inset",
      [rings, type("height", "26"), type("width", "20"), type("drop", "3")],
      "Type the inset to place both nails",
      null,
    ],
    [
      "bad inset",
      [rings, type("height", "26"), type("width", "20"), type("drop", "3"), type("inset", "x")],
      "Type the inset to place both nails",
      "inset",
    ],
    [
      "inset of half the width",
      [rings, type("height", "26"), type("width", "20"), type("drop", "3"), type("inset", "10")],
      "The inset must be more than 0 and less than half the width",
      "inset",
    ],
    [
      "inset of 0",
      [rings, type("height", "26"), type("width", "20"), type("drop", "3"), type("inset", "0")],
      "The inset must be more than 0 and less than half the width",
      "inset",
    ],
  ])("%s", (_, actions, line, field) => {
    const v = show(run(...actions));
    expect(v.answer).toEqual({ kind: "pending", line });
    expect(v.invalid).toEqual(field ? { [field]: true } : {});
  });

  /** {@link openspec/specs/hanging-height/spec.md#requirement-a-frame-with-no-nail-yet-keeps-its-place-and-says-what-to-type} */
  it("marks a bad width with one hook and still answers", () => {
    const v = show(run(type("width", "abc"), type("drop", "2")));
    expect(v.invalid).toEqual({ width: true });
    expect(answer(v)[1]).toBe("66 in");
    expect(v.caption.in.endsWith("The frame's width is a guess until you type it.")).toBe(true);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-drop-as-tall-as-the-frame} */
  it("keeps the frame's rows", () => {
    const v = show(run(type("drop", "22")));
    expect(rows(v)[0]).toBe("Top of the frame: 68 in");
    expect(rows(v)[2]).toBe("Bottom: 46 in");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-two-d-rings-with-no-width} */
  it("ends the caption with the width sentence", () => {
    const v = show(run(rings, type("height", "26"), type("drop", "3"), type("inset", "4")));
    expect(v.caption.in.endsWith("The frame's width is a guess until you type it.")).toBe(true);
  });
});

describe("no answer", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-frame-height-that-is-not-a-number} */
  it("a frame height that is not a number", () => {
    const v = show(run(type("height", "abc")));
    expect(answer(v)).toEqual(["No nail height", "The frame's height must be a number above 0"]);
    expect(v.rows).toEqual([]);
    expect(v.invalid).toEqual({ height: true });
    expect(v.label.in).toBe("An empty wall, floor to ceiling");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-no-furniture-height} */
  it("no furniture height", () => {
    const v = show(run(above, type("furniture", "")));
    expect(answer(v)).toEqual([
      "No nail height",
      "The furniture's height must be a number above 0",
    ]);
    expect(v.invalid).toEqual({ furniture: true });
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-below-the-floor} */
  it("below the floor", () => {
    const v = show(run(at(120), type("height", "116")));
    expect(answer(v)).toEqual(["No nail height", "Its bottom would be 1 in below the floor"]);
    expect(answer(v, "cm")[1]).toBe("Its bottom would be 2.5 cm below the floor");
    expect(v.refused).toBe(true);
    expect(v.rows).toEqual([]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-above-the-ceiling} */
  it("above the ceiling", () => {
    const v = show(
      run(above, { type: "chip", chip: "headboard", unit: "in" }, type("height", "42")),
    );
    expect(answer(v)).toEqual([
      "No nail height",
      "Its top would be at 98 in, above the 96 in ceiling",
    ]);
    expect(v.refused).toBe(true);
  });
});

describe("the ceiling", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-tight-under-8-ft-room-under-9-ft} */
  it("is tight under 8 ft and roomy under 9 ft", () => {
    const base = [
      above,
      { type: "chip", chip: "headboard", unit: "in" } as Action,
      type("height", "38"),
      type("width", "26"),
      type("drop", "3"),
    ];
    const eight = show(run(...base));
    expect(answer(eight)[1]).toBe("91 in");
    expect(rows(eight)).toContain("Room under the ceiling: 2 in");
    expect(eight.tight?.in).toBe(
      "The top is 2 in from the 8 ft ceiling. Leave 6 in or more, or pick a smaller frame.",
    );
    const nine = show(run(...base, at(108)));
    expect(answer(nine)[1]).toBe("91 in");
    expect(rows(nine)).toContain("Room under the ceiling: 14 in");
    expect(nine.tight).toBeNull();
  });
});

describe("the tabs", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-phone} */
  it("show each group's value", () => {
    const tabs = (s: State, u: Unit = "in") => show(s).tabs.map((t) => `${t.k}: ${t.v[u]}`);
    expect(tabs(INITIAL)).toEqual([
      "Where: Open wall",
      "Frame: 22 in",
      "Hanger: No drop",
      "Ceiling: 8 ft",
    ]);
    expect(tabs(run(type("drop", "2")))).toContain("Hanger: 2 in drop");
    expect(tabs(run(type("drop", "2")), "cm")).toEqual([
      "Where: Open wall",
      "Frame: 55.9 cm",
      "Hanger: 5.1 cm drop",
      "Ceiling: 8 ft",
    ]);
    expect(tabs(run(above))[0]).toBe("Where: Sofa");
    expect(tabs(run(above, { type: "chip", chip: "headboard", unit: "in" }))[0]).toBe(
      "Where: Headboard",
    );
    expect(tabs(run(above, type("furniture", "30")))[0]).toBe("Where: 30 in");
    expect(tabs(run(above, type("furniture", "")))[0]).toBe("Where: –");
    expect(tabs(run(type("height", "x")))[1]).toBe("Frame: –");
    expect(tabs(run(rings, at(120)))).toEqual([
      "Where: Open wall",
      "Frame: 22 in",
      "D-rings: No drop",
      "Ceiling: 10 ft",
    ]);
  });
});

describe("lengths and names", () => {
  /** {@link openspec/specs/hanging-height/spec.md#requirement-every-length-follows-the-unit} */
  it("writes eighths with glyphs and centimetres without a trailing .0", () => {
    expect(len(68.25, "in")).toBe("68¼ in");
    expect(len(76, "cm")).toBe("193 cm");
    expect(len(34, "cm")).toBe("86.4 cm");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-other-furniture} */
  it("names the sofa and the headboard to the nearest eighth", () => {
    expect(furnitureName(34)).toBe("sofa");
    expect(furnitureName(86.4 / 2.54)).toBe("sofa");
    expect(furnitureName(48)).toBe("headboard");
    expect(furnitureName(30)).toBe("furniture");
    expect(furnitureName(null)).toBe("furniture");
  });
});

describe("the copy's numbers", () => {
  const N = copyNumbers();

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-answer-in-the-server-html} */
  it("the answer paragraph's centre line", () => {
    expect(N.centre).toBe(57);
    expect(len(N.centre, "cm")).toBe("144.8 cm");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-formula-in-the-server-html} */
  it("the formulas, their cm sums equal to the engine's nail", () => {
    expect(N.wallFormula).toEqual({
      in: "57 + 11 − 2 = 66 in",
      cm: "144.8 + 27.9 − 5.1 = 167.6 cm",
    });
    expect(N.furnitureFormula).toEqual({
      in: "34 + 8 + 22 − 2 = 62 in",
      cm: "86.4 + 20.3 + 55.9 − 5.1 = 157.5 cm",
    });
    expect(N.wallFormula.cm.endsWith(`= ${toCm(N.wallNail)} cm`)).toBe(true);
    expect(N.furnitureFormula.cm.endsWith(`= ${toCm(N.sofa.nail)} cm`)).toBe(true);
    expect(N.centreMax).toBe(60);
    expect(N.gap).toEqual({ min: 8, max: 10 });
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-common-cases-in-the-server-html} */
  it("the common cases", () => {
    expect(N.sofa).toEqual({ bottom: 42, top: 64, nail: 62 });
    expect(N.bed).toEqual({ bottom: 56, top: 78, nail: 76 });
    expect(N.big).toEqual({ w: 26, h: 38, top: 94, clear8: 2, clear9: 14 });
    expect(N.art).toEqual({ w: 20, h: 26, drop: 3, inset: 4, nail: 67, apart: 12 });
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-questions-and-the-source-line} */
  it("the mirror", () => {
    expect(N.mirror).toEqual({ h: 30, bottom: 42, top: 72 });
  });
});

/**
 * {@link openspec/specs/hanging-height/spec.md#scenario-below-the-floor}
 * {@link openspec/specs/hanging-height/spec.md#scenario-above-the-ceiling}
 */
describe("a tiny overshoot", () => {
  it("never prints a zero or equal overshoot", () => {
    expect(answer(show(run(at(120), type("height", "114.05"))))[1]).toBe(
      "Its bottom would be ⅛ in below the floor",
    );
    const bed = run(
      above,
      { type: "chip", chip: "headboard", unit: "in" },
      type("height", "40.05"),
    );
    expect(answer(show(bed))[1]).toBe("Its top would be at 96⅛ in, above the 96 in ceiling");
  });
});
