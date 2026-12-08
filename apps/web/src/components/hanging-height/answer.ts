import {
  ABOVE_FURNITURE,
  CEILING_CLEAR,
  CENTRE_LINE,
  CENTRE_RANGE,
  eighthsOf,
  hangFrame,
  type HangQuestion,
  hangPlace,
  type HungFrame,
  HEADBOARD,
  inEighths,
  type Rect,
  SOFA,
  toCm,
  type Unit,
  whyNoHang,
} from "@framesizes/sizes";

import {
  type Field,
  type HangerKind,
  question,
  read,
  type Spot,
  type State,
  type Tab,
} from "./state";

/*
 * Every string the G3 widget, its drawing and the page's copy show, from the size engine. A function
 * that takes a unit is called once per unit, so the server HTML holds both and the header's unit
 * shows one.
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
 * A length: inches to the nearest eighth with the site's glyphs, `68¼ in`; cm to one decimal with a
 * trailing .0 dropped, `193 cm`.
 * {@link openspec/specs/hanging-height/spec.md#requirement-every-length-follows-the-unit}
 */
export const len = (inches: number, unit: Unit) =>
  unit === "cm" ? `${toCm(inches)} cm` : `${inEighths(inches)} in`;
/** A bare number in the unit, for formulas: `57`, `144.8`. */
export const num = (inches: number, unit: Unit) =>
  unit === "cm" ? String(toCm(inches)) : inEighths(inches);
/** `42 to 64 in`, `106.7 to 162.6 cm`. */
export const range = (a: number, b: number, unit: Unit) =>
  `${num(a, unit)} to ${num(b, unit)} ${unit}`;
/** `26 × 38 in`, `66 × 96.5 cm`. */
export const area = (w: number, h: number, unit: Unit) =>
  `${num(w, unit)} × ${num(h, unit)} ${unit}`;
/** A ceiling in feet, the same in both units: `8 ft`. */
export const feet = (inches: number) => `${Math.round(inches / 12)} ft`;

export type FurnitureName = "sofa" | "headboard" | "furniture";

const sameEighth = (a: number, b: number) => {
  const x = eighthsOf(a);
  const y = eighthsOf(b);
  return x.whole === y.whole && x.eighths === y.eighths;
};

/**
 * "sofa" or "headboard" when the furniture is their height to the nearest eighth; the chips' pressed
 * state uses the same test.
 * {@link openspec/specs/hanging-height/spec.md#requirement-above-furniture-the-frame-hangs-8-inches-over-it}
 */
export function furnitureName(furniture: number | null): FurnitureName {
  if (furniture === null || !Number.isFinite(furniture)) return "furniture";
  if (sameEighth(furniture, SOFA.back)) return "sofa";
  if (sameEighth(furniture, HEADBOARD)) return "headboard";
  return "furniture";
}

export type Answer =
  | { kind: "ok"; label: string; value: Both; sub: Both }
  | { kind: "pending"; line: string }
  | { kind: "error"; line: Both };

export interface Row {
  k: string;
  v: Both;
}

export interface TabView {
  id: Tab;
  k: string;
  v: Both;
}

/** Everything the widget and its drawing show for one state. */
export interface HangView {
  spot: Spot;
  hanger: HangerKind;
  ceiling: number;
  /** The furniture's height above the floor, when above furniture and readable above 0. */
  furniture: number | null;
  name: FurnitureName;
  /** Where the frame hangs or would hang; `undefined` for a bad frame or furniture height. */
  frame: Rect | undefined;
  /** The floor or the ceiling refuses the frame: drawn as a dashed outline. */
  refused: boolean;
  /** The hung frame, `undefined` on a no-answer. */
  hung: HungFrame | undefined;
  /** The width was typed: the drawing uses it. */
  hasWidth: boolean;
  answer: Answer;
  invalid: Partial<Record<Field, true>>;
  rows: Row[];
  tight: Both | null;
  label: Both;
  caption: Both;
  tabs: TabView[];
}

/** An overshoot of at least an eighth, so rounding never prints "0 in below" or "96 in, above 96 in". */
const over = (inches: number) => Math.max(inches, 1 / 8);

const DROP_LINE = "Type the drop to get the nail height";

/**
 * The widget's view of a state whose fields are typed in `unit`.
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-answer-gives-the-nail-height}
 * {@link openspec/specs/hanging-height/spec.md#requirement-a-frame-with-no-nail-yet-keeps-its-place-and-says-what-to-type}
 * {@link openspec/specs/hanging-height/spec.md#requirement-a-question-with-no-answer-says-why}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-ceiling-chips-move-the-drawing-and-the-tight-warning-only}
 */
export function view(state: State, unit: Unit): HangView {
  const q = question(state, unit);
  return describe(q, state, unit);
}

