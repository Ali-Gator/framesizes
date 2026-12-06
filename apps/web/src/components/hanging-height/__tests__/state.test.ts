import { describe, expect, it } from "vitest";

import { type Action, INITIAL, question, read, reducer, type State } from "../state";

const run = (...actions: Action[]) => actions.reduce(reducer, INITIAL);
const type = (field: Parameters<typeof read>[1], text: string): Action => ({
  type: "type",
  field,
  text,
});

describe("the default state", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on an open wall, one hook, 8 ft, a 22 in frame and the drop empty", () => {
    expect(INITIAL).toEqual({
      spot: "wall",
      hanger: "one",
      ceiling: 96,
      fields: { height: "22", width: "", drop: "", inset: "", furniture: "34" },
      exact: {},
      tab: "hanger",
    });
    expect(question(INITIAL, "in")).toEqual({
      height: 22,
      width: null,
      hanger: { kind: "one", drop: null },
      spot: { kind: "wall" },
      ceiling: 96,
    });
  });
});

describe("typing and the chips", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-to-centimetres-and-back} */
  it("drops the kept inches of the field typed in, and only that field", () => {
    const cm = run(type("drop", "2"), { type: "unit", from: "in", to: "cm" });
    expect(cm.exact).toEqual({ height: 22, drop: 2, furniture: 34 });
    const edited = reducer(cm, type("height", "60"));
    expect(edited.exact).toEqual({ drop: 2, furniture: 34 });
    expect(read(edited, "height", "cm")).toEqual({ inches: 60 / 2.54 });
  });

  it("keeps the state when the text does not change", () => {
    expect(reducer(INITIAL, type("height", "22"))).toBe(INITIAL);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-over-a-48-in-headboard} */
  it("writes 34 or 48 in the shown unit", () => {
    expect(run({ type: "chip", chip: "headboard", unit: "in" }).fields.furniture).toBe("48");
    const sofa = run({ type: "chip", chip: "sofa", unit: "cm" });
    expect(sofa.fields.furniture).toBe("86.4");
    expect(read(sofa, "furniture", "cm")).toEqual({ inches: 34 });
    const bed = run({ type: "chip", chip: "headboard", unit: "cm" });
    expect(bed.fields.furniture).toBe("121.9");
    expect(read(bed, "furniture", "cm")).toEqual({ inches: 48 });
  });
});

describe("the unit switch", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-to-centimetres-and-back} */
  it("converts what is typed and restores it on the way back", () => {
    const start = run(type("drop", "2"), type("width", "abc"));
    const cm = reducer(start, { type: "unit", from: "in", to: "cm" });
    expect(cm.fields).toEqual({
      height: "55.9",
      width: "abc",
      drop: "5.1",
      inset: "",
      furniture: "86.4",
    });
    const back = reducer(cm, { type: "unit", from: "cm", to: "in" });
    expect(back.fields).toEqual(start.fields);
    expect(question(back, "in")).toEqual(question(start, "in"));
  });

  it("writes centimetres typed by the visitor in eighths of an inch", () => {
    const s = reducer(
      { ...INITIAL, fields: { ...INITIAL.fields, height: "57.2", furniture: "" } },
      { type: "unit", from: "cm", to: "in" },
    );
    expect(s.fields.height).toBe("22½");
    expect(s.fields.furniture).toBe("");
  });

  it("does nothing between the same units", () => {
    expect(reducer(INITIAL, { type: "unit", from: "in", to: "in" })).toBe(INITIAL);
  });
});

describe("places, hangers and ceilings", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-back-to-the-open-wall} */
  it("keeps every field", () => {
    const typed = run(type("drop", "2"), type("width", "18"));
    const moved = run(
      type("drop", "2"),
      type("width", "18"),
      { type: "spot", spot: "above" },
      { type: "hanger", hanger: "two" },
      { type: "ceiling", ceiling: 108 },
      { type: "spot", spot: "wall" },
      { type: "hanger", hanger: "one" },
    );
    expect(moved.fields).toEqual(typed.fields);
    expect(moved.ceiling).toBe(108);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-phone-another-group} */
  it("opens another group", () => {
    expect(run({ type: "tab", tab: "where" }).tab).toBe("where");
  });
});

describe("reading a field", () => {
  const withHeight = (text: string): State => ({
    ...INITIAL,
    fields: { ...INITIAL.fields, height: text },
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-fraction} */
  it.each([
    ["", "in", { empty: true }],
    ["  ", "in", { empty: true }],
    ["abc", "in", { bad: true }],
    ["-2", "in", { bad: true }],
    ["22", "in", { inches: 22 }],
    ["22.5", "in", { inches: 22.5 }],
    ["22 1/2", "in", { inches: 22.5 }],
    ["22½", "in", { inches: 22.5 }],
    ["55.88", "cm", { inches: 22 }],
  ] as const)("reads %j in %s", (text, unit, expected) => {
    const r = read(withHeight(text), "height", unit);
    if ("inches" in expected && "inches" in r) expect(r.inches).toBeCloseTo(expected.inches, 9);
    else expect(r).toEqual(expected);
  });

  it("gives the engine NaN for a bad height or furniture and null for the rest", () => {
    const s = run(
      type("height", "abc"),
      type("drop", "x"),
      type("furniture", ""),
      { type: "spot", spot: "above" },
      { type: "hanger", hanger: "two" },
    );
    const q = question(s, "in");
    expect(q.height).toBeNaN();
    expect(q.spot.kind === "above" && q.spot.furniture).toBeNaN();
    expect(q.hanger).toEqual({ kind: "two", drop: null, inset: null });
    expect(q.width).toBeNull();
  });
});
