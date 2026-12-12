import {
  ABOVE_FURNITURE,
  ABOVE_SOFA,
  CENTRE_LINE,
  DEMO_ROOM,
  findFrame,
  FIT,
  layoutTemplate,
  type Layout,
  MOULDING,
  SOFA,
  type Stack,
  TEMPLATES,
  type Template,
  type Unit,
} from "@framesizes/sizes";

import { area, type Both, framesText, len } from "@/components/gallery-ideas/answer";

import { DEFAULT_PICKS, GAPS, type Picks } from "./picks";

/*
 * Every string G4's mini planner, its drawings and the steps show, from the size engine. A function
 * that takes a unit is called once per unit, so the server HTML holds both and the header's unit
 * shows one.
 */

export type { Both };
export { area, len };

const both = (write: (unit: Unit) => string): Both => ({ in: write("in"), cm: write("cm") });
const range = (a: number, b: number) => both((u) => `${len(a, u).split(" ")[0]} to ${len(b, u)}`);

export function template(id: string): Template {
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) throw new Error(`${id} is not a template`);
  return t;
}

/**
 * The picked template on the demo wall: centred over the 84 in sofa, `ABOVE_SOFA` above its back, or
 * on the 57 in centre line of the open wall.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-group-is-drawn-at-true-scale-in-the-room}
 */
export function groupOf({ layout, spot, gap }: Picks): Layout {
  const l = layoutTemplate(
    template(layout).stack,
    gap,
    DEMO_ROOM.wall,
    spot === "sofa" ? DEMO_ROOM.sofa : null,
  );
  if (!l) throw new Error(`${layout} does not lay out`);
  return l;
}

const leaves = (s: Stack | string): string[] =>
  typeof s === "string" ? [s] : s.items.flatMap((i) => leaves(i));
const isRow = (s: Stack | string): s is Stack => typeof s !== "string" && s.dir === "row";

/**
 * The frames, counted, the single size first ("18x24 + 4 × 8x10"); a stack of rows that differ is
 * spelled row by row ("11x14, 16x20, 11x14 over 3 × 10x8").
 * {@link openspec/specs/gallery-wall-guide/spec.md#scenario-two-rows-on-an-open-wall-with-a-2-in-gap}
 */
export function framesLabel(id: string): string {
  const { stack } = template(id);
  const rows = stack.dir === "column" && stack.items.every(isRow) ? stack.items : null;
  const keys = rows?.map((r) => leaves(r).join());
  if (!rows || new Set(keys).size === 1) return framesText(leaves(stack));
  return rows
    .map((r) => {
      const ids = leaves(r);
      return new Set(ids).size === 1 ? framesText(ids) : ids.join(", ");
    })
    .join(" over ");
}

const share = (w: number) => Math.round((w / SOFA.width) * 100);
// Judged on the shown percent, so "about 50%" never reads "under half".
const isSmall = (w: number) => share(w) < FIT.min * 100;
const TWO_THIRDS = Math.round(SOFA.width * FIT.target);

export const NOTE_OPEN = "On an open wall the group is centred across the wall.";

/**
 * The readout beside the drawing.
 * {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-mini-planner-in-the-server-html}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-a-layout-under-half-the-sofa-says-so}
 */
export function readout(picks: Picks) {
  const { box } = groupOf(picks);
  const sofa = picks.spot === "sofa";
  const small = sofa && isSmall(box.w);
  const frames = framesLabel(picks.layout);
  const fromFloor = (inches: number) => both((u) => `${len(inches, u)} from the floor`);
  return {
    heading: both((u) => `${template(picks.layout).name}, ${len(picks.gap, u)} gaps`),
    fit: sofa
      ? both(
          (u) =>
            `${len(box.w, u)} wide, about ${share(box.w)}% of the sofa` +
            (small ? ": under half, so it looks small here." : ""),
        )
      : both((u) => `Centre ${len(CENTRE_LINE, u)} from the floor`),
    small,
    rows: [
      { k: "Frames", v: { in: frames, cm: frames } },
      { k: "Group", v: both((u) => area(box.w, box.h, u)) },
      ...(sofa ? [{ k: "Above the sofa", v: both((u) => len(ABOVE_SOFA, u)) }] : []),
      { k: "Bottom edge", v: fromFloor(box.y) },
      { k: "Top edge", v: fromFloor(box.y + box.h) },
    ],
    note: sofa
      ? both(
          (u) =>
            `Two-thirds of this sofa is ${len(TWO_THIRDS, u)}. For a wider group, use bigger frames in the planner.`,
        )
      : { in: NOTE_OPEN, cm: NOTE_OPEN },
  };
}

