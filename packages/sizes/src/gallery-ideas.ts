import { GALLERY_GAP, layoutTemplate, type Layout, type Stack } from "./gallery";
import { CENTRE_LINE, type Rect, SOFA, WALL_HEIGHT } from "./scene";
import type { Size } from "./units";
import { defaultLength, EPSILON, type Wall } from "./wall";

/*
 * Gallery wall ideas by room (G2). Lengths are in inches; `x` across, `y` up from the floor.
 * Sofa, bed and TV are centred across at 0; a staircase is measured from its foot.
 */

export type RoomId = "living" | "bedroom" | "tv" | "stairs";

export interface RoomSize {
  id: string;
  name: string;
  /** Inches wide (sofa, bed), inches diagonal (TV), or steps (staircase). */
  value: number;
}

export interface IdeaTemplate {
  id: string;
  name: string;
  /** Smallest first. */
  steps: readonly Stack[];
}

export interface Room {
  id: RoomId;
  name: string;
  sizes: readonly RoomSize[];
  defaultSize: string;
  templates: readonly IdeaTemplate[];
}

/** The fit band and target, as shares of the piece's width. */
export const FIT = { target: 2 / 3, min: 1 / 2, max: 3 / 4 } as const;
/** A group's top stays at least this far below the ceiling. */
export const CEILING_CLEAR = 6;
/** A queen headboard's top above the floor. */
export const HEADBOARD = 48;
/** A TV screen's centre above the floor. */
export const TV_CENTRE = 42;
/** The common "7-11" stair step. */
export const STAIR = { rise: 7, run: 11 } as const;

const QUEEN = defaultLength("bed", "in");
if (QUEEN === null) throw new Error("The wall tool's bed has no default length");

const row = (...items: (string | Stack)[]): Stack => ({ dir: "row", items });
const column = (...items: (string | Stack)[]): Stack => ({ dir: "column", items });
const many = <T>(n: number, item: T): T[] => Array.from({ length: n }, () => item);
const rowOf = (n: number, id: string) => row(...many(n, id));
const gridOf = (rows: number, cols: number, id: string) => column(...many(rows, rowOf(cols, id)));
const oneBig = (small: string, big: string) => row(column(small, small), big, column(small, small));
const pairs = (n: number, id: string) => row(...many(n, column(id, id)));

const UP_TO_18X24 = ["5x7", "8x10", "11x14", "16x20", "18x24"];
const UP_TO_16X20 = ["5x7", "8x10", "11x14", "16x20"];

const template = (id: string, name: string, steps: Stack[]): IdeaTemplate => ({ id, name, steps });
const WALL_TEMPLATES = [
  template(
    "row3",
    "Row of three",
    UP_TO_18X24.map((f) => rowOf(3, f)),
  ),
  template(
    "grid6",
    "Grid of six",
    UP_TO_16X20.map((f) => gridOf(2, 3, f)),
  ),
  template("big", "One big, two on each side", [
    oneBig("5x7", "12x16"),
    oneBig("8x10", "18x24"),
    oneBig("11x14", "24x36"),
  ]),
  template(
    "grid9",
    "Grid of nine",
    ["5x7", "8x10", "11x14"].map((f) => gridOf(3, 3, f)),
  ),
];

/**
 * The rooms, their sizes and their idea templates, in the order the page lists them.
 * {@link openspec/specs/size-engine/spec.md#requirement-gallery-wall-ideas-offer-four-rooms-each-with-three-sizes}
 * {@link openspec/specs/size-engine/spec.md#requirement-each-room-offers-its-idea-templates-in-size-steps}
 */
