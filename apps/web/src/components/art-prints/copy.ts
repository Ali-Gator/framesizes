import {
  type Art,
  ART_CHECK,
  ART_GROUPS,
  ART_PRINTS,
  type ArtFit,
  artFits,
  artFrames,
  type ArtGroup,
  type ArtPrint,
  inEighths,
  MAT_OVERLAP,
  type MattedFrame,
  oneDecimal,
  photoCrop,
  pixelSize,
  ratioName,
  type Size,
  toCm,
} from "@framesizes/sizes";

/*
 * Every sentence and label PH2's widget, chart, shape sections, cut section and questions show,
 * built from the engine's numbers, so a data change breaks a unit test rather than the page.
 */

/** Both units of one piece of text. */
export interface Both {
  in: string;
  cm: string;
}

/** An art print size by id, upright. */
export function artPrint(id: string): ArtPrint {
  const p = ART_PRINTS.find((x) => x.id === id);
  if (!p) throw new Error(`${id} is not an art print size`);
  return p;
}

const iso = (p: { group: ArtGroup }) => p.group === "iso";

/** One side in inches: whole or half inches, A sizes to one decimal. */
const side = (p: ArtPrint, n: number) => (iso(p) ? oneDecimal(n) : String(n));

/**
 * A size, as turned, in both units: `8 × 12 in` / `20.3 × 30.5 cm`, `8.3 × 11.7 in` / `21 × 29.7 cm`.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-lengths-follow-the-unit-and-pixels-do-not}
 */
export function dims(p: ArtPrint): Both {
  return {
    in: `${side(p, p.w)} × ${side(p, p.h)} in`,
    cm: `${toCm(p.w)} × ${toCm(p.h)} cm`,
  };
}

/** Pixels at 300 DPI: `2400 × 3600`. */
export function pixels(p: Size): string {
  const s = pixelSize(p, 300);
  if (!s) throw new Error("a size with no pixels");
  return `${s.w} × ${s.h}`;
}

/** A cut (0..1) to one decimal, a trailing zero kept: `1.0%`, `13.1%`. */
export const pct = (cut: number) => `${(Math.round(cut * 1000 + 1e-9) / 10).toFixed(1)}%`;
/** Whether a cut shows as at least 0.1%. */
const shows = (cut: number) => Math.round(cut * 1000 + 1e-9) >= 1;

/** The share of an artwork a print cuts, the print turned to it. */
export function cutOn(art: Art, id: string): number {
  const c = photoCrop(art, artPrint(id));
  if (!c) throw new Error(`no cut of ${id}`);
  return c.cut;
}

/** The frame of a size's own size: `12x18 frame`, `A4 frame`, or none. */
export function ownFrame(p: ArtPrint): string {
  return artFrames(p)?.own ? `${p.id} frame` : "No ready-made frame";
}

export const ORIENTATION = {
  portrait: { line: "Portrait", phone: "Portrait artwork, upright sizes." },
  landscape: {
    line: "Landscape: sizes turn to match",
    phone: "Landscape artwork: sizes turn to match.",
  },
  square: { line: "Square", phone: "Square artwork, upright sizes." },
} as const;

const orientation = ({ width, height }: Art) =>
  width === height
    ? ORIENTATION.square
    : width > height
      ? ORIENTATION.landscape
      : ORIENTATION.portrait;

const sizes = (n: number) => `${n} ${n === 1 ? "size" : "sizes"}`;

/** One row of the lists. */
export interface Row {
  id: string;
  /** The size turned to the artwork. */
  print: ArtPrint;
  /** "landscape", the cut, both, or "". */
  sub: string;
  dims: Both;
  px: string;
  frame: string;
  own: boolean;
}

function row({ print, cut }: ArtFit, kind: "fit" | "other", landscape: boolean): Row {
  const sub = [
    landscape && print.w !== print.h ? "landscape" : "",
    kind === "other" || shows(cut) ? `cuts ${pct(cut)}` : "",
  ]
    .filter(Boolean)
    .join(", ");
  const own = !!artFrames(print)?.own;
  return {
    id: print.id,
    print,
    sub,
    dims: dims(print),
    px: `${pixels(print)} px`,
    frame: own ? `${print.id} frame` : "No ready-made frame",
    own,
  };
}