/** "an 84 in sofa", "a 213.4 cm sofa". */
const aSofa = (u: Unit) => `${u === "in" ? "an" : "a"} ${len(SOFA.width, u)} sofa`;

/**
 * The drawing's label, in the shown unit.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-lengths-follow-the-unit}
 */
export function drawingLabel(picks: Picks, unit: Unit): string {
  const { box } = groupOf(picks);
  const where =
    picks.spot === "sofa"
      ? `${len(ABOVE_SOFA, unit)} above ${aSofa(unit)}`
      : `centred ${len(CENTRE_LINE, unit)} from the floor on an open wall`;
  return `${template(picks.layout).name}, ${len(box.w, unit)} wide and ${len(box.h, unit)} high, ${where}`;
}

/** "2 · Where": the sofa option, a whole phrase per unit since its article changes. */
export const WHERE: Both = both((u) => `Above ${aSofa(u)}`);
export const GAP_OPTIONS = GAPS.map((gap) => ({ gap, in: len(gap, "in"), cm: len(gap, "cm") }));

const { w: WALL_W, h: WALL_H } = DEMO_ROOM.wall.bounds;
export const FOOT: Both = both(
  (u) =>
    `Frames drawn at their outside size, with a ${len(MOULDING, u)} moulding, on a ${area(WALL_W, WALL_H, u)} (${WALL_W / 12} × ${WALL_H / 12} ft) wall.`,
);

/** {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-planner-link-opens-the-planners-start} */
export const PLANNER = {
  href: "/gallery-wall-planner",
  text: "Open in the planner",
  hint: "Move frames, change sizes, try a photo of your own wall and get the nail marks.",
} as const;

function outside(id: string) {
  const f = findFrame(id);
  if (!f) throw new Error(`${id} is not a frame`);
  return both((u) => area(f.w + 2 * MOULDING, f.h + 2 * MOULDING, u));
}
const defaultWidth = (gap: number) => groupOf({ ...DEFAULT_PICKS, gap: gap as Picks["gap"] }).box.w;
const [GAP_MIN = 2, GAP_MAX = 3] = GAPS;
const BOTTOM = DEMO_ROOM.sofa.y + DEMO_ROOM.sofa.h + ABOVE_SOFA;

/**
 * Every number the steps name, in both units.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-each-step-gives-its-rule-with-its-numbers}
 */
export const STEP = {
  sofa: both((u) => len(SOFA.width, u)),
  twoThirds: both((u) => len(TWO_THIRDS, u)),
  half: both((u) => len(SOFA.width * FIT.min, u)),
  threeQuarters: both((u) => len(SOFA.width * FIT.max, u)),
  fitRange: range(SOFA.width * FIT.min, SOFA.width * FIT.max),
  moulding: both((u) => len(MOULDING, u)),
  eight: outside("8x10"),
  eighteen: outside("18x24"),
  gaps: range(GAP_MIN, GAP_MAX),
  gapMin: both((u) => len(GAP_MIN, u)),
  gapMax: both((u) => len(GAP_MAX, u)),
  groupMin: both((u) => len(defaultWidth(GAP_MIN), u)),
  groupMax: both((u) => len(defaultWidth(GAP_MAX), u)),
  centre: both((u) => len(CENTRE_LINE, u)),
  above: range(ABOVE_FURNITURE.min, ABOVE_FURNITURE.max),
  aboveSofa: both((u) => len(ABOVE_SOFA, u)),
  sofaBack: both((u) => len(SOFA.back, u)),
  bottom: both((u) => len(BOTTOM, u)),
} as const;

/**
 * The step drawings' labels: what the hands do, no lengths, so they hold in either unit.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-each-steps-picture-shows-what-the-hands-do}
 */
export const LABELS = {
  measure: "Measuring the sofa and the wall with a tape measure",
  frames: "Holding an 8x10 and an 18x24 frame side by side to compare their outside sizes",
  spacing: "Checking the gaps between the frames with a ruler",
  paper: "Taping paper templates to the wall above the sofa",
  height: "Measuring up from the floor to the bottom of the group",
  level: "Checking the big frame with a level while the paper templates stay up around it",
} as const;