export const ROOMS: readonly Room[] = [
  {
    id: "living",
    name: "Living room",
    sizes: [
      { id: "loveseat", name: "Loveseat", value: 60 },
      { id: "sofa", name: "Three-seat sofa", value: SOFA.width },
      { id: "large", name: "Large sofa", value: 96 },
    ],
    defaultSize: "sofa",
    templates: WALL_TEMPLATES,
  },
  {
    id: "bedroom",
    name: "Bedroom",
    sizes: [
      { id: "full", name: "Full bed", value: 54 },
      { id: "queen", name: "Queen bed", value: QUEEN },
      { id: "king", name: "King bed", value: 76 },
    ],
    defaultSize: "queen",
    templates: WALL_TEMPLATES,
  },
  {
    id: "tv",
    name: "TV wall",
    sizes: [55, 65, 75].map((d) => ({ id: `tv${d}`, name: `${d} in TV`, value: d })),
    defaultSize: "tv65",
    templates: [
      template(
        "sides",
        "Two on each side",
        UP_TO_16X20.map((f) => column(f, f)),
      ),
      template(
        "above",
        "Row of three above",
        UP_TO_18X24.map((f) => rowOf(3, f)),
      ),
    ],
  },
  {
    id: "stairs",
    name: "Staircase",
    sizes: [12, 14, 16].map((n) => ({ id: `s${n}`, name: `${n} steps`, value: n })),
    defaultSize: "s14",
    templates: [
      template(
        "climb4",
        "Climbing row of four",
        UP_TO_18X24.map((f) => rowOf(4, f)),
      ),
      template(
        "climb5",
        "Climbing row of five",
        UP_TO_18X24.map((f) => rowOf(5, f)),
      ),
      template(
        "pairs",
        "Climbing pairs",
        UP_TO_18X24.map((f) => pairs(4, f)),
      ),
    ],
  },
];

/**
 * When and against what the rooms' sizes were checked (see the change's `verification.md`).
 * {@link openspec/specs/size-engine/spec.md#requirement-the-rooms-sizes-say-when-and-against-what-they-were-checked}
 */
export const IDEAS_CHECK = {
  date: "2026-12-04",
  sources: [
    {
      name: "Raymour & Flanigan sofa size guide",
      url: "https://www.raymourflanigan.com/blog/expertise/guides/sofa-size-guide",
    },
    {
      name: "Bassett standard loveseat size",
      url: "https://www.bassettfurniture.com/blog/standard-loveseat-size.html",
    },
    {
      name: "Pottery Barn Charleston Grand Sofa",
      url: "https://www.potterybarn.com/products/charleston-slipcovered-sofa-collection/pip-print.html",
    },
    {
      name: "Lowe's mattress sizes",
      url: "https://www.lowes.com/n/buying-guide/different-mattress-sizes-which-do-you-need",
    },
    {
      name: "Room & Board Wyatt bed",
      url: "https://www.roomandboard.com/catalog/bedroom/beds/wyatt-bed-every-last-yard-event",
    },
    {
      name: "Target Modway Region queen headboard",
      url: "https://www.target.com/p/queen-region-upholstered-headboard-ivory-modway/-/A-53361850",
    },
    {
      name: "Wayfair how high to mount a TV",
      url: "https://www.wayfair.com/sca/ideas-and-advice/guides/how-high-to-mount-a-tv-T22476",
    },
    {
      name: "IRC R311.7.5 treads and risers (City of Boise)",
      url: "https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf",
    },
  ],
} as const;

/**
 * A TV screen's width and height from its diagonal, at 16:9.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-tvs-width-and-height-come-from-its-diagonal}
 */
export function tvSize(diagonal: number): Size {
  const unit = diagonal / Math.sqrt(16 ** 2 + 9 ** 2);
  return { w: 16 * unit, h: 9 * unit };
}

export interface Idea {
  template: string;
  name: string;
  /** Index into the template's steps. */
  step: number;
  frames: { id: string; rect: Rect }[];
  box: Rect;
  /** `box.w` over the piece's width (the run on stairs); `null` beside a TV. */
  share: number | null;
}

export type Miss = "under-half" | "over-three-quarters" | "ceiling";

export interface StepMiss {
  step: number;
  /** The first that applies, in this order. */
  reason: Miss;
  width: number;
  share: number;
  /** `null` on stairs. */
  top: number | null;
}

export interface NotOffered {
  template: string;
  name: string;
  /** Every step, smallest first. */
  steps: StepMiss[];
}

