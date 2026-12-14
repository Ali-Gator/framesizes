import {
  type Art,
  PHOTO_CHECK,
  PHOTO_PRINTS,
  type PhotoGroup,
  type PhotoPrint,
  photoCrop,
  pixelSize,
  type Size,
  writeSize,
} from "@framesizes/sizes";

import type { Note, Photo } from "./state";

/*
 * Every sentence and label the widget and the page's two tables show, from the engine's numbers.
 * One whole-percent rule for the tiles, the chips and the readout, so they never disagree.
 */

/** A chart size by id. */
export function printOf(id: string): PhotoPrint {
  const p = PHOTO_PRINTS.find((x) => x.id === id);
  if (!p) throw new Error(`${id} is not a photo print size`);
  return p;
}

/** The four tiles, in order. */
export const TILES = ["wallet", "4x6", "5x7", "8x10"] as const;

/** A cut (0..1) in whole percent; the epsilon keeps exact halves from rounding down. */
export const wholePct = (cut: number) => Math.round(cut * 100 + 1e-9);
/** A cut (0..1) as a percent to one decimal, a trailing .0 dropped: `11.1%`, `30%`. */
export const tenthPct = (cut: number) => `${String(Math.round(cut * 1000 + 1e-9) / 10)}%`;

/** A chip's or tile's name: `Wallet`, `4×6`, `8.5×11`. */
export const chipLabel = (p: PhotoPrint) => (p.id === "wallet" ? "Wallet" : p.id.replace("x", "×"));
/** How a screen reader says it: `Wallet`, `4 by 6`. */
const spoken = (p: PhotoPrint) => chipLabel(p).replace("×", " by ");
/** The readout's name: `4x6`, `A wallet print`. */
const prose = (p: PhotoPrint) => (p.id === "wallet" ? "A wallet print" : p.id);

/** Two short sides of one long cut-off pair, in the cut's axis. */
const SIDES = { x: ["left", "right"], y: ["top", "bottom"] } as const;

/** A position in percent of the photo box, three decimals at most: `5.556%`, `0%`. */
const pc = (part: number, whole: number) => `${Number(((part / whole) * 100).toFixed(3))}%`;

export interface CropView {
  print: PhotoPrint;
  /** The print turned to the photo. */
  turned: Size;
  pct: number;
  /** Nothing cut, so nothing to move. A cut under half a percent still moves. */
  still: boolean;
  axis: "x" | "y" | undefined;
  /** The kept part in whole pixels and what is cut off each side; the three add up to the side. */
  keptW: number;
  keptH: number;
  before: number;
  after: number;
  /** The kept outline's place in the photo box. */
  box: { left: string; top: string; width: string; height: string };
}

/**
 * The crop of one size, in whole pixels: the kept side and the first cut-off side rounded, the
 * second the rest, so they add up (8.5x11 on the sample: 59 + 3913 + 60 = 4032).
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-readout-gives-the-large-sizes-cut-and-kept-pixels}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-prints-turn-to-the-photo}
 */
export function cropView(photo: Art, id: string, focus = 0.5): CropView {
  const print = printOf(id);
  const crop = photoCrop(photo, print, focus);
  if (!crop) throw new Error(`no crop of ${photo.width} × ${photo.height} at ${id}`);
  const { kept } = crop;
  const W = photo.width;
  const H = photo.height;
  const pct = wholePct(crop.cut);
  const axis = kept.w < W - 1e-9 ? "x" : kept.h < H - 1e-9 ? "y" : undefined;
  let keptW = W;
  let keptH = H;
  let before = 0;
  let after = 0;
  // Kept side and offset may both end in .5 and round up together: clamp so no side goes below 0.
  if (axis === "x") {
    keptW = Math.round(kept.w);
    before = Math.min(Math.round(kept.x), W - keptW);
    after = W - keptW - before;
  } else if (axis === "y") {
    keptH = Math.round(kept.h);
    before = Math.min(Math.round(kept.y), H - keptH);
    after = H - keptH - before;
  }
  return {
    print,
    turned: crop.print,
    pct,
    still: !axis,
    axis,
    keptW,
    keptH,
    before,
    after,
    box: { left: pc(kept.x, W), top: pc(kept.y, H), width: pc(kept.w, W), height: pc(kept.h, H) },
  };
}

