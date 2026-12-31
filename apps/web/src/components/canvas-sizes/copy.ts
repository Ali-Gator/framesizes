import {
  ABOVE_SOFA,
  CANVAS_DEPTHS,
  CANVAS_GROUPS,
  type CanvasSize,
  CENTRE_LINE,
  DOOR,
  feetAndInches,
  FRENCH_SERIES,
  type FrenchFormat,
  type FrenchSeries,
  inEighths,
  oneDecimal,
  PERSON_HEIGHT,
  pixelSize,
  REFERENCES,
  type ReferenceId,
  type Size,
  SOFA,
  toCm,
  toWholeCm,
  type Unit,
  WALL_HEIGHT,
  wrapFile,
  writeActual,
  writeSize,
} from "@framesizes/sizes";

import { type Depth, format, type Orientation, seriesOf, type View } from "./state";

/*
 * Every sentence the C1 widget shows, from the size engine. Text that depends on the unit comes in
 * both, so the server HTML holds both and the header's unit shows one.
 */

/** Both units of one text. */
export interface Both {
  in: string;
  cm: string;
}
const both = (write: (unit: Unit) => string): Both => ({ in: write("in"), cm: write("cm") });

/** A length on the wall: one decimal, a trailing .0 dropped. */
export const len = (inches: number): Both => ({
  in: `${oneDecimal(inches)} in`,
  cm: `${toCm(inches)} cm`,
});
/** A depth or a thickness: `1½ in`, `3.8 cm`. */
export const thick = (inches: number): Both => ({
  in: `${inEighths(inches)} in`,
  cm: `${toCm(inches)} cm`,
});
const whole = (inches: number, unit: Unit) =>
  unit === "cm" ? `${toWholeCm(inches)} cm` : `${inches} in`;

const isFormat = (item: CanvasSize | FrenchFormat): item is FrenchFormat => "series" in item;
export const turned = <T extends Size>(size: T, to: Orientation): T =>
  to === "portrait" ? size : { ...size, w: size.h, h: size.w };

/** A size of the page: French formats are whole centimetres, so their inches take one decimal. */
export const sizeText = (size: Size, french: boolean): Both => ({
  in: french ? writeActual(size, "in") : writeSize(size, "in"),
  cm: writeSize(size, "cm"),
});

/** `24×36` over `61×91 cm`. */
export const chipText = (c: CanvasSize) => ({
  name: c.id.replace("x", "×"),
  sub: `${toWholeCm(c.w)}×${toWholeCm(c.h)} cm`,
});

/** `Landscape (Paysage)`; Figure and Marine are the same word in French. */
export function seriesName(id: FrenchSeries) {
  const { label, french } = seriesOf(id);
  return label === french ? label : `${label} (${french})`;
}

/** A French format's centimetres, the way its series usually hangs: `55 × 38 cm`. */
export const usualCm = (f: FrenchFormat) =>
  writeSize(turned(f, seriesOf(f.series).orientation), "cm");

/** The canvas's title in the result, its name whichever way it hangs. */
export const title = (v: View) => `${v.item.id} canvas`;

/** The front as it hangs. */
export const front = (v: View) => sizeText({ w: v.rect.w, h: v.rect.h }, isFormat(v.item));

const SOLD = { both: "Canvas prints and blank canvas", prints: "Canvas prints only" };

function hangs(v: View, reference: ReferenceId): Both {
  const top = len(v.rect.y + v.rect.h);
  const [from, at] = REFERENCES[reference].centred
    ? ["Centre", len(CENTRE_LINE)]
    : ["Bottom", len(v.rect.y)];
  return both((u) => `${from} ${at[u]} from the floor, top ${top[u]}`);
}

/**
 * The facts under the size, label and text.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-widget-opens-on-a-24x36-canvas-above-the-sofa}
 */
export function facts(v: View, reference: ReferenceId): { label: string; text: Both }[] {
  const same = (s: string): Both => ({ in: s, cm: s });
  const { item } = v;
  const own = isFormat(item)
    ? [
        { label: "Series", text: same(`${seriesName(item.series)}, No. ${item.number}`) },
        { label: "Suits", text: same(seriesOf(item.series).use) },
      ]
    : [
        { label: "Sold for", text: same(SOLD[item.sold]) },
        {
          label: "Suits",
          text: same(CANVAS_GROUPS.find((g) => g.id === item.group)?.use ?? ""),
        },
      ];
  return [...own, { label: "Hangs", text: hangs(v, reference) }];
}

const place = (reference: ReferenceId) =>
  `${REFERENCES[reference].centred ? "next to" : "above"} ${REFERENCES[reference].name}`;

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-what-stands-next-to-the-canvas} */
export const drawingLabel = (v: View, reference: ReferenceId) =>
  `${title(v)} at true scale ${place(reference)}`;

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-caption-says-the-scale} */
export function caption(reference: ReferenceId): Both {
  return both((u) => {
    const tall = (x: number) => (u === "cm" ? whole(x, u) : feetAndInches(x));
    const where = {
      sofa: `${whole(ABOVE_SOFA, u)} above a sofa ${whole(SOFA.width, u)} wide.`,
      person: `Next to a person ${tall(PERSON_HEIGHT)} tall.`,
      door: `Next to a door ${tall(DOOR.height)} tall.`,
    }[reference];
    return `${where} Wall ${whole(WALL_HEIGHT, u)} high.`;
  });
}
export const TURN_HINT = "Tap the canvas to turn it.";
export const SQUARE = "A square looks the same either way.";

/**
 * Why "Portrait" is off; the size as it is sold, upright.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-a-canvas-too-tall-above-the-sofa-is-shown-on-its-side}
 */
export function tooTallText({ item, note }: View): Both {
  const name = isFormat(item) ? { in: item.id, cm: item.id } : sizeText(item, false);
  const end = note === "forced" ? ", so it is shown on its side." : ".";
  return both((u) => `${name[u]} is too tall above a sofa upright${end}`);
}

/** `8400 × 12000 px at 300 DPI` without its unit. */
export function pixels(size: Size) {
  const px = pixelSize(size, 300);
  if (!px) throw new Error("a print file has a pixel size");
  return `${px.w} × ${px.h}`;
}

/**
 * The print file of a front at a depth: its size, pixels, and what it adds on every side.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-widget-gives-the-print-file-for-the-depth}
 */
export function printFile(size: Size, depth: Depth) {
  const wrap = wrapFile(size, depth);
  if (!wrap) throw new Error("a canvas on the page has a print file");
  return {
    size: sizeText(wrap.file, false),
    pixels: pixels(wrap.file),
    side: thick(wrap.side),
  };
}

export const depthUse = (depth: Depth) =>
  `${CANVAS_DEPTHS.find((d) => d.depth === depth)?.use ?? ""}.`;

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-depth-drawing} */
export const cornerLabel = (depth: Depth, canvas = "a canvas") =>
  `Corner of ${canvas} with an edge ${thick(depth).in} (${thick(depth).cm}) deep. The picture runs around the edge.`;

/**
 * One number in the three series, each the way it usually hangs.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-one-number-is-compared-across-the-three-series}
 */
export const threeSeries = (number: number) =>
  FRENCH_SERIES.map((s) => {
    const f = format(`${number}${s.id}`);
    return {
      series: s.id,
      id: f.id,
      cm: usualCm(f),
      name: seriesName(s.id),
      shape: turned({ w: f.w, h: f.h }, s.orientation),
    };
  });
