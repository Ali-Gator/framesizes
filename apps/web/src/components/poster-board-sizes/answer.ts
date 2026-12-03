import {
  type Board,
  type BoardKind,
  boardLayout,
  boardPanels,
  foldedSize,
  LAYOUT_DEFAULTS,
  oneDecimal,
  POSTER_BOARDS,
  printScale,
  type Sheet,
  toCm,
  type Unit,
  writeSize,
} from "@framesizes/sizes";

/*
 * Every sentence the P2 widget, its drawing, its printout and the page's cards and chart show, from
 * the size engine. A function that takes a unit is called once per unit, so the server HTML holds
 * both and the header's unit shows one.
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

export const DEFAULT_BOARD = "22x28";

/** A board on the chart by id. */
export function chartBoard(id: string): Board {
  const b = POSTER_BOARDS.find((x) => x.id === id);
  if (!b) throw new Error(`${id} is not on the poster board chart`);
  return b;
}

const tri = (b: Board) => b.kind === "tri-fold";
const KIND: Record<BoardKind, string> = {
  poster: "Poster board",
  foam: "Foam board",
  "tri-fold": "Tri-fold board",
};
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const TENS = ["ten", "eleven", "twelve"];
const word = (n: number) => WORDS[n] ?? TENS[n - 10] ?? String(n);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const QUARTERS = ["", "¼", "½", "¾"] as const;
/**
 * A length: inches to the quarter, `½ in`, `4½ in`, `12¾ in`; cm to one decimal, `1.3 cm`, `61 cm`.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-widget-follows-the-sites-unit}
 */
export function len(inches: number, unit: Unit): string {
  if (unit === "cm") return `${toCm(inches)} cm`;
  return `${quarters(inches)} in`;
}
/** Inches to the quarter, no unit: `½`, `4½`, `12¾`, `24`. */
export function quarters(inches: number): string {
  const q = Math.round(inches * 4);
  const whole = Math.floor(q / 4);
  const glyph = QUARTERS[q - whole * 4];
  return whole && glyph ? `${whole}${glyph}` : glyph || String(whole);
}

/**
 * A board's name: `22x28 poster board`, `24x36 foam board`, `48x36 tri-fold board`.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board}
 */
export const boardName = (b: Board) => `${b.w}x${b.h} ${KIND[b.kind].toLowerCase()}`;

/**
 * A chip: `22×28` over `Poster board`, `48×36 tri-fold` over `Tri-fold board`.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-chips-name-each-board-and-its-kind}
 */
export function chipText(b: Board): { name: string; sub: string } {
  return { name: `${b.w}×${b.h}${tri(b) ? " tri-fold" : ""}`, sub: KIND[b.kind] };
}
export const kindText = (b: Board) => KIND[b.kind];

/**
 * A board's size: `22 × 28 in`, a tri-fold `48 × 36 in open`.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board}
 */
export const sizeText = (b: Board, unit: Unit) => `${writeSize(b, unit)}${tri(b) ? " open" : ""}`;

type Form = "readout" | "table";

/**
 * Panels: `12 · 24 · 12 in`, `30.5 · 61 · 30.5 cm`; a flat board "One flat panel" or, in the table, "One".
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board}
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-chart-lists-every-board-in-inches-and-cm}
 */
export function panelsText(b: Board, unit: Unit, form: Form = "readout"): string {
  if (!tri(b)) return form === "table" ? "One" : "One flat panel";
  const widths = boardPanels(b).map((p) => (unit === "cm" ? toCm(p.w) : quarters(p.w)));
  return `${widths.join(" · ")} ${unit}`;
}
export const PANELS_NOTE = "A quarter, a half and a quarter of the width";

/**
 * Folded: `24 × 36 in`; a flat board "Does not fold" or, in the table, "—".
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board}
 */
export function foldedText(b: Board, unit: Unit, form: Form = "readout"): string {
  const folded = foldedSize(b);
  if (!folded) return form === "table" ? "—" : "Does not fold";
  return writeSize(folded, unit);
}

/** "Folded, the side panels meet in the middle: 24 × 36 in." */
export function foldedSentence(b: Board, unit: Unit): string {
  return `Folded, the side panels meet in the middle: ${foldedText(b, unit)}.`;
}

/** The board's layout grid; every chart board has one. */
export function layout(b: Board) {
  const l = boardLayout(b);
  if (!l) throw new Error(`${b.id} has no layout`);
  return l;
}

const sideways = (sheets: readonly Sheet[]) => sheets.some((s) => s.w > s.h);
const distinct = (xs: readonly number[]) => new Set(xs.map((x) => Math.round(x * 1e6))).size;
const grid = (sheets: readonly Sheet[]) => ({
  rows: distinct(sheets.map((s) => s.y)),
  cols: distinct(sheets.map((s) => s.x)),
});
const way = (sheets: readonly Sheet[]) => (sideways(sheets) ? "sideways" : "upright");

/**
 * Letter pages: `4 upright` with "Two rows of two"; a tri-fold `3 · 6 · 3 = 12` with "All upright" or
 * "Upright on the side panels, sideways in the centre". One page has no row line.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board}
 */
export function pagesText(b: Board): { count: string; note: string } {
  const { panels, count } = layout(b);
  if (!tri(b)) {
    const sheets = panels[0]?.sheets ?? [];
    const { rows, cols } = grid(sheets);
    return {
      count: `${count} ${way(sheets)}`,
      note: count > 1 ? `${cap(word(rows))} rows of ${word(cols)}` : "",
    };
  }
  const ways = panels.map((p) => way(p.sheets));
  const [side, centre] = [ways[0], ways[1]];
  return {
    count: `${panels.map((p) => p.sheets.length).join(" · ")} = ${count}`,
    note:
      side === centre
        ? `All ${centre}`
        : `${cap(side ?? "")} on the side panels, ${centre ?? ""} in the centre`,
  };
}

