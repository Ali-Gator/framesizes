import { describe, expect, it } from "vitest";

import { type Action, INITIAL, posters, reducer, type State } from "../state";

const run = (actions: Action[], start: State = INITIAL) => actions.reduce(reducer, start);
const tap = (id: string): Action => ({ type: "tap", id });

describe("the initial state", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("picks 18x24 and 24x36, portrait, above the sofa, with no note", () => {
    expect(INITIAL).toEqual({ picks: ["18x24", "24x36"], landscape: false, reference: "sofa" });
    expect(posters(INITIAL).map(({ id, w, h }) => ({ id, w, h }))).toEqual([
      { id: "18x24", w: 18, h: 24 },
      { id: "24x36", w: 24, h: 36 },
    ]);
  });
});

describe("a tap", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-third-pick} */
  it("adds a pick while fewer than three are picked", () => {
    expect(run([tap("11x17")])).toEqual({ ...INITIAL, picks: ["18x24", "24x36", "11x17"] });
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-taking-a-pick-off} */
  it("takes a picked size off", () => {
    expect(run([tap("18x24")])).toEqual({ ...INITIAL, picks: ["24x36"] });
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-fourth-tap} */
  it("takes off the oldest pick for a fourth size and says so", () => {
    expect(run([tap("11x17"), tap("36x48")])).toEqual({
      ...INITIAL,
      picks: ["24x36", "11x17", "36x48"],
      note: { kind: "replaced", out: "18x24", in: "36x48" },
    });
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-last-pick} */
  it("keeps the only pick and says why", () => {
    expect(run([tap("18x24"), tap("24x36")])).toEqual({
      ...INITIAL,
      picks: ["24x36"],
      note: { kind: "last", id: "24x36" },
    });
  });
});

describe("the note", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#requirement-one-to-three-sizes-are-picked} */
  it("is cleared by every other action", () => {
    const noted = run([tap("18x24"), tap("24x36")]);
    const others: Action[] = [
      tap("A2"),
      { type: "landscape", on: true },
      { type: "reference", id: "door" },
    ];
    for (const a of others) expect(reducer(noted, a).note).toBeUndefined();
  });
});

describe("landscape", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-landscape} */
  it("turns every pick and keeps its id and use; A2 stays A2", () => {
    const s = run([{ type: "landscape", on: true }, tap("A2")]);
    expect(s.landscape).toBe(true);
    const [p18, p24, a2] = posters(s);
    expect(p18).toMatchObject({ id: "18x24", w: 24, h: 18, use: "Medium wall posters" });
    expect(p24).toMatchObject({ id: "24x36", w: 36, h: 24, use: "The standard large poster" });
    expect(a2?.id).toBe("A2");
    expect(Math.round((a2?.w ?? 0) * 25.4)).toBe(594);
    expect(Math.round((a2?.h ?? 0) * 25.4)).toBe(420);
  });
});

describe("the reference", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-next-to-a-person} */
  it("sets the reference", () => {
    expect(run([{ type: "reference", id: "person" }]).reference).toBe("person");
  });
});
