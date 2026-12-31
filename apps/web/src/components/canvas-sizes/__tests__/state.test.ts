import { describe, expect, it } from "vitest";

import { type Action, INITIAL, reducer, type State, view } from "../state";

const run = (...actions: Action[]) => actions.reduce<State>(reducer, INITIAL);
const pick = (id: string): Action => ({ type: "size", id });
const tab = (to: State["tab"]): Action => ({ type: "tab", tab: to });
const turn = (to: State["wanted"]["standard"]): Action => ({ type: "turn", to });
const next = (id: State["reference"]): Action => ({ type: "reference", id });
/** What the wall shows, in a line. */
const shown = (s: State) => {
  const v = view(s);
  return [v.item.id, v.orientation, v.note, v.canTurn];
};

describe("the first state", () => {
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("is 24x36 portrait, 1½ in deep, above the sofa", () => {
    expect(INITIAL).toMatchObject({ tab: "standard", depth: 1.5, reference: "sofa" });
    expect(shown(INITIAL)).toEqual(["24x36", "portrait", null, true]);
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-artist-formats-opened-for-the-first-time} */
  it("has 10F portrait in the artist formats", () => {
    expect(shown(run(tab("artist")))).toEqual(["10F", "portrait", null, true]);
  });
});

describe("groups", () => {
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-visitor-looks-through-the-groups} */
  it("a group picks nothing", () => {
    expect(run({ type: "group", group: "square" })).toEqual({ ...INITIAL, group: "square" });
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#requirement-a-narrow-widget-shows-one-group-of-sizes-at-a-time} */
  it("a picked size brings its group", () => {
    expect(run({ type: "group", group: "square" }, pick("12x36")).group).toBe("panoramic");
  });
});

describe("artist formats", () => {
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-another-series} */
  it("a series keeps the number and hangs its usual way", () => {
    const p = run(tab("artist"), { type: "series", series: "P" });
    expect(shown(p)).toEqual(["10P", "landscape", null, true]);
    expect(shown(reducer(p, { type: "series", series: "F" }))[1]).toBe("portrait");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-same-series-again} */
  it("the series already chosen keeps the visitor's turn", () => {
    const s = run(tab("artist"), turn("landscape"), { type: "series", series: "F" });
    expect(shown(s)).toEqual(["10F", "landscape", null, true]);
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-another-number} */
  it("a number keeps the way the canvas hangs", () => {
    const s = run(tab("artist"), { type: "series", series: "P" }, turn("portrait"), {
      type: "number",
      number: 20,
    });
    expect(shown(s)).toEqual(["20P", "portrait", null, true]);
  });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-to-the-artist-formats-and-back} */
it("each tab keeps its pick and orientation, depth and reference are shared", () => {
  const there = run(
    pick("30x40"),
    { type: "depth", depth: 0.75 },
    turn("landscape"),
    next("door"),
    tab("artist"),
    { type: "number", number: 20 },
  );
  expect(shown(there)).toEqual(["20F", "portrait", null, true]);
  const back = reducer(there, tab("standard"));
  expect(back).toMatchObject({ depth: 0.75, reference: "door" });
  expect(shown(back)).toEqual(["30x40", "landscape", null, true]);
  expect(shown(reducer(back, tab("artist")))).toEqual(["20F", "portrait", null, true]);
});

describe("a canvas too tall above the sofa", () => {
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-40x60-above-the-sofa} */
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-it-stands-up-again} */
  it("lies on its side and stands up again beside the door", () => {
    const s = run(pick("40x60"));
    expect(shown(s)).toEqual(["40x60", "landscape", "forced", false]);
    expect(s.wanted.standard).toBe("portrait");
    expect(shown(reducer(s, next("door")))).toEqual(["40x60", "portrait", null, true]);
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-landscape-was-wanted-already} */
  it("only says why when landscape was wanted", () => {
    expect(shown(run(turn("landscape"), pick("40x60")))).toEqual([
      "40x60",
      "landscape",
      "quiet",
      false,
    ]);
  });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-square-between-two-others} */
it("a square cannot turn and keeps the wanted orientation for the next size", () => {
  const s = run(turn("landscape"), pick("20x20"));
  expect(view(s)).toMatchObject({ square: true, canTurn: false, note: "square" });
  expect(shown(reducer(s, pick("16x20")))).toEqual(["16x20", "landscape", null, true]);
});