export interface RoomIdeas {
  /** Sofa (to its back), bed (to the headboard's top) or TV; `null` on stairs. */
  piece: Rect | null;
  /** Totals: `rise` is steps × 7, `run` steps × 11. `null` off the stairs. */
  stairs: { steps: number; rise: number; run: number } | null;
  /** Offered templates, in the room's order. */
  ideas: Idea[];
  /** The rest, in the room's order. */
  notOffered: NotOffered[];
}

/** Only used when there is no furniture: every idea but the stair and TV-side items has one. */
const IDEA_WALL: Wall = {
  bounds: { x: -72, y: 0, w: 144, h: WALL_HEIGHT },
  edges: { left: -72, right: 72, top: WALL_HEIGHT, bottom: 0 },
};

function lay(stack: Stack, furniture: Rect | null): Layout {
  const l = layoutTemplate(stack, GALLERY_GAP, IDEA_WALL, furniture);
  // The templates hold catalog ids only; a test lays out every step.
  if (!l) throw new Error("An idea template holds an unknown frame");
  return l;
}

const shift = (l: Layout, dx: number, dy: number): Layout => ({
  frames: l.frames.map((f) => ({
    id: f.id,
    rect: { ...f.rect, x: f.rect.x + dx, y: f.rect.y + dy },
  })),
  box: { ...l.box, x: l.box.x + dx, y: l.box.y + dy },
});

function boxOf(rects: readonly Rect[]): Rect {
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  return {
    x,
    y,
    w: Math.max(...rects.map((r) => r.x + r.w)) - x,
    h: Math.max(...rects.map((r) => r.y + r.h)) - y,
  };
}

/**
 * The fitted step and its layout, or every step's reason when none fits. Steps are smallest
 * first, so the first of two equally close steps is the narrower.
 */
function fitStep(
  layouts: readonly Layout[],
  width: number,
  ceiling: boolean,
): { step: number; layout: Layout } | StepMiss[] {
  const limit = WALL_HEIGHT - CEILING_CLEAR;
  const target = FIT.target * width;
  let best: { step: number; layout: Layout; off: number } | null = null;
  const misses: StepMiss[] = [];
  for (const [step, layout] of layouts.entries()) {
    const { w, h } = layout.box;
    const top = ceiling ? layout.box.y + h : null;
    const reason: Miss | null =
      w < FIT.min * width - EPSILON
        ? "under-half"
        : w > FIT.max * width + EPSILON
          ? "over-three-quarters"
          : top !== null && top > limit + EPSILON
            ? "ceiling"
            : null;
    if (reason) {
      misses.push({ step, reason, width: w, share: w / width, top });
      continue;
    }
    const off = Math.abs(w - target);
    if (!best || off < best.off - EPSILON) best = { step, layout, off };
  }
  return best ?? misses;
}

type Outcome = Idea | NotOffered;
const isIdea = (o: Outcome): o is Idea => "frames" in o;

/**
 * A template centred on the piece, `ABOVE_SOFA` above its top, at the fitted step.
 * Internal: not exported from `index`.
 */
export function over(t: IdeaTemplate, piece: Rect): Outcome {
  const fit = fitStep(
    t.steps.map((s) => lay(s, piece)),
    piece.w,
    true,
  );
  if (Array.isArray(fit)) return { template: t.id, name: t.name, steps: fit };
  const { step, layout } = fit;
  return { template: t.id, name: t.name, step, ...layout, share: layout.box.w / piece.w };
}

/**
 * A column on each side of the TV, `GALLERY_GAP` from it, centred on its centre height.
 * Internal: not exported from `index`.
 */
export function beside(t: IdeaTemplate, tv: Rect): Idea {
  let best: { step: number; c: Layout; off: number } | null = null;
  for (const [step, s] of t.steps.entries()) {
    const c = lay(s, null);
    const off = Math.abs(c.box.h - tv.h);
    // Strictly closer, so the shorter wins a tie.
    if (!best || off < best.off - EPSILON) best = { step, c, off };
  }
  if (!best) throw new Error(`${t.id} has no steps`);
  const { step, c } = best;
  const dy = TV_CENTRE - (c.box.y + c.box.h / 2);
  const left = shift(c, tv.x - GALLERY_GAP - (c.box.x + c.box.w), dy);
  const right = shift(c, tv.x + tv.w + GALLERY_GAP - c.box.x, dy);
  const frames = [...left.frames, ...right.frames];
  return {
    template: t.id,
    name: t.name,
    step,
    frames,
    box: boxOf(frames.map((f) => f.rect)),
    share: null,
  };
}

