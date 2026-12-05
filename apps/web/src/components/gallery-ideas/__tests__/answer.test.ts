import { type RoomId, ROOMS } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import {
  BED_META,
  bedTable,
  caption,
  cards,
  copyNumbers,
  drawingLabel,
  familyLabel,
  FOOT,
  ideasAt,
  label,
  len,
  notFit,
  notFitLine,
  pickRoom,
  pickSize,
  PLANNER,
  readout,
  room,
  SIZE_QUESTION,
  sizeChip,
} from "../answer";

const rows = (r: ReturnType<typeof readout>, u: "in" | "cm" = "in") =>
  Object.fromEntries(r.rows.map((x) => [x.k, x.v[u]]));
const lines = (id: RoomId, size: string, u: "in" | "cm" = "in") =>
  notFit(id, size).map((n) => notFitLine(n, u));

describe("chips", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-room-and-size-chip-labels} */
  it("name the rooms, the size questions and the sizes", () => {
    expect(ROOMS.map((r) => r.name)).toEqual(["Living room", "Bedroom", "TV wall", "Staircase"]);
    expect(ROOMS.map((r) => `2 · ${SIZE_QUESTION[r.id]}`)).toEqual([
      "2 · Sofa width",
      "2 · Bed (mattress width)",
      "2 · TV size",
      "2 · Steps in the flight",
    ]);
    const chips = (u: "in" | "cm") =>
      ROOMS.map((r) =>
        r.sizes.map((s) => {
          const c = sizeChip(r.id, s);
          return `${c.main[u]} / ${c.sub[u]}`;
        }),
      );
    expect(chips("in")).toEqual([
      ["60 in / Loveseat", "84 in / Three-seat sofa", "96 in / Large sofa"],
      ["54 in / Full bed", "60 in / Queen bed", "76 in / King bed"],
      ["55 in / TV, diagonal", "65 in / TV, diagonal", "75 in / TV, diagonal"],
      ["12 steps / Run 132 in", "14 steps / Run 154 in", "16 steps / Run 176 in"],
    ]);
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-default-state-in-centimetres} */
    expect(chips("cm")[0]?.[1]).toBe("213.4 cm / Three-seat sofa");
    expect(chips("cm")[2]?.[1]).toBe("165.1 cm / TV, diagonal");
  });
});

describe("state", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-picking-a-room} */
  it("a room opens on its default size and first idea", () => {
    expect(pickRoom("stairs")).toEqual({ room: "stairs", size: "s14", idea: "climb4" });
    expect(readout("stairs", "s14", "climb4").heading).toBe("Climbing row of four in 18x24");
    expect(pickRoom("living")).toEqual({ room: "living", size: "sofa", idea: "row3" });
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-picking-a-size-that-drops-the-idea} */
  it("a size keeps the idea it offers, else takes its first", () => {
    const king = pickSize({ room: "bedroom", size: "queen", idea: "grid6" }, "king");
    expect(king).toEqual({ room: "bedroom", size: "king", idea: "row3" });
    expect(readout("bedroom", "king", king.idea).heading).toBe("Row of three in 11x14");
    expect(cards("bedroom", "king").map((c) => c.id)).not.toContain("grid6");
    expect(pickSize({ room: "living", size: "sofa", idea: "grid6" }, "loveseat").idea).toBe(
      "grid6",
    );
  });

  it("every one of the twelve sizes offers an idea", () => {
    const sizes = ROOMS.flatMap((r) => r.sizes.map((s) => [r.id, s.id] as const));
    expect(sizes).toHaveLength(12);
    for (const [r, s] of sizes) expect(ideasAt(r, s).ideas.length).toBeGreaterThan(0);
  });
});

