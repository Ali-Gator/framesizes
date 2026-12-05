import {
  ABOVE_SOFA,
  CEILING_CLEAR,
  CENTRE_LINE,
  FIT,
  findFrame,
  GALLERY_GAP,
  HEADBOARD,
  type Idea,
  MOULDING,
  oneDecimal,
  type Rect,
  type Room,
  type RoomId,
  roomIdeas,
  type RoomIdeas,
  ROOMS,
  type RoomSize,
  type Stack,
  STAIR,
  toCm,
  TV_CENTRE,
  type Unit,
  WALL_HEIGHT,
} from "@framesizes/sizes";

/*
 * Every string the G2 widget, its drawings and the page's room sections show, from the size engine.
 * A function that takes a unit is called once per unit, so the server HTML holds both and the
 * header's unit shows one.
 */

/** Both units of one text. */
export interface Both {
  in: string;
  cm: string;
}
export const both = (write: (unit: Unit) => string): Both => ({
  in: write("in"),
  cm: write("cm"),
});

/**
 * A length: inches to one decimal, `60 in`, `88.7 in`; cm with a trailing .0 dropped, `66 cm`.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-widget-follows-the-sites-unit}
 */
export const len = (inches: number, unit: Unit) =>
  unit === "cm" ? `${toCm(inches)} cm` : `${oneDecimal(inches)} in`;
/** A width and a height: `60 × 22 in`, `152.4 × 55.9 cm`. */
export const area = (w: number, h: number, unit: Unit) =>
  unit === "cm" ? `${toCm(w)} × ${toCm(h)} cm` : `${oneDecimal(w)} × ${oneDecimal(h)} in`;
const pct = (share: number) => `${Math.round(share * 100)}%`;

export function room(id: RoomId): Room {
  const r = ROOMS.find((x) => x.id === id);
  if (!r) throw new Error(`${id} is not a room`);
  return r;
}
export function roomSize(id: RoomId, size: string): RoomSize {
  const s = room(id).sizes.find((x) => x.id === size);
  if (!s) throw new Error(`${size} is not a ${id} size`);
  return s;
}
export function ideasAt(id: RoomId, size: string): RoomIdeas {
  const r = roomIdeas(id, size);
  if (!r) throw new Error(`${id} has no size ${size}`);
  return r;
}
/** The offered idea, or the first offered one. */
export function ideaAt(id: RoomId, size: string, idea: string): Idea {
  const { ideas } = ideasAt(id, size);
  const found = ideas.find((i) => i.template === idea) ?? ideas[0];
  if (!found) throw new Error(`${id} ${size} offers no idea`);
  return found;
}

/** The widget's state. The unit is not state: every length is in the HTML in both units. */
export interface State {
  room: RoomId;
  size: string;
  idea: string;
}
export const DEFAULT_STATE: State = { room: "living", size: "sofa", idea: "row3" };

/**
 * A room opens on its default size and its first offered idea.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-picking-a-room}
 */
export function pickRoom(id: RoomId): State {
  const size = room(id).defaultSize;
  return { room: id, size, idea: ideaAt(id, size, "").template };
}
/**
 * A new size keeps the idea when it offers it, otherwise takes its first offered idea.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-picking-a-size-that-drops-the-idea}
 */
export function pickSize(state: State, size: string): State {
  return { room: state.room, size, idea: ideaAt(state.room, size, state.idea).template };
}

const ids = (s: Stack | string): string[] =>
  typeof s === "string" ? [s] : s.items.flatMap((i) => ids(i));
/** Frame ids with their counts, fewest first; a tie keeps the order they first appear in. */
function counted(list: readonly string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const id of list) m.set(id, (m.get(id) ?? 0) + 1);
  return [...m].sort((a, b) => a[1] - b[1]);
}
/** `3 × 16x20`, `24x36 + 4 × 11x14`. */
export const framesText = (list: readonly string[]) =>
  counted(list)
    .map(([id, n]) => (n === 1 ? id : `${n} × ${id}`))
    .join(" + ");
/** A step's label: `16x20`, `24x36 + 11x14`. */
export const stepLabel = (list: readonly string[]) =>
  counted(list)
    .map(([id]) => id)
    .join(" + ");

function stack(id: RoomId, template: string, step: number): Stack {
  const s = room(id).templates.find((t) => t.id === template)?.steps[step];
  if (!s) throw new Error(`${template} has no step ${step}`);
  return s;
}
const labelOf = (id: RoomId, i: Idea) => stepLabel(ids(stack(id, i.template, i.step)));
const framesOf = (i: Idea) => framesText(i.frames.map((f) => f.id));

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
const beside = (id: RoomId, i: Idea) => id === "tv" && i.template === "sides";
/** Beside a TV, the column of frames left of the screen. */
const leftColumn = (i: Idea, tv: Rect) =>
  boxOf(i.frames.filter((f) => f.rect.x < tv.x).map((f) => f.rect));
