import { describe, expect, it } from "vitest";

import { findFrame } from "../frames";
import { GALLERY_GAP, layoutTemplate, type Stack, TEMPLATES } from "../gallery";
import {
  beside,
  CEILING_CLEAR,
  FIT,
  type Idea,
  IDEAS_CHECK,
  nosing,
  type NotOffered,
  over,
  ROOMS,
  roomIdeas,
  type RoomIdeas,
  STAIR,
  tvSize,
} from "../gallery-ideas";
import { SOFA, WALL_HEIGHT } from "../scene";
import { defaultLength, DEMO_ROOM } from "../wall";
import { latestToday } from "./latest-today";

const ideasFor = (room: string, size: string): RoomIdeas => {
  const found = roomIdeas(room, size);
  if (!found) throw new Error(`${room} ${size} has no ideas`);
  return found;
};
const idea = (room: string, size: string, template: string): Idea => {
  const found = ideasFor(room, size).ideas.find((i) => i.template === template);
  if (!found) throw new Error(`${template} is not offered for ${room} ${size}`);
  return found;
};
const missing = (room: string, size: string, template: string): NotOffered => {
  const found = ideasFor(room, size).notOffered.find((n) => n.template === template);
  if (!found) throw new Error(`${template} is offered for ${room} ${size}`);
  return found;
};
const offered = (room: string, size: string) => ideasFor(room, size).ideas.map((i) => i.template);
const frameIds = (i: Idea) => [...new Set(i.frames.map((f) => f.id))].join(" ");
const nth = <T>(xs: readonly T[], i: number): T => {
  const x = xs[i];
  if (x === undefined) throw new Error(`no item ${i}`);
  return x;
};
const boxAround = (fs: Idea["frames"]) => {
  const x = Math.min(...fs.map((f) => f.rect.x));
  const y = Math.min(...fs.map((f) => f.rect.y));
  const w = Math.max(...fs.map((f) => f.rect.x + f.rect.w)) - x;
  const h = Math.max(...fs.map((f) => f.rect.y + f.rect.h)) - y;
  return { x, y, w, h };
};
const round2 = (n: number) => Math.round(n * 100) / 100;
const pct = (n: number | null) => (n === null ? null : Math.round(n * 100));
const top = (i: Idea) => i.box.y + i.box.h;
const allTemplates = () => ROOMS.flatMap((r) => r.templates);
const template = (id: string) => {
  const found = allTemplates().find((t) => t.id === id);
  if (!found) throw new Error(`${id} is not a template`);
  return found;
};
const stepSize = (stack: Stack) => {
  const l = layoutTemplate(stack, GALLERY_GAP, DEMO_ROOM.wall, null);
  if (!l) throw new Error("a step did not lay out");
  return `${l.box.w} × ${l.box.h}`;
};
const ids = (stack: Stack | string): string[] =>
  typeof stack === "string" ? [stack] : stack.items.flatMap(ids);
const firstId = (stack: Stack) => ids(stack)[0];