/** The view of an engine question; `state` and `unit` tell an empty field from a bad one. */
function describe(q: HangQuestion, state: State, unit: Unit): HangView {
  const frame = hangPlace(q);
  const why = whyNoHang(q);
  const hung = hangFrame(q);
  const furniture = q.spot.kind === "above" && q.spot.furniture > 0 ? q.spot.furniture : null;
  const name = q.spot.kind === "above" ? furnitureName(furniture) : "furniture";
  const hasWidth = q.width !== null && q.width > 0;
  const invalid: HangView["invalid"] = {};
  const empty = (f: Field) => "empty" in read(state, f, unit);

  // Only two D-rings need the width, so only they mark a typed width that is not a length above 0.
  if (state.hanger === "two" && !empty("width") && !hasWidth) invalid.width = true;

  let answer: Answer;
  if (why === "height" || why === "furniture") {
    invalid[why === "height" ? "height" : "furniture"] = true;
    const line =
      why === "height"
        ? "The frame's height must be a number above 0"
        : "The furniture's height must be a number above 0";
    answer = { kind: "error", line: { in: line, cm: line } };
  } else if (why === "floor" && frame) {
    answer = {
      kind: "error",
      line: both((u) => `Its bottom would be ${len(over(-frame.y), u)} below the floor`),
    };
  } else if (why === "ceiling" && frame) {
    answer = {
      kind: "error",
      line: both(
        (u) =>
          `Its top would be at ${len(q.ceiling + over(frame.y + frame.h - q.ceiling), u)}, above the ${len(q.ceiling, u)} ceiling`,
      ),
    };
  } else if (hung && hung.nails.length) {
    const two = hung.nails.length === 2;
    const nail = hung.nails[0]?.height ?? 0;
    const apart = two ? (hung.nails[1]?.across ?? 0) - (hung.nails[0]?.across ?? 0) : 0;
    answer = {
      kind: "ok",
      label: two ? "Both nails at" : "Nail height",
      value: both((u) => len(nail, u)),
      sub: both((u) =>
        two
          ? `above the floor, ${len(apart, u)} apart: ${len(apart / 2, u)} left and right of the centre`
          : "above the floor, at the frame's centre",
      ),
    };
  } else {
    const drop = read(state, "drop", unit);
    let line = DROP_LINE;
    switch (hung?.noNail) {
      case "no-drop":
        if ("bad" in drop) {
          line = "The drop must be a number, 0 or more";
          invalid.drop = true;
        }
        break;
      case "drop-out-of-range":
        // The reader never gives a negative drop, so out of range is at or above the height.
        line = "The drop must be less than the frame's height";
        invalid.drop = true;
        break;
      case "no-width":
        line = "Type the frame's width to place both nails";
        break;
      case "no-inset":
        line = "Type the inset to place both nails";
        if (!empty("inset")) invalid.inset = true;
        break;
      case "inset-out-of-range":
        line = "The inset must be more than 0 and less than half the width";
        invalid.inset = true;
        break;
    }
    answer = { kind: "pending", line };
  }

  const rows: Row[] = hung
    ? [
        { k: "Top of the frame", v: both((u) => len(hung.frame.y + hung.frame.h, u)) },
        { k: "Centre", v: both((u) => len(hung.centre, u)) },
        { k: "Bottom", v: both((u) => len(hung.frame.y, u)) },
        ...(q.spot.kind === "above"
          ? [{ k: `Gap above the ${name}`, v: both((u) => len(ABOVE_FURNITURE.min, u)) }]
          : []),
        { k: "Room under the ceiling", v: both((u) => len(hung.clear, u)) },
      ]
    : [];

  const tight =
    hung?.tight === true
      ? both(
          (u) =>
            `The top is ${len(hung.clear, u)} from the ${feet(q.ceiling)} ceiling. Leave ${len(CEILING_CLEAR, u)} or more, or pick a smaller frame.`,
        )
      : null;

  const nail = hung?.nails[0]?.height;
  const label = both((u) => {
    if (!hung) return "An empty wall, floor to ceiling";
    const { y, h } = hung.frame;
    const at = nail === undefined ? "" : `, nail at ${len(nail, u)}`;
    return `A ${len(h, u)} frame on the wall, from ${len(y, u)} to ${len(y + h, u)}${at}`;
  });

  const caption = both(
    (u) =>
      "Drawn to scale, floor to ceiling. " +
      (q.spot.kind === "above"
        ? `The frame's bottom sits ${len(ABOVE_FURNITURE.min, u)} above the ${name}.`
        : `The dashed line is ${len(CENTRE_LINE, u)} from the floor.`) +
      (frame && !hasWidth ? " The frame's width is a guess until you type it." : ""),
  );

  const dropRead = read(state, "drop", unit);
  const tabs: TabView[] = [
    {
      id: "where",
      k: "Where",
      v: both((u) => {
        if (q.spot.kind === "wall") return "Open wall";
        if (name === "sofa") return "Sofa";
        if (name === "headboard") return "Headboard";
        return furniture === null ? "–" : len(furniture, u);
      }),
    },
    {
      id: "frame",
      k: "Frame",
      v: both((u) => (q.height > 0 ? len(q.height, u) : "–")),
    },
    {
      id: "hanger",
      k: state.hanger === "two" ? "D-rings" : "Hanger",
      v: both((u) => ("inches" in dropRead ? `${len(dropRead.inches, u)} drop` : "No drop")),
    },
    { id: "ceiling", k: "Ceiling", v: both(() => feet(q.ceiling)) },
  ];

  return {
    spot: state.spot,
    hanger: state.hanger,
    ceiling: q.ceiling,
    furniture,
    name,
    frame,
    refused: why === "floor" || why === "ceiling",
    hung,
    hasWidth,
    answer,
    invalid,
    rows,
    tight,
    label,
    caption,
    tabs,
  };
}

