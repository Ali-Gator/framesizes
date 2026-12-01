import {
  ABOVE_SOFA,
  CENTRE_LINE,
  type ChartPoster,
  comparePosters,
  DOOR,
  feetAndInches,
  inEighths,
  oneDecimal,
  PERSON_HEIGHT,
  pixelSize,
  posterScene,
  REFERENCES,
  type ReferenceId,
  type Size,
  SOFA,
  toCm,
  toWholeCm,
  type Unit,
  WALL_HEIGHT,
  writeActual,
  writeSize,
} from "@framesizes/sizes";

import { chartPoster, MAX_PICKS, type Note, turned } from "./state";

/*
 * Every sentence the P1 widget shows, from the size engine. A function that takes a unit is called
 * once per unit, so the server HTML holds both and the header's unit shows one.
 */

/** Both units of one text. */
export interface Both {
  in: string;
  cm: string;
}
const both = (write: (unit: Unit) => string): Both => ({ in: write("in"), cm: write("cm") });

const isA = (p: ChartPoster) => p.group === "a-series";
const mmOf = (inches: number) => Math.round(inches * 25.4);
const area = ({ w, h }: Size) => w * h;
/** Smallest area first. */
export const bySize = <T extends Size>(posters: readonly T[]): T[] =>
  [...posters].sort((p, q) => area(p) - area(q));
/** "a", "a and b", "a, b and c". */
const and = (names: readonly string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? "");

/**
 * A poster's name as it faces: `24x36`, `36x24`, `A2`.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-landscape-turns-every-pick}
 */
export const posterName = (p: ChartPoster) => (isA(p) ? p.id : `${p.w}x${p.h}`);

/** The list's title: an A-series size with its millimetres, `A2 (420 × 594 mm)`. */
export const posterTitle = (p: ChartPoster) =>
  isA(p) ? `${p.id} (${mmOf(p.w)} × ${mmOf(p.h)} mm)` : posterName(p);

/**
 * A chip's name and the size under it: `18×24` over `46×61 cm`, `A2` over `420×594 mm`.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-chips-name-each-poster-in-both-units}
 */
export function chipText(p: ChartPoster): { name: string; sub: string } {
  if (isA(p)) return { name: p.id, sub: `${mmOf(p.w)}×${mmOf(p.h)} mm` };
  return { name: `${p.w}×${p.h}`, sub: `${toWholeCm(p.w)}×${toWholeCm(p.h)} cm` };
}

/** A size in a unit: `18 × 24 in`, `45.7 × 61 cm`; an A-series size `16.5 × 23.4 in`, `42 × 59.4 cm`. */
export const sizeText = (p: ChartPoster, unit: Unit) =>
  isA(p) && unit === "in" ? writeActual(p, "in") : writeSize(p, unit);

/** Whole pixels at 300 DPI, no unit: `5400 × 7200`. */
export function pixels(p: Size): string {
  const px = pixelSize(p, 300);
  if (!px) throw new Error("a chart poster has a pixel size");
  return `${px.w} × ${px.h}`;
}

/** A wall length: inches to one decimal, a trailing .0 dropped, or cm to one decimal. */
const wallLen = (inches: number, unit: Unit) =>
  unit === "cm" ? `${toCm(inches)} cm` : `${oneDecimal(inches)} in`;

/** A difference: ⅛ in or 0.1 cm, and whether rounding changed it. */
function diff(d: number, unit: Unit): { text: string; zero: boolean; rounded: boolean } {
  const a = Math.abs(d);
  const r = unit === "cm" ? toCm(a) : Math.round(a * 8) / 8;
  const exact = unit === "cm" ? a * 2.54 : a;
  return {
    text: unit === "cm" ? `${r} cm` : `${inEighths(a)} in`,
    zero: r === 0,
    rounded: Math.abs(r - exact) > 1e-6,
  };
}

/**
 * One line per pick after the smallest: its area as a multiple, then its width and height
 * difference. None for one pick.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-each-pick-after-the-smallest-says-how-much-bigger-it-is}
 */
export function comparison(posters: readonly ChartPoster[], unit: Unit): string[] {
  const compared = comparePosters(posters);
  if (!compared) return [];
  const [base, ...rest] = compared;
  if (!base) return [];
  return rest.map((p) => {
    const w = diff(p.wider, unit);
    const h = diff(p.taller, unit);
    const ws = w.zero ? "the same width" : `${w.text} ${p.wider > 0 ? "wider" : "narrower"}`;
    const hs = h.zero ? "the same height" : `${h.text} ${p.taller > 0 ? "taller" : "shorter"}`;
    const about = w.rounded || h.rounded ? "about " : "";
    const head =
      p.times === 1
        ? `${posterName(p)} is almost the same area as ${posterName(base)}`
        : `${posterName(p)} is ${p.times} times the area of ${posterName(base)}`;
    return `${head}: ${about}${ws}, ${hs}.`;
  });
}