describe("readout", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-over-a-sofa-or-a-bed} */
  it("over the three-seat sofa and a bed", () => {
    const r = readout("living", "sofa", "row3");
    expect(r.heading).toBe("Row of three in 16x20");
    expect(r.fit.in).toBe("60 in wide, about 71% of the sofa");
    expect(rows(r)).toEqual({
      Frames: "3 × 16x20",
      Group: "60 × 22 in",
      "Top edge": "64 in from the floor",
      "Above the sofa": "8 in",
    });
    expect(Object.keys(rows(readout("bedroom", "queen", "row3"))).at(-1)).toBe(
      "Above the headboard",
    );
    expect(readout("living", "sofa", "grid6").heading).toBe("Grid of six in 16x20");
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-a-mixed-template-names-each-frame-size} */
  it("names each frame size of a mixed template", () => {
    const r = readout("living", "sofa", "big");
    expect(r.heading).toBe("One big, two on each side in 24x36 + 11x14");
    expect(r.fit.in).toBe("58 in wide, about 69% of the sofa");
    expect(rows(r).Frames).toBe("24x36 + 4 × 11x14");
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-above-a-tv} */
  it("above a TV", () => {
    const r = readout("tv", "tv65", "above");
    expect(r.fit.in).toBe("36 in wide, about 64% of the TV");
    expect(rows(r)).toMatchObject({
      Group: "36 × 12 in",
      "Bottom edge": "65.9 in from the floor",
      "Above the TV": "8 in",
    });
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-beside-a-tv} */
  it("beside a TV", () => {
    const r = readout("tv", "tv65", "sides");
    expect(r.fit.in).toBe("88.7 in wide with the TV, the frames 3 in from its sides");
    expect(rows(r)).toEqual({
      Frames: "4 × 11x14",
      "Each column": "13 × 35 in",
      "Column centres": "42 in from the floor",
      "TV screen": "56.7 × 31.9 in",
    });
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-on-stairs} */
  it("on stairs", () => {
    const r = readout("stairs", "s14", "climb5");
    expect(r.fit.in).toBe("102 in wide, about 66% of the 154 in run");
    expect(rows(r)).toEqual({
      Frames: "5 × 16x20",
      Group: "102 in along the stairs",
      "Frame centres": "57 in above the steps",
      "Each next frame": "21 in along, 13.4 in up",
      Starts: "26 in from the foot of the stairs",
    });
    const pairs = rows(readout("stairs", "s14", "pairs"));
    expect(pairs.Group).toBe("89 × 55 in");
    expect(Object.keys(pairs)).toContain("Each next pair");
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-default-state-in-centimetres} */
  it("in centimetres", () => {
    const r = readout("living", "sofa", "row3");
    expect(r.fit.cm).toBe("152.4 cm wide, about 71% of the sofa");
    expect(rows(r, "cm")).toMatchObject({
      Group: "152.4 × 55.9 cm",
      "Top edge": "162.6 cm from the floor",
      "Above the sofa": "20.3 cm",
    });
    expect(FOOT.cm).toBe(
      "Frames drawn at their outside size, with a 2.5 cm moulding and 7.6 cm apart, on a 243.8 cm (8 ft) wall.",
    );
    expect(FOOT.in).toBe(
      "Frames drawn at their outside size, with a 1 in moulding and 3 in apart, on a 96 in (8 ft) wall.",
    );
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-a-whole-number-of-centimetres} */
  it("drops a trailing .0 in cm", () => {
    expect(rows(readout("stairs", "s14", "climb5"), "cm").Starts).toBe(
      "66 cm from the foot of the stairs",
    );
    expect(len(26, "cm")).toBe("66 cm");
  });
});

describe("cards", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-three-seat-sofas-cards} */
  it("over the three-seat sofa", () => {
    expect(cards("living", "sofa").map((c) => `${c.name} · ${c.label} · ${c.size.in}`)).toEqual([
      "Row of three · 16x20 · 60 × 22 in, 71%",
      "Grid of six · 16x20 · 60 × 47 in, 71%",
      "One big, two on each side · 24x36 + 11x14 · 58 × 38 in, 69%",
    ]);
    expect(cards("living", "sofa").map((c) => c.radio)).toEqual([
      "Row of three, 16x20",
      "Grid of six, 16x20",
      "One big, two on each side, 24x36 + 11x14",
    ]);
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-cards-beside-a-tv-and-on-stairs} */
  it("beside a TV and on stairs", () => {
    expect(cards("tv", "tv65").map((c) => c.size.in)).toEqual(["88.7 in wide", "36 × 12 in, 64%"]);
    expect(cards("stairs", "s14").map((c) => [c.name, c.size.in])).toEqual([
      ["Climbing row of four", "89 in, 58%"],
      ["Climbing row of five", "102 in, 66%"],
      ["Climbing pairs", "89 × 55 in, 58%"],
    ]);
  });
});

describe("not-fit lines", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-five-not-fit-cases} */
  it("say why, for the five cases and no other size", () => {
    expect(lines("living", "sofa")).toEqual([
      "Grid of nine does not fit: in 11x14 it would reach 96 in, above the ceiling's 6 in margin; in 8x10 it is only 43% of the sofa.",
    ]);
    expect(lines("living", "large")).toEqual([
      "Grid of nine does not fit: even in 11x14 it is only 47% of the sofa.",
    ]);
    expect(lines("bedroom", "queen")).toEqual([
      "Grid of nine does not fit: in 8x10 it would reach 98 in, above the ceiling's 6 in margin; in 5x7 it is only 45% of the bed.",
    ]);
    expect(lines("bedroom", "king")).toEqual([
      "Grid of six does not fit: in 11x14 it would reach 91 in, above the ceiling's 6 in margin; in 16x20 it is 79% of the bed, more than three-quarters.",
      "Grid of nine does not fit: in 11x14 it would reach 110 in, above the ceiling's 6 in margin; in 8x10 it is only 47% of the bed.",
    ]);
    const others = ROOMS.flatMap((r) => r.sizes.map((s) => [r.id, s.id] as const)).filter(
      ([r, s]) =>
        !["living sofa", "living large", "bedroom queen", "bedroom king"].includes(`${r} ${s}`),
    );
    expect(others).toHaveLength(8);
    for (const [r, s] of others) expect(lines(r, s)).toEqual([]);
    expect(lines("living", "sofa", "cm")[0]).toContain(
      "243.8 cm, above the ceiling's 15.2 cm margin",
    );
  });
});

describe("labels", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-labels-in-the-server-html} */
  it("name the idea, its frames and the piece, and are all different", () => {
    expect(label("living", "sofa", "row3")).toBe(
      "Row of three in 16x20 frames above a three-seat sofa",
    );
    expect(familyLabel()).toBe(
      "Family photo gallery wall: Grid of six in 8x10 frames above a queen bed",
    );
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-widget-in-the-server-html} */
    expect(drawingLabel("living", "sofa", "row3")).toBe(
      "Gallery wall layout: Row of three in 16x20 frames above a three-seat sofa",
    );
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-two-on-each-side-of-a-65-in-tv} */
    expect(drawingLabel("tv", "tv65", "sides")).toBe(
      "Gallery wall layout: Two on each side in 11x14 frames beside a 65 in TV",
    );
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-flight-of-stairs} */
    expect(drawingLabel("stairs", "s14", "climb5")).toBe(
      "Gallery wall layout: Climbing row of five in 16x20 frames on a 14-step staircase",
    );
    const page = (["living", "bedroom", "tv", "stairs"] as const).flatMap((r) => {
      const size = room(r).defaultSize;
      return cards(r, size).map((c) => label(r, size, c.id));
    });
    expect(page).toHaveLength(11);
    const all = [...page, familyLabel(), drawingLabel("living", "sofa", "row3")];
    expect(new Set(all).size).toBe(all.length);
    for (const l of all) expect(l).not.toMatch(/\d+(\.\d)? (in|cm)\b(?! TV)/);
  });
});