/** A sum written per unit with every term rounded as shown, `57 + 11 − 2 = 66 in`. */
function formula(terms: readonly number[], signs: readonly ("+" | "−")[], unit: Unit): string {
  const shown = terms.map((t) => num(t, unit));
  const total = shown.reduce((sum, s, i) => {
    const n = unit === "cm" ? Number(s) : (terms[i] ?? 0);
    return i === 0 ? n : signs[i - 1] === "+" ? sum + n : sum - n;
  }, 0);
  const result = unit === "cm" ? String(Math.round(total * 10) / 10) : inEighths(total);
  const body = shown.map((s, i) => (i === 0 ? s : `${signs[i - 1]} ${s}`)).join(" ");
  return `${body} = ${result} ${unit}`;
}

const ask = (q: Partial<HangQuestion> & Pick<HangQuestion, "height">): HungFrame => {
  const full: HangQuestion = {
    width: null,
    hanger: { kind: "one", drop: null },
    spot: { kind: "wall" },
    ceiling: 96,
    ...q,
  };
  const hung = hangFrame(full);
  if (!hung) throw new Error("G3 copy asks the engine a question it does not answer");
  return hung;
};
const nailOf = (h: HungFrame) => h.nails[0]?.height ?? Number.NaN;

/**
 * The numbers the page's copy names, from the engine over fixed questions: change the engine and the
 * copy changes or a test fails.
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-formula-gives-the-worked-numbers}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-common-cases-give-their-numbers}
 */
export function copyNumbers() {
  const frame = 22;
  const drop = 2;
  const hook = { kind: "one", drop } as const;
  const wall = ask({ height: frame, hanger: hook });
  const sofa = ask({ height: frame, hanger: hook, spot: { kind: "above", furniture: SOFA.back } });
  const bed = ask({ height: frame, hanger: hook, spot: { kind: "above", furniture: HEADBOARD } });
  const big = { w: 26, h: 38 };
  const bigBed = (ceiling: number) =>
    ask({ height: big.h, width: big.w, spot: { kind: "above", furniture: HEADBOARD }, ceiling });
  const mirror = ask({ height: 30 });
  const art = { w: 20, h: 26, drop: 3, inset: 4 };
  const rings = ask({
    height: art.h,
    width: art.w,
    hanger: { kind: "two", drop: art.drop, inset: art.inset },
  });
  const ringNails = rings.nails;
  return {
    centre: CENTRE_LINE,
    centreMax: CENTRE_RANGE.max,
    gap: ABOVE_FURNITURE,
    frame,
    drop,
    sofaBack: SOFA.back,
    headboard: HEADBOARD,
    wallNail: nailOf(wall),
    wallFormula: both((u) => formula([CENTRE_LINE, frame / 2, drop], ["+", "−"], u)),
    furnitureFormula: both((u) =>
      formula([SOFA.back, ABOVE_FURNITURE.min, frame, drop], ["+", "+", "−"], u),
    ),
    sofa: { bottom: sofa.frame.y, top: sofa.frame.y + sofa.frame.h, nail: nailOf(sofa) },
    bed: { bottom: bed.frame.y, top: bed.frame.y + bed.frame.h, nail: nailOf(bed) },
    big: {
      ...big,
      top: bigBed(96).frame.y + big.h,
      clear8: bigBed(96).clear,
      clear9: bigBed(108).clear,
    },
    mirror: { h: 30, bottom: mirror.frame.y, top: mirror.frame.y + mirror.frame.h },
    art: {
      ...art,
      nail: nailOf(rings),
      apart: (ringNails[1]?.across ?? Number.NaN) - (ringNails[0]?.across ?? Number.NaN),
    },
  };
}