export interface Answer {
  ratio: string;
  orientation: string;
  phone: string;
  count: string;
  /** The phone's fits heading count: `6 sizes`. */
  fitCount: string;
  fits: Row[];
  /** The close rows, or the least-cut rows when nothing fits or comes close. */
  others: Row[];
  least: boolean;
  othersHead: string;
  othersSub: string;
  /** The line where the close rows would stand when nothing is close. */
  noneClose: boolean;
  noFit: string;
  drawn: ArtPrint[];
  drawingName: (highlighted: string) => string;
  caption: string;
}

export const NONE_CLOSE = "No size is close: the next shapes cut more than 3%.";
export const LEAST_SUB = "The sizes below cut the least.";
export const CUSTOM_PRINT =
  "Many print shops also print custom sizes cut to your file’s shape, and a custom frame or mat can follow it.";
export const EMPTY = "Enter both sides of your artwork to see the sizes that fit it.";
export const HINT = "Pixels, inches, cm or ratio numbers: only the shape counts.";
export const PHONE_HINT =
  "Tap a size for its frames. The fields take pixels, inches, cm or ratio numbers: only the shape counts.";

/**
 * Everything the widget shows for a usable artwork.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-widget-opens-on-23-portrait}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-shape-comes-from-a-chip-or-two-typed-sides}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-nothing-fits-names-the-sizes-that-cut-least}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-drawing-shows-the-listed-sizes-from-one-corner}
 */
export function answer(art: Art): Answer {
  const fits = artFits(art);
  const ratio = ratioName(art);
  if (!fits || !ratio) throw new Error(`no answer for ${art.width} × ${art.height}`);
  const landscape = art.width > art.height;
  const least = fits.closest.length > 0;
  const other = least ? fits.closest : fits.close;
  const o = orientation(art);
  const n = fits.fit.length;
  const drawn = (n ? fits.fit : other).map((f) => f.print);
  return {
    ratio,
    orientation: o.line,
    phone: o.phone,
    count: n ? `${sizes(n)} ${n === 1 ? "fits" : "fit"} without cropping` : "No standard size fits",
    fitCount: sizes(n),
    fits: fits.fit.map((f) => row(f, "fit", landscape)),
    others: other.map((f) => row(f, "other", landscape)),
    least,
    othersHead: least ? "Least cut" : "Close, with a small crop",
    othersSub: least ? "A strip comes off two sides" : "Up to 3% comes off two sides",
    noneClose: !least && fits.close.length === 0,
    noFit: `No standard size fits ${ratio}.`,
    drawn,
    drawingName: (h) =>
      `${n ? `Art print sizes that fit ${ratio}` : least ? `Least-cut art print sizes for ${ratio}` : `Art print sizes close to ${ratio}`}, drawn from one corner, ${h} highlighted`,
    caption: n
      ? `Every size that fits ${ratio} shares one corner and one diagonal: one file prints at all of them.`
      : least
        ? "These sizes have another shape, so each one cuts a strip off your artwork."
        : "These sizes have another shape, so each one cuts up to 3% off your artwork.",
  };
}

/** A frame named upright, short side first: `11x14` for a turned 14x11. */
const upright = ({ w, h }: Size) => `${Math.min(w, h)}x${Math.max(w, h)}`;
const len = (x: number): Both => ({ in: `${inEighths(x)} in`, cm: `${toCm(x)} cm` });

function border(side: number, top: number): Both {
  if (Math.abs(side - top) < 1 / 16) {
    const l = len(side);
    return { in: `${l.in} all round`, cm: `${l.cm} all round` };
  }
  const s = len(side);
  const t = len(top);
  return {
    in: `${s.in} at the sides, ${t.in} at the top and bottom`,
    cm: `${s.cm} at the sides, ${t.cm} at the top and bottom`,
  };
}

const same = (a: Size, b: Size) => Math.abs(a.w - b.w) < 1e-6 && Math.abs(a.h - b.h) < 1e-6;

/** The note on a pre-cut mat cut for another print: the axis it overlaps least, and by how much. */
function cutFor(p: ArtPrint, m: MattedFrame): Both {
  const across = (p.w - (m.print.w - 2 * MAT_OVERLAP)) / 2;
  const down = (p.h - (m.print.h - 2 * MAT_OVERLAP)) / 2;
  const x = Math.min(across, down);
  const where = across < down ? "at the sides" : "at the top and bottom";
  const by: Both = x < 1 / 8 ? { in: "under ⅛ in", cm: "under 3 mm" } : len(x);
  const head = `Mat cut for ${upright(m.print)}: it overlaps the ${p.id} by`;
  return { in: `${head} ${by.in} ${where}.`, cm: `${head} ${by.cm} ${where}.` };
}