/**
 * A tile's cut and accessible name.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-each-tile-shows-its-sizes-cut-and-opens-it-large}
 */
export function tileText(photo: Art, id: string) {
  const { print, pct } = cropView(photo, id);
  return {
    name: chipLabel(print),
    cut: pct === 0 ? "Nothing cut" : `${pct}% cut`,
    label: `${spoken(print)}: ${pct === 0 ? "cuts nothing from this photo" : `cuts ${pct}% of this photo`}. Show it large.`,
  };
}

/**
 * A chip's name and cut at the centre.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-chip-row-offers-every-size-with-its-cut}
 */
export function chipText(photo: Art, id: string) {
  const { print, pct } = cropView(photo, id);
  return { name: chipLabel(print), cut: `${pct}% cut` };
}

/** What a pill on a cut strip says, and where it sits; none on a strip under 4.5% of its side. */
export interface Pill {
  text: string;
  left: string;
  top: string;
}

/**
 * The readout of the size shown large, both units of its length, and the outline's name.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-readout-gives-the-large-sizes-cut-and-kept-pixels}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-lengths-follow-the-unit-and-pixels-do-not}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-kept-part-moves-for-one-size-at-a-time}
 */
export function readout(photo: Art, id: string, focus = 0.5) {
  const v = cropView(photo, id, focus);
  const { print, turned, pct, axis } = v;
  const W = photo.width;
  const H = photo.height;
  const orient = print.w === print.h ? "square" : turned.w > turned.h ? "landscape" : "upright";
  const px = pixelSize(turned, 300);
  const sides = axis ? SIDES[axis] : undefined;
  const name = prose(print);
  const centred = cropView(photo, id);
  const side = axis === "x" ? W : H;
  const pill = (n: number, at: number): Pill | undefined =>
    axis && n / side >= 0.045
      ? {
          text: `${n} px`,
          left: axis === "x" ? pc(at, W) : "50%",
          top: axis === "x" ? "50%" : pc(at, H),
        }
      : undefined;
  return {
    view: v,
    title: `${name}${print.id === "wallet" ? "" : " print"}, ${orient}`,
    dims: { in: writeSize(turned, "in"), cm: writeSize(turned, "cm") },
    pixels: px ? `${px.w} × ${px.h} px at 300 DPI` : "",
    cut: !sides
      ? `${name} cuts nothing from this photo.`
      : `${name} cuts ${pct === 0 ? "under 1%" : `${pct}%`} of this photo, from the ${sides[0]} and ${sides[1]}.`,
    kept: !sides
      ? `It prints the whole photo, ${W} × ${H} px.`
      : `It prints ${v.keptW} × ${v.keptH} px of the photo’s ${W} × ${H} px: ${v.before} px off the ${sides[0]}, ${v.after} px off the ${sides[1]}.`,
    hint: v.still
      ? "Nothing to move: the photo already has this shape."
      : `Drag the outline, or use the arrow keys, to choose what stays. Only ${print.id === "wallet" ? "the wallet" : print.id} moves.`,
    label: `The part of the photo the ${print.id === "wallet" ? "wallet" : spoken(print)} print keeps. ${v.still ? "Nothing is cut." : "Arrow keys move it."}`,
    moved: !v.still && v.before !== centred.before,
    pills: [pill(v.before, v.before / 2), pill(v.after, side - v.after / 2)].filter(
      (p): p is Pill => !!p,
    ),
  };
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const SHAPE_NOTES: Record<string, string> = {
  "4:3": "the shape of a phone photo",
  "3:4": "a phone photo held upright",
  "3:2": "the shape of a camera photo",
  "2:3": "a camera photo held upright",
  "1:1": "square",
  "16:9": "the shape of a video frame",
};

/** A photo's shape in the lowest whole numbers, or `1.33:1` when those run past 50. */
export function photoShape({ width, height }: Art): string {
  const d = gcd(width, height);
  return Math.max(width, height) / d > 50
    ? `${(width / height).toFixed(2)}:1`
    : `${width / d}:${height / d}`;
}

/**
 * The line naming the photo every size crops.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-an-uploaded-photo-replaces-the-sample-everywhere}
 */
export function photoLine(photo: Photo) {
  const shape = photoShape(photo);
  const note = SHAPE_NOTES[shape];
  return {
    title: photo.sample ? "Sample photo" : `Your photo${photo.name ? ` · ${photo.name}` : ""}`,
    sub: `${photo.width} × ${photo.height} px · ${shape}${note ? `, ${note}` : ""}`,
  };
}

/** The large picture's alt: the sample's drawing, or the visitor's photo. */
export const photoAlt = (photo: Photo) =>
  photo.sample ? "Sample photo: green hills above a lake with a red sailboat" : "Your photo";

/**
 * The live region's text for a note.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-an-uploaded-photo-replaces-the-sample-everywhere}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-a-file-that-cannot-be-used-leaves-the-photo-as-it-was}
 */
export function noteText(note: Note): string {
  switch (note) {
    case "opened":
      return "Your photo is in. Each size shows what it cuts from it.";
    case "replaced":
      return "New photo. Every size shows its new crop.";
    case "back":
      return "The sample photo is back.";
    case "notimg":
      return "This file is not an image. Choose a JPEG or a PNG.";
    case "decode":
      return "Your browser cannot open this file. Try a JPEG or a PNG.";
  }
}
export const isError = (note: Note) => note === "notimg" || note === "decode";
export const ERROR_SUB = "The last photo stays.";
export const OPENING = "Opening your photo…";
/** {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-visitors-photo-stays-on-the-device} */
export const PRIVACY = "JPEG or PNG. Your photo stays on your device.";

const GROUP_NAMES: Record<PhotoGroup, string> = {
  small: "Small prints",
  enlargement: "Enlargements",
  square: "Square prints",
};

/** A chart row: a group's name with no cells, or a size with its six cells. */
export type ChartRow =
  | { id: string; group: string }
  | { id: string; group?: undefined; label: string; cells: readonly string[] };

/**
 * The chart: each size upright, a group row before each group's first size.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-chart-lists-every-photo-print-size}
 */
export function chartRows(): ChartRow[] {
  const rows: ChartRow[] = [];
  let last: PhotoGroup | undefined;
  for (const p of PHOTO_PRINTS) {
    if (p.group !== last) rows.push({ id: `group-${p.group}`, group: GROUP_NAMES[p.group] });
    last = p.group;
    const px = pixelSize(p, 300);
    rows.push({
      id: p.id,
      label: chipLabel(p),
      cells: [
        writeSize(p, "in"),
        writeSize(p, "cm"),
        px ? `${px.w} × ${px.h}` : "",
        p.shape,
        p.use,
      ],
    });
  }
  return rows;
}

/** The four photos the cut table compares, by their column names. */
export const CUT_PHOTOS: readonly { label: string; photo: Art }[] = [
  { label: "Phone 4:3", photo: { width: 4032, height: 3024 } },
  { label: "Camera 3:2", photo: { width: 6000, height: 4000 } },
  { label: "Wide 16:9", photo: { width: 1920, height: 1080 } },
  { label: "Square 1:1", photo: { width: 3024, height: 3024 } },
];

/**
 * The cut table: one row per print shape in chart order, naming its sizes, with the share it cuts
 * of each of the four photos.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-shape-section-shows-what-each-print-shape-cuts}
 */
export function cutRows(): { id: string; label: string; cells: readonly string[] }[] {
  const shapes = new Map<string, PhotoPrint[]>();
  for (const p of PHOTO_PRINTS) shapes.set(p.shape, [...(shapes.get(p.shape) ?? []), p]);
  return [...shapes].map(([shape, prints]) => {
    const first = prints[0] as PhotoPrint;
    return {
      id: shape,
      label: shape === "1:1" ? "Any square size" : prints.map(chipLabel).join(", "),
      cells: CUT_PHOTOS.map(({ photo }) => tenthPct(photoCrop(photo, first)?.cut ?? 0)),
    };
  });
}

/** The month the chart was checked: "December 2026". */
export const CHECKED = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${PHOTO_CHECK.date}T00:00:00Z`));