/**
 * The card's sentence on its Letter pages, in words.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-board-groups-describe-each-board}
 */
export function cardSentence(b: Board): string {
  const { panels, count } = layout(b);
  if (tri(b)) {
    const [side, centre] = [panels[0]?.sheets ?? [], panels[1]?.sheets ?? []];
    return `${cap(word(count))} Letter pages: ${word(side.length)} on each side panel and ${word(
      centre.length,
    )}${sideways(centre) && !sideways(side) ? " sideways" : ""} on the centre panel.`;
  }
  const sheets = panels[0]?.sheets ?? [];
  if (count === 1) return "It holds one Letter page under the title strip.";
  const { rows, cols } = grid(sheets);
  // Two rows read as two rows of two; longer grids name their columns and drop the strip.
  const rowsText = rows > 2 ? `${word(rows)} rows of ${word(cols)}` : `${word(rows)} rows`;
  const turned = sideways(sheets) ? ", turned sideways," : "";
  const under = rows > 2 ? "" : " under the title strip";
  return `It holds ${word(count)} Letter pages${turned} in ${rowsText}${under}.`;
}

/**
 * The drawing's accessible name: "22x28 poster board layout with 4 Letter pages, drawn to scale".
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-board-is-drawn-to-scale-with-its-layout-grid}
 */
export function drawingLabel(b: Board): string {
  const n = layout(b).count;
  return `${boardName(b)} layout with ${n} Letter ${n === 1 ? "page" : "pages"}, drawn to scale`;
}
export const foldedLabel = (b: Board) => `${boardName(b)} folded, drawn to scale`;

/** The top band kept for the title, inside which the strip is drawn. */
export const stripText = (unit: Unit) => `Top ${len(LAYOUT_DEFAULTS.title, unit)}`;
export const stripNote = (b: Board) =>
  tri(b) ? "Across the top of the centre panel" : "Across the top of the board";

/**
 * The drawing's caption.
 * {@link openspec/specs/poster-board-sizes/spec.md#scenario-centimetres}
 */
export function caption(unit: Unit): string {
  const { sheet, gap, margin } = LAYOUT_DEFAULTS;
  return `Drawn to scale. Letter pages are ${writeSize(sheet, unit)}, ${len(gap, unit)} apart and ${len(
    margin,
    unit,
  )} from every edge and fold line.`;
}

/** The board's print scale; every chart board has one. */
export function scale(b: Board) {
  const s = printScale(b);
  if (!s) throw new Error(`${b.id} has no print scale`);
  return s;
}
const pageWay = (b: Board) => (scale(b).page === "landscape" ? "sideways" : "upright");

/**
 * Everything the "Print" fact, the print hint and the printed page say.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-layout-prints-on-one-letter-page}
 */
export function printText(b: Board) {
  const { n, drawn } = scale(b);
  const w = pageWay(b);
  const { sheet, gap, title, margin } = LAYOUT_DEFAULTS;
  const ratio = (unit: Unit) => `1 ${unit} on the page = ${n} ${unit} on the board`;
  const drawnText = (unit: Unit) =>
    unit === "cm"
      ? `${toCm(drawn.w)} × ${toCm(drawn.h)} cm`
      : `${oneDecimal(drawn.w)} × ${oneDecimal(drawn.h)} in`;
  return {
    scale: `1:${n}`,
    page: `${cap(w)} Letter page`,
    hint: both(
      (u) => `One Letter page, ${w}: ${ratio(u)}. Every dimension and a scale bar are on it.`,
    ),
    title: `framesizes.app · ${boardName(b)}${tri(b) ? ", open" : ""}`,
    header: both((u) => `1 ${u} on this page = ${n} ${u} on the board`),
    /** The scale bar's marks: one page inch or two page cm a step. */
    marks: { in: ["0", `${n} in`, `${2 * n} in`], cm: ["0", `${2 * n} cm`, `${4 * n} cm`] },
    grid: both(
      (u) =>
        `Pages ${writeSize(sheet, u)} · ${len(gap, u)} gaps and edges · title in the top ${len(title, u)}`,
    ),
    caption: both(
      (u) =>
        `${cap(w)} Letter page at 1:${n}. The board prints ${drawnText(u)} inside the ${len(
          margin,
          u,
        )} margin.`,
    ),
    label: `Print layout: ${boardName(b)} on ${w === "upright" ? "an" : "a"} ${w} Letter page at 1:${n}`,
  };
}

export const HINT = "Pick a board. It is drawn to scale, with Letter pages laid out on it.";

/**
 * Every line the readout shows, in both units.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board}
 */
export function readout(b: Board) {
  const pages = pagesText(b);
  const print = printText(b);
  return {
    name: boardName(b),
    size: both((u) => sizeText(b, u)),
    use: b.use,
    panels: both((u) => panelsText(b, u)),
    panelsNote: tri(b) ? PANELS_NOTE : "",
    folded: both((u) => foldedText(b, u)),
    pages: pages.count,
    pagesNote: pages.note,
    strip: both(stripText),
    stripNote: stripNote(b),
    print: print.scale,
    printNote: print.page,
    printHint: print.hint,
    printCaption: print.caption,
    folds: tri(b),
    foldedSentence: both((u) => foldedSentence(b, u)),
  };
}