/** A climbing group's items: each item's frames and its box. */
function items(id: RoomId, i: Idea) {
  const n = stack(id, i.template, i.step).items.length;
  const per = i.frames.length / n;
  return Array.from({ length: n }, (_, k) => {
    const frames = i.frames.slice(k * per, (k + 1) * per);
    return { frames, box: boxOf(frames.map((f) => f.rect)) };
  });
}
/** A stair group of pairs is written width × one pair's height, not with the climb. */
function stairItem(i: Idea) {
  const list = items("stairs", i);
  const [first, second] = list;
  if (!first || !second) throw new Error(`${i.template} has fewer than two items`);
  return { tall: first.frames.length > 1, h: first.box.h, along: second.box.x - first.box.x };
}

/** The group sizes of the size question, per room. */
export const SIZE_QUESTION: Record<RoomId, string> = {
  living: "Sofa width",
  bedroom: "Bed (mattress width)",
  tv: "TV size",
  stairs: "Steps in the flight",
};

/**
 * A size chip: `84 in` over `Three-seat sofa`, `65 in` over `TV, diagonal`, `14 steps` over `Run 154 in`.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-room-and-size-chip-labels}
 */
export function sizeChip(id: RoomId, s: RoomSize): { main: Both; sub: Both } {
  if (id === "stairs") {
    const main = `${s.value} steps`;
    return { main: both(() => main), sub: both((u) => `Run ${len(s.value * STAIR.run, u)}`) };
  }
  const sub = id === "tv" ? "TV, diagonal" : s.name;
  return { main: both((u) => len(s.value, u)), sub: both(() => sub) };
}

/** The piece as the labels name it: "three-seat sofa", "queen bed", "65 in TV", "14-step staircase". */
function pieceName(id: RoomId, s: RoomSize): string {
  if (id === "stairs") return `${s.value}-step staircase`;
  if (id === "tv") return s.name;
  return s.name.toLowerCase();
}
const NOUN: Record<RoomId, string> = { living: "sofa", bedroom: "bed", tv: "TV", stairs: "run" };

/**
 * An idea picture's label: "Row of three in 16x20 frames above a three-seat sofa". It names no length
 * but a TV's size, so it reads the same in both units.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-every-picture-has-its-own-label}
 */
export function label(id: RoomId, size: string, idea: string): string {
  const i = ideaAt(id, size, idea);
  const where = id === "stairs" ? "on" : beside(id, i) ? "beside" : "above";
  return `${i.name} in ${labelOf(id, i)} frames ${where} a ${pieceName(id, roomSize(id, size))}`;
}
export const drawingLabel = (id: RoomId, size: string, idea: string) =>
  `Gallery wall layout: ${label(id, size, idea)}`;
export const familyLabel = () => `Family photo gallery wall: ${label("bedroom", "queen", "grid6")}`;

export interface Row {
  k: string;
  v: Both;
}
export interface Readout {
  heading: string;
  fit: Both;
  rows: Row[];
}

/**
 * The readout under the drawing: the heading, the fit line and the numbers for where the group hangs.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-readout-describes-the-picked-idea}
 */
export function readout(id: RoomId, size: string, idea: string): Readout {
  const ri = ideasAt(id, size);
  const i = ideaAt(id, size, idea);
  const { box } = i;
  const share = pct(i.share ?? 0);
  const rows: Row[] = [{ k: "Frames", v: both(() => framesOf(i)) }];
  let fit: Both;
  if (id === "stairs") {
    const run = ri.stairs?.run ?? 0;
    const it = stairItem(i);
    fit = both((u) => `${len(box.w, u)} wide, about ${share} of the ${len(run, u)} run`);
    rows.push(
      {
        k: "Group",
        v: both((u) => (it.tall ? area(box.w, it.h, u) : `${len(box.w, u)} along the stairs`)),
      },
      { k: "Frame centres", v: both((u) => `${len(CENTRE_LINE, u)} above the steps`) },
      {
        k: `Each next ${it.tall ? "pair" : "frame"}`,
        v: both(
          (u) => `${len(it.along, u)} along, ${len((it.along * STAIR.rise) / STAIR.run, u)} up`,
        ),
      },
      { k: "Starts", v: both((u) => `${len(box.x, u)} from the foot of the stairs`) },
    );
  } else if (beside(id, i)) {
    const tv = ri.piece ?? box;
    const left = leftColumn(i, tv);
    fit = both(
      (u) => `${len(box.w, u)} wide with the TV, the frames ${len(GALLERY_GAP, u)} from its sides`,
    );
    rows.push(
      { k: "Each column", v: both((u) => area(left.w, left.h, u)) },
      { k: "Column centres", v: both((u) => `${len(TV_CENTRE, u)} from the floor`) },
      { k: "TV screen", v: both((u) => area(tv.w, tv.h, u)) },
    );
  } else {
    fit = both((u) => `${len(box.w, u)} wide, about ${share} of the ${NOUN[id]}`);
    rows.push({ k: "Group", v: both((u) => area(box.w, box.h, u)) });
    if (id === "tv") {
      rows.push(
        { k: "Bottom edge", v: both((u) => `${len(box.y, u)} from the floor`) },
        { k: "Above the TV", v: both((u) => len(ABOVE_SOFA, u)) },
      );
    } else {
      rows.push(
        { k: "Top edge", v: both((u) => `${len(box.y + box.h, u)} from the floor`) },
        {
          k: id === "bedroom" ? "Above the headboard" : "Above the sofa",
          v: both((u) => len(ABOVE_SOFA, u)),
        },
      );
    }
  }
  return { heading: `${i.name} in ${labelOf(id, i)}`, fit, rows };
}

