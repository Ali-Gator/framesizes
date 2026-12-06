import { describe, expect, it } from "vitest";

import { type Hanger } from "../gallery";
import { CEILING_CLEAR, HEADBOARD } from "../gallery-ideas";
import {
  ABOVE_FURNITURE,
  CEILINGS,
  CENTRE_RANGE,
  hangFrame,
  type HangQuestion,
  HANGING_CHECK,
  hangPlace,
  type Hung,
  whyNoHang,
} from "../hanging";
import { ABOVE_SOFA, CENTRE_LINE, SOFA, WALL_HEIGHT } from "../scene";

const HOOK: Hanger = { kind: "one", drop: 2 };
const NO_DROP: Hanger = { kind: "one", drop: null };

const ask = (over: Partial<HangQuestion> = {}): HangQuestion => ({
  height: 22,
  width: 18,
  hanger: HOOK,
  spot: { kind: "wall" },
  ceiling: WALL_HEIGHT,
  ...over,
});

const hung = (q: HangQuestion): Hung => {
  const answer = hangFrame(q);
  if (!answer) throw new Error(`no answer: ${whyNoHang(q)}`);
  return answer;
};

const edges = (h: Hung) => [h.frame.y, h.centre, h.frame.y + h.frame.h];

describe("placement", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-22-inch-frame-on-an-open-wall} */
  it("hangs a 22 in frame on an open wall at 46, 57 and 68 in, centred across on 0", () => {
    const h = hung(ask());
    expect(edges(h)).toEqual([46, 57, 68]);
    expect(h.frame.x).toBe(-9);
    expect(h.frame.w).toBe(18);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-over-the-sofa} */
  it("hangs it 8 in over the sofa's 34 in back at 42, 53 and 64 in", () => {
    expect(edges(hung(ask({ spot: { kind: "above", furniture: SOFA.back } })))).toEqual([
      42, 53, 64,
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-over-a-headboard} */
  it("hangs it 8 in over the 48 in headboard at 56, 67 and 78 in", () => {
    expect(edges(hung(ask({ spot: { kind: "above", furniture: HEADBOARD } })))).toEqual([
      56, 67, 78,
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-gap-above-furniture} */
  it("holds the gap above furniture as 8 to 10 in", () => {
    expect(ABOVE_FURNITURE).toEqual({ min: 8, max: 10 });
    expect(ABOVE_FURNITURE.min).toBe(ABOVE_SOFA);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-centre-lines-range} */
  it("holds the centre line's range as 57 to 60 in", () => {
    expect(CENTRE_RANGE).toEqual({ min: 57, max: 60 });
    expect(CENTRE_RANGE.min).toBe(CENTRE_LINE);
  });
});

describe("nails", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-one-hook} */
  it("puts one hook's nail 2 in below the top, at the frame's centre", () => {
    expect(hung(ask()).nails).toEqual([{ ring: null, height: 66, across: 0 }]);
    expect(hung(ask({ spot: { kind: "above", furniture: SOFA.back } })).nails).toEqual([
      { ring: null, height: 62, across: 0 },
    ]);
    expect(hung(ask({ width: null })).noNail).toBeNull();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-two-d-rings-on-an-open-wall} */
  it("puts two D-rings' nails at 67 in, 6 in each side of the centre", () => {
    const h = hung(ask({ height: 26, width: 20, hanger: { kind: "two", drop: 3, inset: 4 } }));
    expect([h.frame.y, h.frame.y + h.frame.h]).toEqual([44, 70]);
    expect(h.nails).toEqual([
      { ring: "left", height: 67, across: -6 },
      { ring: "right", height: 67, across: 6 },
    ]);
    expect(h.noNail).toBeNull();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-drop-yet} */
  it("keeps the frame's place with no drop, and says so", () => {
    const h = hung(ask({ hanger: NO_DROP }));
    expect(edges(h)).toEqual([46, 57, 68]);
    expect(h.nails).toEqual([]);
    expect(h.noNail).toBe("no-drop");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-hangers-that-give-no-nail} */
  it("gives the drop, width and inset reasons in that order", () => {
    const rings = (drop: number | null, inset: number | null): Hanger => ({
      kind: "two",
      drop,
      inset,
    });
    const cases: [HangQuestion, string][] = [
      [ask({ hanger: { kind: "one", drop: 22 } }), "drop-out-of-range"],
      [ask({ height: 26, width: null, hanger: rings(3, 4) }), "no-width"],
      [ask({ height: 26, width: 0, hanger: rings(3, 4) }), "no-width"],
      [ask({ height: 26, width: 20, hanger: rings(3, 10) }), "inset-out-of-range"],
      [ask({ height: 26, width: null, hanger: rings(null, null) }), "no-drop"],
    ];
    for (const [q, reason] of cases) {
      const h = hung(q);
      expect(h.nails).toEqual([]);
      expect(h.noNail).toBe(reason);
    }
  });
});

describe("the ceiling", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-ceilings} */
  it("offers 96, 108 and 120 in, the first the wall scene's wall", () => {
    expect(CEILINGS).toEqual([96, 108, 120]);
    expect(CEILINGS[0]).toBe(WALL_HEIGHT);
  });

  const big = ask({ height: 38, width: 26, spot: { kind: "above", furniture: HEADBOARD } });

  /** {@link openspec/specs/size-engine/spec.md#scenario-close-to-an-8-foot-ceiling} */
  it("flags a 38 in frame over the headboard as tight under 8 ft", () => {
    const h = hung(big);
    expect(h.frame.y + h.frame.h).toBe(94);
    expect([h.clear, h.tight]).toEqual([2, true]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-same-frame-under-a-9-foot-ceiling} */
  it("leaves it 14 in under 9 ft, not tight", () => {
    const h = hung({ ...big, ceiling: 108 });
    expect(h.frame.y + h.frame.h).toBe(94);
    expect([h.clear, h.tight]).toEqual([14, false]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-exactly-6-inches-below-the-ceiling} */
  it("does not flag a top exactly the ceiling margin below", () => {
    const h = hung(ask({ height: 34, spot: { kind: "above", furniture: HEADBOARD } }));
    expect(h.frame.y + h.frame.h).toBe(90);
    expect(h.clear).toBe(CEILING_CLEAR);
    expect(h.tight).toBe(false);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-hung-frame-is-checked-against-the-ceiling} */
  it("keeps the 57 in line under every ceiling, and answers a top that touches it", () => {
    for (const ceiling of CEILINGS) expect(hung(ask({ ceiling })).centre).toBe(CENTRE_LINE);
    const touching = hung(ask({ height: 40, spot: { kind: "above", furniture: HEADBOARD } }));
    expect([touching.clear, touching.tight]).toEqual([0, true]);
    const hair = hung(ask({ height: 39.9, spot: { kind: "above", furniture: 48.1 } }));
    expect(Object.is(hair.clear, 0)).toBe(true);
    expect(Object.is(hung(ask({ width: null })).frame.x, 0)).toBe(true);
  });
});

describe("no answer", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-bad-heights} */
  it("refuses a bad frame height, furniture height or ceiling, in that order", () => {
    const cases: [HangQuestion, string][] = [
      [ask({ height: 0, spot: { kind: "above", furniture: 0 }, ceiling: Number.NaN }), "height"],
      [ask({ spot: { kind: "above", furniture: 0 }, ceiling: Number.NaN }), "furniture"],
      [ask({ ceiling: Number.NaN }), "ceiling"],
    ];
    for (const [q, reason] of cases) {
      expect(whyNoHang(q)).toBe(reason);
      expect(hangFrame(q)).toBeUndefined();
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-below-the-floor} */
  it("refuses a 116 in frame on an open wall under 10 ft", () => {
    const q = ask({ height: 116, ceiling: 120 });
    expect(whyNoHang(q)).toBe("floor");
    expect(hangFrame(q)).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-above-the-ceiling} */
  it("refuses a 42 in frame over the headboard under 8 ft", () => {
    const q = ask({ height: 42, spot: { kind: "above", furniture: HEADBOARD } });
    expect(whyNoHang(q)).toBe("ceiling");
    expect(hangFrame(q)).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-hanging-question-with-an-answer} */
  it("gives no reason, and an answer, for a 22 in frame on an open wall", () => {
    expect(whyNoHang(ask())).toBeUndefined();
    expect(hangFrame(ask())).toBeDefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-where-a-refused-frame-would-hang} */
  it("still places a frame refused by the floor or the ceiling", () => {
    const low = hangPlace(ask({ height: 116, ceiling: 120 }));
    const high = hangPlace(ask({ height: 42, spot: { kind: "above", furniture: HEADBOARD } }));
    expect(low && [low.y, low.y + low.h]).toEqual([-1, 115]);
    expect(high && [high.y, high.y + high.h]).toEqual([56, 98]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-place-without-a-height} */
  it("has no place without a frame height or a furniture height", () => {
    expect(hangPlace(ask({ height: 0 }))).toBeUndefined();
    expect(hangPlace(ask({ spot: { kind: "above", furniture: 0 } }))).toBeUndefined();
  });
});

describe("the check record", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-hanging-check-record} */
  it("is dated, not in the future, and names two or more sources, each with an address", () => {
    expect(HANGING_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const today = new Date();
    const local = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
      .map((n) => String(n).padStart(2, "0"))
      .join("-");
    expect(HANGING_CHECK.date <= local).toBe(true);
    expect(HANGING_CHECK.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of HANGING_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});