export interface MatRow {
  frame: string;
  border: Both;
  preCut: boolean;
  note: Both;
}

export interface Frames {
  own: string | null;
  mats: MatRow[];
  custom: Both | null;
}

export const OWN_NOTE = "Takes the print as it is, no mat.";
export const NO_MAT = "No ready-made frame takes it with a mat.";

/**
 * The open panel of one listed size, turned to the artwork.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-an-open-size-names-the-frames-that-take-it}
 */
export function frames(p: ArtPrint): Frames {
  const f = artFrames(p);
  if (!f) throw new Error(`${p.id} has no frames`);
  const mats = f.matted.map((m): MatRow => {
    const text = m.preCut ? "Sold with a mat cut for this size." : "Mat cut to order.";
    return {
      frame: upright(m.frame),
      border: border(m.side, m.top),
      preCut: m.preCut,
      note: m.preCut && !same(m.print, p) ? cutFor(p, m) : { in: text, cm: text },
    };
  });
  const c = f.customFrame;
  return {
    own: f.own ? `${p.id} frame` : null,
    mats,
    custom: c
      ? {
          in: `A 2 in mat needs a ${oneDecimal(c.w)} × ${oneDecimal(c.h)} in frame, made to order.`,
          cm: `A ${toCm(2)} cm mat needs a ${toCm(c.w)} × ${toCm(c.h)} cm frame, made to order.`,
        }
      : null,
  };
}

/** A size in the drawing: every size listed is a major one. */
export const drawnSize = ({ id, w, h }: ArtPrint) => ({ id, w, h, major: true });

/** A chart row: a group's line with no cells, or a size with its four cells. */
export type ChartRow =
  | { id: string; group: string }
  | { id: string; group?: undefined; label: string; cells: readonly string[]; own: boolean };

const lower = (s: string) => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;

/** A group's line: `2:3 · camera photos and most printable art`. */
export function groupLine(id: ArtGroup): string {
  const g = ART_GROUPS.find((x) => x.id === id);
  if (!g) throw new Error(`${id} is not a group`);
  return `${g.label} · ${lower(g.use)}`;
}

/**
 * The chart: each size upright, a group row before each group's first size.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-chart-lists-every-art-print-size-by-shape}
 */
export function chartRows(): ChartRow[] {
  const rows: ChartRow[] = [];
  let last: ArtGroup | undefined;
  for (const p of ART_PRINTS) {
    if (p.group !== last) rows.push({ id: `group-${p.group}`, group: groupLine(p.group) });
    last = p.group;
    const d = dims(p);
    rows.push({
      id: p.id,
      label: p.id.replace("x", "×"),
      cells: [d.in, d.cm, pixels(p), ownFrame(p)],
      own: !!artFrames(p)?.own,
    });
  }
  return rows;
}

/** The sizes of one shape section, upright. */
export const groupSizes = (...groups: ArtGroup[]) =>
  ART_PRINTS.filter((p) => groups.includes(p.group));

/** The month the sizes were checked: "December 2026". */
export const CHECKED = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${ART_CHECK.date}T00:00:00Z`));

const R23 = { width: 2, height: 3 };
const R34 = { width: 3, height: 4 };
const R45 = { width: 4, height: 5 };
const A4 = artPrint("A4");
const A4_FILE = { width: A4.w, height: A4.h };

/**
 * The numbers the cut section, the shape sections and the questions name.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-cut-section-explains-without-cropping}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-questions-answer-with-numbers}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-each-shape-section-lists-its-sizes}
 */
export const FACTS = {
  cut11x14on45: pct(cutOn(R45, "11x14")),
  cutLetterOn34: pct(cutOn(R34, "8.5x11")),
  cutTabloidOn23: pct(cutOn(R23, "11x17")),
  cutA5onA4: pct(cutOn(A4_FILE, "A5")),
  cut8x10on23: pct(cutOn(R23, "8x10")),
  cut5x7onA4: `${Math.round(cutOn(A4_FILE, "5x7") * 100)}%`,
  px24x36: `${pixels(artPrint("24x36"))} px`,
  pxA4: `${pixels(A4)} px`,
  a5: dims(artPrint("A5")),
} as const;