export interface Card {
  id: string;
  name: string;
  label: string;
  size: Both;
  /** The radio's accessible name. */
  radio: string;
}

/**
 * One card per offered idea: `60 × 22 in, 71%`; beside a TV `88.7 in wide`; a stair row `102 in, 66%`.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-offered-ideas-are-radio-cards}
 */
export function cards(id: RoomId, size: string): Card[] {
  return ideasAt(id, size).ideas.map((i) => {
    const l = labelOf(id, i);
    const share = pct(i.share ?? 0);
    const { w, h } = i.box;
    let text: Both;
    if (beside(id, i)) text = both((u) => `${len(w, u)} wide`);
    else if (id === "stairs") {
      const it = stairItem(i);
      text = both((u) => `${it.tall ? area(w, it.h, u) : len(w, u)}, ${share}`);
    } else text = both((u) => `${area(w, h, u)}, ${share}`);
    return { id: i.template, name: i.name, label: l, size: text, radio: `${i.name}, ${l}` };
  });
}

/**
 * Why each template the size does not offer is missing: its first ceiling step, its first step over
 * three-quarters, and with none of those over three-quarters, its widest step under half.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-a-template-that-does-not-fit-says-why}
 */
export function notFit(id: RoomId, size: string): { name: string; why: Both }[] {
  const of = id === "stairs" ? "the run" : `the ${NOUN[id]}`;
  return ideasAt(id, size).notOffered.map((t) => {
    const step = (k: number) => stepLabel(ids(stack(id, t.template, k)));
    const ceiling = t.steps.find((s) => s.reason === "ceiling");
    const wide = t.steps.find((s) => s.reason === "over-three-quarters");
    const narrow = t.steps.filter((s) => s.reason === "under-half").at(-1);
    const why = (u: Unit) => {
      const out: string[] = [];
      if (ceiling)
        out.push(
          `in ${step(ceiling.step)} it would reach ${len(ceiling.top ?? 0, u)}, above the ceiling's ${len(
            CEILING_CLEAR,
            u,
          )} margin`,
        );
      if (wide)
        out.push(
          `in ${step(wide.step)} it is ${pct(wide.share)} of ${of}, more than three-quarters`,
        );
      if (!wide && narrow)
        out.push(
          `${ceiling ? "in" : "even in"} ${step(narrow.step)} it is only ${pct(narrow.share)} of ${of}`,
        );
      return out.join("; ");
    };
    return { name: t.name, why: both(why) };
  });
}
/** The whole not-fit line in one unit. */
export const notFitLine = (n: { name: string; why: Both }, u: Unit) =>
  `${n.name} does not fit: ${n.why[u]}.`;

/**
 * A room section's caption: name, frames, and `60 × 22 in, 71% of the sofa`.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-each-room-section-shows-its-ideas-at-its-default-size}
 */
export function caption(id: RoomId, size: string, idea: string) {
  const i = ideaAt(id, size, idea);
  const share = `${pct(i.share ?? 0)} of the ${NOUN[id]}`;
  const { w, h } = i.box;
  let text: Both;
  if (beside(id, i)) text = both((u) => `${len(w, u)} wide with the TV`);
  else if (id === "stairs") {
    const it = stairItem(i);
    text = both((u) => (it.tall ? `${area(w, it.h, u)}, ${share}` : `${len(w, u)} wide, ${share}`));
  } else text = both((u) => `${area(w, h, u)}, ${share}`);
  return { name: i.name, frames: framesOf(i), size: text };
}