function tvPiece(diagonal: number): Rect {
  const tv = tvSize(diagonal);
  return { x: -tv.w / 2, y: TV_CENTRE - tv.h / 2, ...tv };
}

/**
 * The nosing line's height `x` in from the foot of the flight: the first step's nosing at the
 * foot, rising `STAIR.rise` per `STAIR.run` across.
 * {@link openspec/specs/size-engine/spec.md#requirement-each-rooms-piece-sits-at-a-fixed-place-on-the-wall}
 */
export const nosing = (x: number) => STAIR.rise + (STAIR.rise * x) / STAIR.run;

/** A row whose items each hang `CENTRE_LINE` above the nosing line, centred on the run. */
function climb(t: IdeaTemplate, run: number): Outcome {
  const fit = fitStep(
    t.steps.map((s) => lay(s, null)),
    run,
    false,
  );
  if (Array.isArray(fit)) return { template: t.id, name: t.name, steps: fit };
  const stack = t.steps[fit.step];
  if (!stack) throw new Error(`${t.id} has no step ${fit.step}`);
  const items = stack.items.map((i) => lay(typeof i === "string" ? row(i) : i, null));
  const width = fit.layout.box.w;
  let x = run / 2 - width / 2;
  const frames: Idea["frames"] = [];
  for (const l of items) {
    const cx = x + l.box.w / 2;
    frames.push(
      ...shift(l, x - l.box.x, nosing(cx) + CENTRE_LINE - (l.box.y + l.box.h / 2)).frames,
    );
    x += l.box.w + GALLERY_GAP;
  }
  return {
    template: t.id,
    name: t.name,
    step: fit.step,
    frames,
    box: boxOf(frames.map((f) => f.rect)),
    share: width / run,
  };
}

/**
 * A room's piece and its ideas at one size, or `null` for a room or size it does not hold.
 * {@link openspec/specs/size-engine/spec.md#requirement-each-rooms-piece-sits-at-a-fixed-place-on-the-wall}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-template-fits-over-a-sofa-a-bed-or-a-tv-at-two-thirds-of-its-width}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-template-that-does-not-fit-says-why-step-by-step}
 * {@link openspec/specs/size-engine/spec.md#requirement-frames-stand-on-both-sides-of-a-tv-matched-to-its-height}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-group-climbs-a-staircase-with-its-slope}
 * {@link openspec/specs/size-engine/spec.md#requirement-an-unknown-room-or-size-gives-no-ideas}
 */
export function roomIdeas(room: string, size: string): RoomIdeas | null {
  const r = ROOMS.find((x) => x.id === room);
  const s = r?.sizes.find((x) => x.id === size);
  if (!r || !s) return null;
  let piece: Rect | null = null;
  let stairs: RoomIdeas["stairs"] = null;
  let outcomes: Outcome[];
  if (r.id === "stairs") {
    stairs = { steps: s.value, rise: s.value * STAIR.rise, run: s.value * STAIR.run };
    const { run } = stairs;
    outcomes = r.templates.map((t) => climb(t, run));
  } else {
    const p: Rect =
      r.id === "tv"
        ? tvPiece(s.value)
        : { x: -s.value / 2, y: 0, w: s.value, h: r.id === "living" ? SOFA.back : HEADBOARD };
    piece = p;
    outcomes = r.templates.map((t) => (t.id === "sides" ? beside(t, p) : over(t, p)));
  }
  return {
    piece,
    stairs,
    ideas: outcomes.filter(isIdea),
    notOffered: outcomes.filter((o): o is NotOffered => !isIdea(o)),
  };
}