describe("captions", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-living-rooms-pictures} */
  it("the living room's", () => {
    expect(
      cards("living", "sofa").map((c) => {
        const x = caption("living", "sofa", c.id);
        return [x.name, x.frames, x.size.in];
      }),
    ).toEqual([
      ["Row of three", "3 × 16x20", "60 × 22 in, 71% of the sofa"],
      ["Grid of six", "6 × 16x20", "60 × 47 in, 71% of the sofa"],
      ["One big, two on each side", "24x36 + 4 × 11x14", "58 × 38 in, 69% of the sofa"],
    ]);
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-other-rooms-pictures} */
  it("the other rooms'", () => {
    const of = (r: RoomId) =>
      cards(r, room(r).defaultSize).map((c) => {
        const x = caption(r, room(r).defaultSize, c.id);
        return [x.name, c.label, x.size.in];
      });
    expect(of("bedroom")).toEqual([
      ["Row of three", "8x10", "36 × 12 in, 60% of the bed"],
      ["Grid of six", "8x10", "36 × 27 in, 60% of the bed"],
      ["One big, two on each side", "12x16 + 5x7", "34 × 21 in, 57% of the bed"],
    ]);
    expect(of("tv")).toEqual([
      ["Two on each side", "11x14", "88.7 in wide with the TV"],
      ["Row of three above", "8x10", "36 × 12 in, 64% of the TV"],
    ]);
    expect(of("stairs")).toEqual([
      ["Climbing row of four", "18x24", "89 in wide, 58% of the run"],
      ["Climbing row of five", "16x20", "102 in wide, 66% of the run"],
      ["Climbing pairs", "18x24", "89 × 55 in, 58% of the run"],
    ]);
  });
});