/** The bed table's columns, in order. */
export const BED_COLUMNS = ["row3", "big", "grid6"] as const;

/**
 * The bed table: each bed against the Row of three, One big, two on each side and Grid of six.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-bed-table-gives-each-beds-group-size}
 */
export function bedTable() {
  return room("bedroom").sizes.map((s) => {
    const { ideas } = ideasAt("bedroom", s.id);
    return {
      id: s.id,
      name: s.name,
      value: both((u) => len(s.value, u)),
      cells: BED_COLUMNS.map((t) => {
        const i = ideas.find((x) => x.template === t);
        if (!i) return null;
        const l = labelOf("bedroom", i);
        return both((u) => `${l} · ${area(i.box.w, i.box.h, u)}`);
      }),
    };
  });
}
export const BED_META = both((u) => `${len(ABOVE_SOFA, u)} above a ${len(HEADBOARD, u)} headboard`);

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-default-state-in-centimetres} */
export const FOOT = both(
  (u) =>
    `Frames drawn at their outside size, with a ${len(MOULDING, u)} moulding and ${len(
      GALLERY_GAP,
      u,
    )} apart, on a ${len(WALL_HEIGHT, u)} (8 ft) wall.`,
);

/** {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-widget-links-to-the-planners-start} */
export const PLANNER = {
  href: "/gallery-wall-planner",
  text: "Plan your own in the planner",
  hint: "Start from a template, move the frames, try your own wall photo and get the nail marks.",
} as const;

/**
 * The numbers the page's copy writes, from the engine, so an engine change changes the copy or fails
 * a test.
 */
export function copyNumbers() {
  const sofa = roomSize("living", "sofa").value;
  const row3 = ideaAt("living", "sofa", "row3");
  const loveseat = ideasAt("living", "loveseat");
  const queen = (t: string) => ideaAt("bedroom", "queen", t);
  const climb5 = ideaAt("stairs", "s14", "climb5");
  const step = stairItem(climb5);
  const sides = ideaAt("tv", "tv65", "sides");
  const big = findFrame("24x36");
  if (!big) throw new Error("24x36 is not in the catalog");
  const king = ideasAt("bedroom", "king").ideas;
  return {
    sofa,
    row3: { label: labelOf("living", row3), w: row3.box.w },
    centreLine: CENTRE_LINE,
    above: ABOVE_SOFA,
    headboard: HEADBOARD,
    /** The sofa's Grid of nine: the step that reaches the ceiling and the one too narrow. */
    sofaGrid9: notFitSteps("living", "sofa", "grid9"),
    loveseat: {
      all: loveseat.notOffered.length === 0,
      labels: Object.fromEntries(loveseat.ideas.map((i) => [i.template, labelOf("living", i)])),
      value: roomSize("living", "loveseat").value,
    },
    stairs: {
      steps: roomSize("stairs", "s14").value,
      label: labelOf("stairs", climb5),
      start: climb5.box.x,
      along: step.along,
      up: (step.along * STAIR.rise) / STAIR.run,
      rise: STAIR.rise,
      run: STAIR.run,
    },
    queen: {
      target: FIT.target * roomSize("bedroom", "queen").value,
      row3: { label: labelOf("bedroom", queen("row3")), w: queen("row3").box.w },
      grid6: {
        label: labelOf("bedroom", queen("grid6")),
        w: queen("grid6").box.w,
        h: queen("grid6").box.h,
      },
      big: { label: labelOf("bedroom", queen("big")), w: queen("big").box.w },
    },
    king: king.map((i) => labelOf("bedroom", i)),
    tv: {
      label: labelOf("tv", sides),
      column: leftColumn(sides, ideasAt("tv", "tv65").piece ?? sides.box).h,
      gap: GALLERY_GAP,
      centre: TV_CENTRE,
    },
    mirror: big.w + 2 * MOULDING,
  };
}
function notFitSteps(id: RoomId, size: string, template: string) {
  const t = ideasAt(id, size).notOffered.find((x) => x.template === template);
  const step = (k?: number) => (k === undefined ? "" : stepLabel(ids(stack(id, template, k))));
  return {
    ceiling: step(t?.steps.find((s) => s.reason === "ceiling")?.step),
    narrow: step(t?.steps.filter((s) => s.reason === "under-half").at(-1)?.step),
  };
}

/** A climbing group's items' boxes (one frame or one pair each), for the drawing's centre mark. */
export const itemBoxes = (id: RoomId, size: string, idea: string) =>
  items(id, ideaAt(id, size, idea)).map((x) => x.box);