/**
 * Where the picks sit on the wall: tops above the sofa, or each one's span next to a person or a
 * door, largest first.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-picks-hang-on-one-wall-at-true-scale}
 */
export function wallLine(posters: readonly ChartPoster[], reference: ReferenceId, unit: Unit) {
  const hung = posterScene(posters, reference);
  if (!hung) throw new Error("one to three posters hang on the wall");
  const L = (x: number) => wallLen(x, unit);
  if (REFERENCES[reference].centred) {
    const spans = hung.map(
      (p) => `${posterName(p)} runs from ${L(p.rect.y)} to ${L(p.rect.y + p.rect.h)}`,
    );
    // The centre height as the caption writes it: whole cm.
    const centre = unit === "cm" ? `${toWholeCm(CENTRE_LINE)} cm` : L(CENTRE_LINE);
    return `Every centre is ${centre} from the floor. ${spans.join(", ")}.`;
  }
  const bottom = `Above the sofa, every bottom edge is ${L(hung[0]?.rect.y ?? 0)} from the floor.`;
  const top = (p: (typeof hung)[number]) => L(p.rect.y + p.rect.h);
  const [only] = hung;
  if (hung.length === 1 && only) return `${bottom} The top is at ${top(only)}.`;
  return `${bottom} Tops: ${hung.map((p) => `${posterName(p)} at ${top(p)}`).join(", ")}.`;
}

/**
 * The drawing's caption: the reference, the wall, no frames.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-picks-hang-on-one-wall-at-true-scale}
 */
export function caption(reference: ReferenceId, unit: Unit): string {
  const len = (x: number) => (unit === "cm" ? `${toWholeCm(x)} cm` : `${x} in`);
  const tall = (x: number) => (unit === "cm" ? `${toWholeCm(x)} cm` : feetAndInches(x));
  const wall =
    unit === "cm"
      ? `Wall ${toWholeCm(WALL_HEIGHT)} cm high.`
      : `Wall ${WALL_HEIGHT} in (${feetAndInches(WALL_HEIGHT)}) high.`;
  const where =
    reference === "sofa"
      ? `Bottom edges ${len(ABOVE_SOFA)} above a sofa ${len(SOFA.width)} wide.`
      : `Centred ${len(CENTRE_LINE)} from the floor, next to ${REFERENCES[reference].name} ${tall(
          reference === "person" ? PERSON_HEIGHT : DOOR.height,
        )} tall.`;
  return `${where} ${wall} Posters drawn without frames.`;
}

/**
 * The drawing's accessible name, smallest first.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-picks-hang-on-one-wall-at-true-scale}
 */
export function drawingLabel(posters: readonly ChartPoster[], reference: ReferenceId): string {
  const names = bySize(posters).map(posterName);
  const where =
    reference === "sofa"
      ? `above ${REFERENCES.sofa.name}`
      : `next to ${REFERENCES[reference].name}`;
  return `${and(names)} ${names.length > 1 ? "posters" : "poster"} at true scale ${where}`;
}

/** One row of "Your sizes". */
export interface ListRow {
  id: string;
  title: string;
  size: Both;
  pixels: string;
  use: string;
}

/**
 * "Your sizes": every pick, smallest first.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-list-gives-each-picks-size-pixels-and-use}
 */
export const listRows = (posters: readonly ChartPoster[]): ListRow[] =>
  bySize(posters).map((p) => ({
    id: p.id,
    title: posterTitle(p),
    size: both((u) => sizeText(p, u)),
    pixels: `${pixels(p)} px`,
    use: p.use,
  }));

export const HINT = "Tap up to three sizes. Tap a picked size to take it off.";
export const DPI_NOTE =
  "Large posters seen from a few feet away print well at 150 DPI, half these pixels.";
export const count = (n: number) => `${n} of ${MAX_PICKS} picked`;

/**
 * The note after a fourth tap or a tap on the last pick, names as they face.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-one-to-three-sizes-are-picked}
 */
export function noteText(note: Note, landscape: boolean): string {
  const name = (id: string) => posterName(turned(chartPoster(id), landscape));
  if (note.kind === "replaced")
    return `Compare up to three sizes. ${name(note.out)} came off to make room for ${name(note.in)}.`;
  return `One size always stays on the wall. Pick another size first, then take ${name(note.id)} off.`;
}

/** Every line the answer column shows, in both units. */
export function answer(posters: readonly ChartPoster[], reference: ReferenceId) {
  const cin = comparison(posters, "in");
  const ccm = comparison(posters, "cm");
  return {
    list: listRows(posters),
    comparison: cin.map((line, i) => ({ in: line, cm: ccm[i] ?? line })),
    wall: both((u) => wallLine(posters, reference, u)),
    caption: both((u) => caption(reference, u)),
    label: drawingLabel(posters, reference),
  };
}