describe("bed table", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-bed-table} */
  it("gives each bed's nine cells", () => {
    expect(BED_META.in).toBe("8 in above a 48 in headboard");
    expect(
      bedTable().map((r) => [r.name, r.value.in, ...r.cells.map((c) => c?.in ?? "Does not fit")]),
    ).toEqual([
      ["Full bed", "54 in", "8x10 · 36 × 12 in", "12x16 + 5x7 · 34 × 21 in", "8x10 · 36 × 27 in"],
      ["Queen bed", "60 in", "8x10 · 36 × 12 in", "12x16 + 5x7 · 34 × 21 in", "8x10 · 36 × 27 in"],
      ["King bed", "76 in", "11x14 · 45 × 16 in", "18x24 + 8x10 · 46 × 27 in", "Does not fit"],
    ]);
    expect(bedTable()[2]?.cells[1]?.cm).toBe("18x24 + 8x10 · 116.8 × 68.6 cm");
  });
});

describe("copy numbers", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-answer-in-the-server-html} */
  it("come from the engine", () => {
    const c = copyNumbers();
    expect([c.sofa, c.row3, c.centreLine]).toEqual([84, { label: "16x20", w: 60 }, 57]);
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-living-rooms-pictures} */
    expect(c.sofaGrid9).toEqual({ ceiling: "11x14", narrow: "8x10" });
    expect(c.loveseat).toEqual({
      all: true,
      labels: { row3: "8x10", grid6: "8x10", big: "12x16 + 5x7", grid9: "8x10" },
      value: 60,
    });
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-staircase-paragraph} */
    expect(c.stairs).toMatchObject({ steps: 14, label: "16x20", start: 26, along: 21 });
    expect(len(c.stairs.up, "in")).toBe("13.4 in");
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-family-photos-and-other-rooms} */
    expect(c.queen.grid6).toEqual({ label: "8x10", w: 36, h: 27 });
    expect(c.queen.row3).toEqual({ label: "8x10", w: 36 });
    expect(c.queen.big).toEqual({ label: "12x16 + 5x7", w: 34 });
    expect(c.queen.target).toBeCloseTo(40);
    expect(c.king).toEqual(["11x14", "18x24 + 8x10"]);
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-questions-and-the-source-line} */
    expect(c.tv).toEqual({ label: "11x14", column: 35, gap: 3, centre: 42 });
    expect(c.mirror).toBe(26);
    expect(len(c.mirror, "cm")).toBe("66 cm");
  });
});

describe("planner link", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-planner-link} */
  it("goes to the planner's start", () => {
    expect(PLANNER).toEqual({
      href: "/gallery-wall-planner",
      text: "Plan your own in the planner",
      hint: "Start from a template, move the frames, try your own wall photo and get the nail marks.",
    });
  });
});
