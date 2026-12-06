/**
 * G3 hanging height: where one frame hangs and where its nails go, in inches above the floor.
 * @see openspec/specs/size-engine/spec.md
 */
import { type Hanger, hangerProblem, nailMarks, type NoNail } from "./gallery";
import { CEILING_CLEAR } from "./gallery-ideas";
import { ABOVE_SOFA, CENTRE_LINE, type Rect, WALL_HEIGHT } from "./scene";
import { EPSILON } from "./wall";

/** An open wall, or above a piece of furniture whose top is `furniture` inches from the floor. */
export type HangSpot = { kind: "wall" } | { kind: "above"; furniture: number };

export interface HangQuestion {
  /** The frame's outside height. */
  height: number;
  /** The frame's outside width; only two D-rings need it. */
  width: number | null;
  hanger: Hanger;
  spot: HangSpot;
  /** The ceiling above the floor, in inches. */
  ceiling: number;
}

export interface HungNail {
  ring: "left" | "right" | null;
  /** Above the floor. */
  height: number;
  /** From the frame's centre, negative to the left. */
  across: number;
}

export interface Hung {
  /** Outside; x centred on 0, y the bottom edge above the floor. */
  frame: Rect;
  centre: number;
  /** `[]` when the hanger gives none. */
  nails: HungNail[];
  noNail: NoNail | "no-width" | null;
  /** Ceiling less the frame's top. */
  clear: number;
  /** `clear` is under the ceiling margin. */
  tight: boolean;
}

export type NoHang = "height" | "furniture" | "floor" | "ceiling";

/**
 * The usual gap between furniture and a frame's bottom edge; the engine hangs at `min`.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-frame-above-furniture-hangs-8-inches-above-its-top}
 */
export const ABOVE_FURNITURE = { min: ABOVE_SOFA, max: 10 } as const;
/**
 * The gallery centre line's range; the engine hangs at `min`.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-frame-on-an-open-wall-hangs-with-its-centre-57-inches-from-the-floor}
 */
export const CENTRE_RANGE = { min: CENTRE_LINE, max: 60 } as const;
/**
 * 8, 9 and 10 ft ceilings; the first is the default.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-hung-frame-is-checked-against-the-ceiling}
 */
export const CEILINGS = [WALL_HEIGHT, 108, 120] as const;

const positive = (n: number | null): n is number => n !== null && Number.isFinite(n) && n > 0;

/**
 * Where the frame would hang, floor and ceiling aside; `undefined` for a bad frame or furniture height.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-frame-refused-by-the-floor-or-the-ceiling-keeps-its-place}
 */
export function hangPlace(q: HangQuestion): Rect | undefined {
  if (!positive(q.height)) return undefined;
  if (q.spot.kind === "above" && !positive(q.spot.furniture)) return undefined;
  const y = q.spot.kind === "wall" ? CENTRE_LINE - q.height / 2 : q.spot.furniture + ABOVE_SOFA;
  const w = positive(q.width) ? q.width : 0;
  return { x: w > 0 ? -w / 2 : 0, y, w, h: q.height };
}

/**
 * Why the question gets no answer, or `undefined` when it gets one.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-hanging-question-with-no-answer-says-why}
 */
export function whyNoHang(q: HangQuestion): NoHang | undefined {
  if (!positive(q.height)) return "height";
  const frame = hangPlace(q);
  if (!frame) return "furniture";
  if (frame.y < -EPSILON) return "floor";
  if (!Number.isFinite(q.ceiling) || frame.y + frame.h > q.ceiling + EPSILON) return "ceiling";
  return undefined;
}

/**
 * One hung frame with its nails and the room under the ceiling; `undefined` exactly when
 * `whyNoHang` gives a reason.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-frame-on-an-open-wall-hangs-with-its-centre-57-inches-from-the-floor}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-hung-frames-nails-are-given-as-heights-above-the-floor}
 * {@link openspec/specs/size-engine/spec.md#requirement-a-hung-frame-with-no-nail-keeps-its-place-and-says-why}
 */
export function hangFrame(q: HangQuestion): Hung | undefined {
  const frame = hangPlace(q);
  if (!frame || whyNoHang(q)) return undefined;
  // hangerProblem compares the inset with half the width, so a missing width needs its own reason.
  const dropProblem = hangerProblem(frame, { kind: "one", drop: q.hanger.drop });
  const noNail =
    q.hanger.kind === "two" && !dropProblem && !positive(q.width)
      ? "no-width"
      : hangerProblem(frame, q.hanger);
  const nails = noNail
    ? []
    : nailMarks(frame, q.hanger).map((m) => ({
        ring: m.ring,
        height: m.point.y,
        across: m.point.x,
      }));
  // A top within EPSILON above the ceiling passes whyNoHang; clamp so it reads 0, not -0.
  const clear = Math.max(0, q.ceiling - (frame.y + frame.h));
  return {
    frame,
    centre: frame.y + frame.h / 2,
    nails,
    noNail,
    clear,
    tight: clear < CEILING_CLEAR - EPSILON,
  };
}

/**
 * When and against what the hanging rules were checked (see the change's `verification.md`).
 * {@link openspec/specs/size-engine/spec.md#requirement-the-hanging-rules-say-when-and-against-what-they-were-checked}
 */
export const HANGING_CHECK = {
  date: "2026-12-06",
  sources: [
    {
      name: "Purdue Rueff Galleries hanging guide",
      url: "https://cla.purdue.edu/RueffGalleries/Forms/HangingGuide.pdf",
    },
    {
      name: "Framebridge, the right height to hang a frame",
      url: "https://www.framebridge.com/blogs/how-to-s/what-is-the-right-height-to-hang-a-frame",
    },
    {
      name: "Apartment Therapy, the 57 inch rule",
      url: "https://www.apartmenttherapy.com/how-to-hang-artwork-properly-57-inches-from-the-floor-6174",
    },
    {
      name: "Living Etc, how high to hang art",
      url: "https://www.livingetc.com/us/advice/how-high-to-hang-art",
    },
    {
      name: "Abrams Artists, how high above a couch to hang art",
      url: "https://abramsartists.com/how-high-above-couch-to-hang-art/",
    },
    {
      name: "DG Floors, how high to hang art above a couch",
      url: "https://dgfloors.com/how-high-to-hang-art-above-couch/",
    },
    { name: "Seatup, sofa dimensions", url: "https://seatup.com/blog/?p=24084" },
    { name: "LivingCozy, sofa sizes", url: "https://livingcozy.com/blog/sofa-sizes" },
    {
      name: "Bob Vila, standard ceiling height",
      url: "https://www.bobvila.com/articles/standard-ceiling-height/",
    },
    {
      name: "Angi, average ceiling height",
      url: "https://www.angi.com/articles/height-of-average-ceiling.htm",
    },
  ],
} as const;