describe("rooms and sizes", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-rooms-and-their-sizes} */
  it("lists four rooms, each with three sizes and a default", () => {
    expect(
      ROOMS.map((r) => [r.name, r.sizes.map((s) => `${s.name} ${s.value}`), r.defaultSize]),
    ).toEqual([
      ["Living room", ["Loveseat 60", "Three-seat sofa 84", "Large sofa 96"], "sofa"],
      ["Bedroom", ["Full bed 54", "Queen bed 60", "King bed 76"], "queen"],
      ["TV wall", ["55 in TV 55", "65 in TV 65", "75 in TV 75"], "tv65"],
      ["Staircase", ["12 steps 12", "14 steps 14", "16 steps 16"], "s14"],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-rooms-and-sizes-ids} */
  it("gives every room and size a short id", () => {
    expect(ROOMS.map((r) => [r.id, r.sizes.map((s) => s.id)])).toEqual([
      ["living", ["loveseat", "sofa", "large"]],
      ["bedroom", ["full", "queen", "king"]],
      ["tv", ["tv55", "tv65", "tv75"]],
      ["stairs", ["s12", "s14", "s16"]],
    ]);
    for (const r of ROOMS) expect(r.sizes.map((s) => s.id)).toContain(r.defaultSize);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-sizes-held-elsewhere-have-one-value} */
  it("takes the sofa and the queen bed from the scene and the wall tool", () => {
    const value = (room: string, size: string) =>
      ROOMS.find((r) => r.id === room)?.sizes.find((s) => s.id === size)?.value;
    expect(value("living", "sofa")).toBe(SOFA.width);
    expect(value("bedroom", "queen")).toBe(defaultLength("bed", "in"));
  });
});

describe("the check record", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-ideas-check-record} */
  it("is dated, names retail sources and the building code, each with an address", () => {
    expect(IDEAS_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(IDEAS_CHECK.date <= latestToday()).toBe(true);
    for (const s of IDEAS_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
    const code = IDEAS_CHECK.sources.filter((s) => s.name.includes("IRC R311.7.5"));
    expect(code).toHaveLength(1);
    expect(IDEAS_CHECK.sources.length - code.length).toBeGreaterThanOrEqual(2);
  });
});

describe("TV sizes and pieces", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-three-tvs} */
  it("gives each TV's screen from its diagonal at 16:9", () => {
    expect([55, 65, 75].map((d) => tvSize(d)).map((s) => [round2(s.w), round2(s.h)])).toEqual([
      [47.94, 26.96],
      [56.65, 31.87],
      [65.37, 36.77],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-default-pieces} */
  it("places the default sofa, bed and TV centred across at 0", () => {
    const span = (room: string, size: string) => {
      const p = ideasFor(room, size).piece;
      if (!p) throw new Error(`${room} has no piece`);
      return [p.x, p.x + p.w, p.y, p.y + p.h].map(round2);
    };
    expect(span("living", "sofa")).toEqual([-42, 42, 0, 34]);
    expect(span("bedroom", "queen")).toEqual([-30, 30, 0, 48]);
    expect(span("tv", "tv65")).toEqual([-28.33, 28.33, 26.07, 57.93]);
    expect(ideasFor("stairs", "s14").piece).toBeNull();
    expect(ideasFor("living", "sofa").stairs).toBeNull();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-14-step-flights-nosing-line} */
  it("gives the 14-step flight its run and a 7/11 nosing line", () => {
    const stairs = ideasFor("stairs", "s14").stairs;
    expect(stairs).toEqual({ steps: 14, rise: 98, run: 154 });
    expect([0, 77, 154].map(nosing)).toEqual([7, 56, 105]);
    expect(nosing(stairs?.run ?? 0)).toBe((stairs?.rise ?? 0) + STAIR.rise);
  });
});

describe("templates", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-templates-ids} */
  it("gives each room its templates by id and name, in order", () => {
    expect(ROOMS.map((r) => r.templates.map((t) => `${t.id} ${t.name}`))).toEqual([
      [
        "row3 Row of three",
        "grid6 Grid of six",
        "big One big, two on each side",
        "grid9 Grid of nine",
      ],
      [
        "row3 Row of three",
        "grid6 Grid of six",
        "big One big, two on each side",
        "grid9 Grid of nine",
      ],
      ["sides Two on each side", "above Row of three above"],
      ["climb4 Climbing row of four", "climb5 Climbing row of five", "pairs Climbing pairs"],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-steps-frames} */
  it("builds each step from catalog frames, smallest first", () => {
    const steps = (id: string) =>
      template(id).steps.map((s) => [...new Set(ids(s))].join(" with "));
    const ladder = ["5x7", "8x10", "11x14", "16x20", "18x24"];
    for (const id of ["row3", "above", "climb4", "climb5", "pairs"])
      expect(steps(id)).toEqual(ladder);
    for (const id of ["grid6", "sides"]) expect(steps(id)).toEqual(ladder.slice(0, 4));
    expect(steps("grid9")).toEqual(ladder.slice(0, 3));
    expect(steps("big")).toEqual(["5x7 with 12x16", "8x10 with 18x24", "11x14 with 24x36"]);
    expect(template("row3").steps.map((s) => ids(s).length)).toEqual([3, 3, 3, 3, 3]);
    expect(template("grid6").steps.map((s) => ids(s).length)).toEqual([6, 6, 6, 6]);
    expect(template("grid9").steps.map((s) => ids(s).length)).toEqual([9, 9, 9]);
    expect(template("big").steps.map((s) => ids(s).length)).toEqual([5, 5, 5]);
    expect(template("sides").steps.map((s) => ids(s).length)).toEqual([2, 2, 2, 2]);
    expect(template("climb4").steps.map((s) => s.items.length)).toEqual([4, 4, 4, 4, 4]);
    expect(template("climb5").steps.map((s) => s.items.length)).toEqual([5, 5, 5, 5, 5]);
    expect(template("pairs").steps.map((s) => s.items.length)).toEqual([4, 4, 4, 4, 4]);
    expect(template("pairs").steps.map(firstId)).toEqual(ladder);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-steps-outside-sizes} */
  it("measures each step with the 3 in gap and outside frame sizes", () => {
    const sizes = (id: string) => template(id).steps.map(stepSize);
    const widths = (id: string) => template(id).steps.map((s) => stepSize(s).split(" × ")[0]);
    expect(sizes("row3")).toEqual(["27 × 9", "36 × 12", "45 × 16", "60 × 22", "66 × 26"]);
    expect(sizes("above")).toEqual(sizes("row3"));
    expect(sizes("grid6")).toEqual(["27 × 21", "36 × 27", "45 × 35", "60 × 47"]);
    expect(sizes("big")).toEqual(["34 × 21", "46 × 27", "58 × 38"]);
    expect(sizes("grid9")).toEqual(["27 × 33", "36 × 42", "45 × 54"]);
    expect(sizes("sides")).toEqual(["7 × 21", "10 × 27", "13 × 35", "18 × 47"]);
    expect(widths("climb4")).toEqual(["37", "49", "61", "81", "89"]);
    expect(widths("climb5")).toEqual(["47", "62", "77", "102", "112"]);
    expect(sizes("pairs")).toEqual(["37 × 21", "49 × 27", "61 × 35", "81 × 47", "89 × 55"]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-every-frame-is-a-catalog-size} */
  it("uses catalog frames only and leaves the planner's templates alone", () => {
    for (const t of allTemplates()) {
      for (const s of t.steps)
        for (const id of ids(s)) expect(findFrame(id), `${t.id} ${id}`).toBeDefined();
    }
    expect(TEMPLATES.map((t) => [t.id, ids(t.stack).join(" ")])).toEqual([
      ["row-of-three", "11x14 11x14 11x14"],
      ["grid-of-four", "11x14 11x14 11x14 11x14"],
      ["grid-of-nine", Array.from({ length: 9 }, () => "8x10").join(" ")],
      ["one-big-two-each-side", "8x10 8x10 18x24 8x10 8x10"],
      ["two-rows", "11x14 16x20 11x14 10x8 10x8 10x8"],
    ]);
  });
});

describe("the fit rule over a sofa, a bed or a TV", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-default-living-room} */
  it("fits the 84 in sofa", () => {
    const row3 = idea("living", "sofa", "row3");
    expect(frameIds(row3)).toBe("16x20");
    expect([row3.box.x, row3.box.x + row3.box.w, row3.box.y, top(row3)]).toEqual([-30, 30, 42, 64]);
    expect(pct(row3.share)).toBe(71);
    const grid6 = idea("living", "sofa", "grid6");
    expect([frameIds(grid6), grid6.box.w, grid6.box.h, top(grid6)]).toEqual(["16x20", 60, 47, 89]);
    const big = idea("living", "sofa", "big");
    expect([frameIds(big), big.box.w, big.box.h]).toEqual(["11x14 24x36", 58, 38]);
    expect(offered("living", "sofa")).toEqual(["row3", "grid6", "big"]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-same-width-under-a-lower-or-higher-limit} */
  it("offers the grid of nine over the loveseat but not over the queen bed", () => {
    for (const [room, size] of [
      ["living", "loveseat"],
      ["bedroom", "queen"],
    ] as const) {
      const row3 = idea(room, size, "row3");
      expect([frameIds(row3), row3.box.w, pct(row3.share)]).toEqual(["8x10", 36, 60]);
      expect(frameIds(idea(room, size, "grid6"))).toBe("8x10");
    }
    const grid9 = idea("living", "loveseat", "grid9");
    expect([frameIds(grid9), grid9.box.w, grid9.box.h, top(grid9)]).toEqual(["8x10", 36, 42, 84]);
    const bed = missing("bedroom", "queen", "grid9").steps;
    expect(nth(bed, 0).reason).toBe("under-half");
    expect(nth(bed, 1).top).toBe(98);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-band-is-checked-before-the-nearest-step} */
  it("drops a step past the band before choosing the nearest", () => {
    const big = idea("living", "loveseat", "big");
    expect([big.step, frameIds(big), big.box.w]).toEqual([0, "5x7 12x16", 34]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-king-bed} */
  it("fits the king bed", () => {
    const row3 = idea("bedroom", "king", "row3");
    expect([frameIds(row3), row3.box.w, pct(row3.share)]).toEqual(["11x14", 45, 59]);
    const big = idea("bedroom", "king", "big");
    expect([frameIds(big), big.box.w, big.box.h]).toEqual(["8x10 18x24", 46, 27]);
    expect(offered("bedroom", "king")).toEqual(["row3", "big"]);
    expect(ideasFor("bedroom", "king").notOffered.map((n) => n.template)).toEqual([
      "grid6",
      "grid9",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-row-of-three-above-a-tv} */
  it("fits a row of three above the 65 and 55 in TVs", () => {
    const tv65 = idea("tv", "tv65", "above");
    expect([frameIds(tv65), tv65.box.w, tv65.box.h, round2(tv65.box.y)]).toEqual([
      "8x10",
      36,
      12,
      65.93,
    ]);
    const tv55 = idea("tv", "tv55", "above");
    expect([frameIds(tv55), tv55.box.w, tv55.box.h, pct(tv55.share)]).toEqual(["5x7", 27, 9, 56]);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-template-fits-over-a-sofa-a-bed-or-a-tv-at-two-thirds-of-its-width} */
  it("offers a step at exactly half the width", () => {
    const grid9 = idea("bedroom", "full", "grid9");
    expect([grid9.step, grid9.box.w, grid9.share]).toEqual([0, 27, 0.5]);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-template-fits-over-a-sofa-a-bed-or-a-tv-at-two-thirds-of-its-width} */
  it("takes the narrower of two equally close steps", () => {
    // Two-thirds of 78 is 52: step 1 (46) and step 2 (58) are both 6 in off.
    const on = (w: number) => over(template("big"), { x: -w / 2, y: 0, w, h: 34 });
    expect(on(78)).toMatchObject({ step: 1, box: { w: 46 } });
    // A hair wider and step 2 is closer, so it was a real rival.
    expect(on(78.1)).toMatchObject({ step: 2, box: { w: 58 } });
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-template-fits-over-a-sofa-a-bed-or-a-tv-at-two-thirds-of-its-width} */
  it("keeps every idea over a piece inside the band and under the ceiling margin", () => {
    for (const r of ROOMS.filter((x) => x.id !== "stairs")) {
      for (const s of r.sizes) {
        const { piece, ideas } = ideasFor(r.id, s.id);
        if (!piece) throw new Error("no piece");
        for (const i of ideas.filter((x) => x.share !== null)) {
          expect(i.share).toBeCloseTo(i.box.w / piece.w, 9);
          expect(i.box.w).toBeGreaterThanOrEqual(FIT.min * piece.w - 1e-9);
          expect(i.box.w).toBeLessThanOrEqual(FIT.max * piece.w + 1e-9);
          expect(top(i)).toBeLessThanOrEqual(WALL_HEIGHT - CEILING_CLEAR);
          expect(i.box.x + i.box.w / 2).toBeCloseTo(0, 9);
        }
      }
    }
  });
});

describe("beside a TV", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-65-in-tv} */
  it("stands two 11x14 columns beside the 65 in TV", () => {
    const sides = idea("tv", "tv65", "sides");
    expect(frameIds(sides)).toBe("11x14");
    expect(sides.frames).toHaveLength(4);
    const left = boxAround(sides.frames.slice(0, 2));
    const right = boxAround(sides.frames.slice(2));
    expect([left.w, left.h, right.w, right.h]).toEqual([13, 35, 13, 35]);
    expect(round2(left.x + left.w)).toBe(-31.33);
    expect(round2(right.x)).toBe(31.33);
    expect(left.y + left.h / 2).toBeCloseTo(42, 9);
    expect(right.y + right.h / 2).toBeCloseTo(42, 9);
    expect(round2(sides.box.w)).toBe(88.65);
    expect(sides.share).toBeNull();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-55-in-tv} */
  it("stands two 8x10 columns beside the 55 in TV", () => {
    const sides = idea("tv", "tv55", "sides");
    expect([frameIds(sides), sides.box.h]).toEqual(["8x10", 27]);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-frames-stand-on-both-sides-of-a-tv-matched-to-its-height} */
  it("takes the shorter of two columns equally close to the TV's height", () => {
    // Step 1 (27) and step 2 (35) are both 4 in off 31.
    const by = (h: number) => beside(template("sides"), { x: -28, y: 42 - h / 2, w: 56, h });
    expect(by(31)).toMatchObject({ step: 1, box: { h: 27 } });
    // A hair taller and step 2 is closer, so it was a real rival.
    expect(by(31.1)).toMatchObject({ step: 2, box: { h: 35 } });
  });
});

describe("on a staircase", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-default-staircase} */
  it("climbs the 14-step flight", () => {
    const five = idea("stairs", "s14", "climb5");
    expect([frameIds(five), five.box.w, pct(five.share)]).toEqual(["16x20", 102, 66]);
    expect(nth(five.frames, 0).rect.x).toBe(26);
    const centres = five.frames.map((f) => ({
      x: f.rect.x + f.rect.w / 2,
      y: f.rect.y + f.rect.h / 2,
    }));
    expect(nth(centres, 2).x).toBe(77);
    expect(nth(centres, 2).y).toBeCloseTo(113, 9);
    for (let k = 1; k < centres.length; k++) {
      expect(nth(centres, k).x - nth(centres, k - 1).x).toBe(21);
      expect(round2(nth(centres, k).y - nth(centres, k - 1).y)).toBe(13.36);
    }
    const four = idea("stairs", "s14", "climb4");
    expect([frameIds(four), four.box.w]).toEqual(["18x24", 89]);
    const pairs = idea("stairs", "s14", "pairs");
    expect([frameIds(pairs), pairs.frames.length, pairs.box.w]).toEqual(["18x24", 8, 89]);
    // Each pair is 55 in tall; the box grows with the slope.
    expect(boxAround(pairs.frames.slice(0, 2)).h).toBe(55);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-shorter-flight} */
  it("fits a shorter row of five on 12 steps", () => {
    const five = idea("stairs", "s12", "climb5");
    expect([frameIds(five), five.box.w, pct(five.share)]).toEqual(["11x14", 77, 58]);
    expect(ideasFor("stairs", "s12").stairs?.run).toBe(132);
  });
});

describe("why a template is missing", () => {
  const reasons = (n: NotOffered) =>
    n.steps.map((s) => [s.reason, s.width, pct(s.share), s.top === null ? null : round2(s.top)]);

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-grid-of-nine-over-the-84-in-sofa} */
  it("explains the grid of nine over the 84 in sofa", () => {
    expect(reasons(missing("living", "sofa", "grid9"))).toEqual([
      ["under-half", 27, 32, 75],
      ["under-half", 36, 43, 84],
      ["ceiling", 45, 54, 96],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-grid-of-nine-over-the-96-in-sofa} */
  it("explains the grid of nine over the 96 in sofa", () => {
    const steps = missing("living", "large", "grid9").steps;
    expect(steps.map((s) => s.reason)).toEqual(["under-half", "under-half", "under-half"]);
    expect([nth(steps, 2).width, pct(nth(steps, 2).share)]).toEqual([45, 47]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-grid-of-nine-over-the-queen-bed} */
  it("explains the grid of nine over the queen bed", () => {
    expect(reasons(missing("bedroom", "queen", "grid9"))).toEqual([
      ["under-half", 27, 45, 89],
      ["ceiling", 36, 60, 98],
      ["ceiling", 45, 75, 110],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-grid-of-nine-over-the-king-bed} */
  it("explains the grid of nine over the king bed", () => {
    expect(reasons(missing("bedroom", "king", "grid9"))).toEqual([
      ["under-half", 27, 36, 89],
      ["under-half", 36, 47, 98],
      ["ceiling", 45, 59, 110],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-grid-of-six-over-the-king-bed} */
  it("explains the grid of six over the king bed", () => {
    expect(reasons(missing("bedroom", "king", "grid6"))).toEqual([
      ["under-half", 27, 36, 77],
      ["under-half", 36, 47, 83],
      ["ceiling", 45, 59, 91],
      ["over-three-quarters", 60, 79, 103],
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-template-that-does-not-fit-says-why-step-by-step} */
  it("never lists an offered template as missing, and keeps the room's order", () => {
    for (const r of ROOMS) {
      for (const s of r.sizes) {
        const { ideas, notOffered } = ideasFor(r.id, s.id);
        const shown = ideas.map((i) => i.template);
        const hidden = notOffered.map((n) => n.template);
        expect(shown.filter((t) => hidden.includes(t))).toEqual([]);
        const order = r.templates.map((t) => t.id);
        expect([...shown, ...hidden].sort((a, b) => order.indexOf(a) - order.indexOf(b))).toEqual(
          order,
        );
        expect(shown).toEqual(order.filter((t) => shown.includes(t)));
        expect(hidden).toEqual(order.filter((t) => hidden.includes(t)));
      }
    }
  });
});

describe("unknown input", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-an-unknown-size} */
  it("gives no ideas for an unknown size or room", () => {
    expect(roomIdeas("living", "sofa70")).toBeNull();
    expect(roomIdeas("kitchen", "sofa")).toBeNull();
    expect(roomIdeas("living", "queen")).toBeNull();
  });
});
