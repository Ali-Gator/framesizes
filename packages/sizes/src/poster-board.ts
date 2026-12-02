import { findFrame } from "./frames";
import { POSTER_CHART } from "./poster-sizes";
import type { Size } from "./units";

/*
 * The poster board chart (P2): poster, foam and tri-fold boards, a tri-fold's panels, Letter sheets
 * laid out on each panel, and the scale a board's layout prints at on one Letter page. Lengths in
 * inches; rectangles from the board's top-left corner, y down. The boards are checked in the
 * t10-poster-board-engine change (`verification.md`).
 */

export type BoardKind = "poster" | "foam" | "tri-fold";

/** A board on the chart. Flat boards upright; a tri-fold open, `w` its open width, id width first. */
export interface Board extends Size {
  id: string;
  kind: BoardKind;
  use: string;
}

function held(kind: BoardKind, id: string, use: string): Board {
  const size = findFrame(id) ?? POSTER_CHART.find((p) => p.id === id);
  if (!size) throw new Error(`${id} is not a size the engine holds`);
  return { id, kind, use, w: size.w, h: size.h };
}

const literal = (kind: BoardKind, w: number, h: number, use: string): Board => ({
  id: `${w}x${h}`,
  kind,
  use,
  w,
  h,
});

/**
 * The chart's boards, in its order: sizes held elsewhere come from their records.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-poster-board-chart-lists-poster-foam-and-tri-fold-boards}
 */
export const POSTER_BOARDS: readonly Board[] = [
  literal("poster", 22, 28, "The standard poster board for school and event posters"),
  literal("poster", 14, 22, "Half-size poster board for signs and small charts"),
  held("foam", "16x20", "Small foam board for signs and photo mounts"),
  held("foam", "20x30", "Foam board for signs and mounted prints"),
  held("foam", "24x36", "Foam board for mounted posters"),
  held("foam", "30x40", "Large foam board for signs and displays"),
  literal("tri-fold", 48, 36, "The standard tri-fold for science fairs"),
  literal("tri-fold", 40, 28, "Smaller tri-fold for classroom projects"),
];

/**
 * When and against what the chart's boards were checked.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-poster-board-chart-says-when-and-against-what-it-was-checked}
 */
export const BOARD_CHECK = {
  date: "2026-12-02",
  sources: [
    { name: "Staples", url: "https://www.staples.com/product_247403" },
    { name: "Walmart", url: "https://www.walmart.com/ip/912894846" },
    {
      name: "Target",
      url: "https://www.target.com/p/elmers-trifold-corrugate-project-display-board-28x40/-/A-15058100",
    },
    {
      name: "Office Depot",
      url: "https://www.officedepot.com/b/project-and-display-boards/Size--20_inXpX_X_30_inXpX/N-1710",
    },
    {
      name: "Michaels",
      url: "https://www.michaels.com/elmers-corrugated-trifold-display-board/M10061598.html",
    },
    {
      name: "Dick Blick",
      url: "https://www.dickblick.com/products/elmers-tri-fold-project-boards",
    },
  ],
} as const;

/** A panel: `x` from the board's left edge, the board's full height. */
export interface Panel {
  x: number;
  w: number;
  h: number;
}

/**
 * A tri-fold's three panels, else the whole board. Fold lines are the second and third panels' `x`.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-tri-fold-board-has-three-panels-and-folds-to-half-its-width}
 */
export function boardPanels({ w, h, kind }: Size & { kind?: BoardKind }): Panel[] {
  if (kind !== "tri-fold") return [{ x: 0, w, h }];
  return [
    { x: 0, w: w / 4, h },
    { x: w / 4, w: w / 2, h },
    { x: (3 * w) / 4, w: w / 4, h },
  ];
}

/**
 * A tri-fold's folded size; a flat board has none.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-tri-fold-board-has-three-panels-and-folds-to-half-its-width}
 */
export function foldedSize(board: Board): Size | undefined {
  return board.kind === "tri-fold" ? { w: board.w / 2, h: board.h } : undefined;
}

/** A sheet on the board, from its top-left corner. */
export interface Sheet {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayoutOptions {
  sheet?: Size;
  margin?: number;
  gap?: number;
  title?: number;
}

/**
 * The layout's default sheet, margin, gap and title strip.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-grid-places-sheets-on-each-panel}
 */
export const LAYOUT_DEFAULTS = {
  sheet: { w: 8.5, h: 11 },
  margin: 0.5,
  gap: 0.5,
  title: 4,
} as const;

/** {@link openspec/specs/size-engine/spec.md#requirement-a-board-or-sheet-that-is-not-a-positive-size-gets-no-layout-or-print-answer} */
const positive = (n: number) => Number.isFinite(n) && n > 0;
const positiveSize = ({ w, h }: Size) => positive(w) && positive(h);

/** Rounded to 9 decimals first, so a ratio that is a whole number in decimals stays one. */
const clean = (n: number) => Math.round(n * 1e9) / 1e9;

const fit = (room: number, sheet: number, gap: number) =>
  Math.max(0, Math.floor(clean((room + gap) / (sheet + gap))));

/**
 * Sheets laid out panel by panel, in inches from the board's top-left; row by row, left to right.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-grid-places-sheets-on-each-panel}
 */
export function boardLayout(
  board: Size & { kind?: BoardKind },
  options: LayoutOptions = {},
): { panels: { panel: Panel; sheets: Sheet[] }[]; count: number } | undefined {
  const sheet = options.sheet ?? LAYOUT_DEFAULTS.sheet;
  const margin = options.margin ?? LAYOUT_DEFAULTS.margin;
  const gap = options.gap ?? LAYOUT_DEFAULTS.gap;
  const title = options.title ?? LAYOUT_DEFAULTS.title;
  if (!positiveSize(board) || !positiveSize(sheet) || !positive(margin) || !positive(gap)) {
    return undefined;
  }
  if (!Number.isFinite(title) || title < 0) return undefined;

  const all = boardPanels(board);
  const centre = Math.floor(all.length / 2);
  const panels = all.map((panel, i) => {
    const top = (i === centre ? title : 0) + margin;
    const roomW = panel.w - 2 * margin;
    const roomH = board.h - top - margin;
    const [w, h] = [sheet.w, sheet.h].sort((a, b) => a - b) as [number, number];
    const portrait = { w, h, cols: fit(roomW, w, gap), rows: fit(roomH, h, gap) };
    const landscape = { w: h, h: w, cols: fit(roomW, h, gap), rows: fit(roomH, w, gap) };
    const best =
      landscape.cols * landscape.rows > portrait.cols * portrait.rows ? landscape : portrait;
    const left = panel.x + margin + (roomW - (best.cols * (best.w + gap) - gap)) / 2;
    const sheets: Sheet[] = [];
    for (let r = 0; r < best.rows; r++) {
      for (let c = 0; c < best.cols; c++) {
        sheets.push({
          x: left + c * (best.w + gap),
          y: top + r * (best.h + gap),
          w: best.w,
          h: best.h,
        });
      }
    }
    return { panel, sheets };
  });
  return { panels, count: panels.reduce((n, p) => n + p.sheets.length, 0) };
}

/** A Letter page's printable area with a ½ in margin, portrait. */
const PAGE = { w: 7.5, h: 10 } as const;

/**
 * The scale 1:n a board's layout prints at on one Letter page, the page's way and the drawn size.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-prints-on-one-letter-page-at-a-whole-number-scale}
 */
export function printScale(
  board: Size,
): { n: number; page: "portrait" | "landscape"; drawn: Size } | undefined {
  if (!positiveSize(board)) return undefined;
  const scale = (pw: number, ph: number) =>
    Math.max(1, Math.ceil(clean(Math.max(board.w / pw, board.h / ph))));
  const portrait = scale(PAGE.w, PAGE.h);
  const landscape = scale(PAGE.h, PAGE.w);
  const n = Math.min(portrait, landscape);
  return {
    n,
    page: landscape < portrait ? "landscape" : "portrait",
    drawn: { w: board.w / n, h: board.h / n },
  };
}
