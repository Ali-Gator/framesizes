import { describe, expect, it } from "vitest";

import { CATALOG, findFrame } from "../frames";
import {
  type Board,
  BOARD_CHECK,
  boardLayout,
  boardPanels,
  foldedSize,
  LAYOUT_DEFAULTS,
  POSTER_BOARDS,
  printScale,
  type Sheet,
} from "../poster-board";
import { POSTER_CHART } from "../poster-sizes";
import type { Size } from "../units";
import { writeSize } from "../units";

const board = (id: string): Board => {
  const found = POSTER_BOARDS.find((b) => b.id === id);
  if (!found) throw new Error(`${id} is not on the chart`);
  return found;
};
const layout = (id: string, options?: Parameters<typeof boardLayout>[1]) => {
  const found = boardLayout(board(id), options);
  if (!found) throw new Error(`${id} has no layout`);
  return found;
};
const turned = (s: Sheet) => s.w > s.h;
const perPanel = (id: string) => layout(id).panels.map((p) => p.sheets.length);
const scale = (id: string) => {
  const s = printScale(board(id));
  return s && `1:${s.n} ${s.page}`;
};

describe("the poster board chart", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-charts-board-list} */
  it("lists two poster boards, four foam boards and two tri-folds", () => {
    expect(POSTER_BOARDS.map((b) => `${b.id} ${b.kind}`)).toEqual([
      "22x28 poster",
      "14x22 poster",
      "16x20 foam",
      "20x30 foam",
      "24x36 foam",
      "30x40 foam",
      "48x36 tri-fold",
      "40x28 tri-fold",
    ]);
    for (const b of POSTER_BOARDS) expect(b.use, b.id).not.toBe("");
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-board-charts-use-lines} */
  it("gives each board its use", () => {
    expect(POSTER_BOARDS.map((b) => b.use)).toEqual([
      "The standard poster board for school and event posters",
      "Half-size poster board for signs and small charts",
      "Small foam board for signs and photo mounts",
      "Foam board for signs and mounted prints",
      "Foam board for mounted posters",
      "Large foam board for signs and displays",
      "The standard tri-fold for science fairs",
      "Smaller tri-fold for classroom projects",
    ]);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-flat-boards-upright-tri-folds-open} */
  it("writes flat boards upright and tri-folds open, width first", () => {
    expect(POSTER_BOARDS.map((b) => `${writeSize(b, "in")} | ${writeSize(b, "cm")}`)).toEqual([
      "22 × 28 in | 55.9 × 71.1 cm",
      "14 × 22 in | 35.6 × 55.9 cm",
      "16 × 20 in | 40.6 × 50.8 cm",
      "20 × 30 in | 50.8 × 76.2 cm",
      "24 × 36 in | 61 × 91.4 cm",
      "30 × 40 in | 76.2 × 101.6 cm",
      "48 × 36 in | 121.9 × 91.4 cm",
      "40 × 28 in | 101.6 × 71.1 cm",
    ]);
    for (const b of POSTER_BOARDS) expect(b.id, b.id).toBe(writeSize(b, "search"));
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-boards-held-in-other-lists-have-one-value} */
  it("takes shared sizes from the catalog and the poster chart", () => {
    for (const id of ["16x20", "20x30", "24x36"]) {
      const frame = findFrame(id);
      expect({ w: board(id).w, h: board(id).h }, id).toEqual({ w: frame?.w, h: frame?.h });
    }
    const poster = POSTER_CHART.find((p) => p.id === "30x40");
    expect({ w: board("30x40").w, h: board("30x40").h }).toEqual({ w: poster?.w, h: poster?.h });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-frame-catalog-and-the-poster-chart-do-not-change} */
  it("leaves the catalog and the poster chart as they are", () => {
    const sizes = (list: readonly (Size & { id: string })[]) =>
      list.map((p) => `${p.id} ${p.w.toFixed(3)} ${p.h.toFixed(3)}`);
    expect(sizes(CATALOG)).toEqual([
      "4x6 4.000 6.000",
      "5x7 5.000 7.000",
      "8x10 8.000 10.000",
      "8.5x11 8.500 11.000",
      "11x14 11.000 14.000",
      "11x17 11.000 17.000",
      "12x16 12.000 16.000",
      "12x18 12.000 18.000",
      "16x20 16.000 20.000",
      "18x24 18.000 24.000",
      "20x24 20.000 24.000",
      "20x30 20.000 30.000",
      "24x36 24.000 36.000",
      "27x40 27.000 40.000",
      "8x8 8.000 8.000",
      "10x10 10.000 10.000",
      "12x12 12.000 12.000",
      "16x16 16.000 16.000",
      "20x20 20.000 20.000",
    ]);
    expect(sizes(POSTER_CHART)).toEqual([
      "8.5x11 8.500 11.000",
      "11x17 11.000 17.000",
      "12x18 12.000 18.000",
      "16x20 16.000 20.000",
      "18x24 18.000 24.000",
      "20x30 20.000 30.000",
      "24x30 24.000 30.000",
      "24x36 24.000 36.000",
      "27x40 27.000 40.000",
      "30x40 30.000 40.000",
      "36x48 36.000 48.000",
      "A4 8.268 11.693",
      "A3 11.693 16.535",
      "A2 16.535 23.386",
      "A1 23.386 33.110",
      "A0 33.110 46.811",
    ]);
    for (const id of ["22x28", "14x22"]) {
      expect(findFrame(id), id).toBeUndefined();
      expect(
        POSTER_CHART.some((p) => p.id === id),
        id,
      ).toBe(false);
    }
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-board-charts-check-record} */
  it("holds a past date and two or more named retail sources", () => {
    expect(BOARD_CHECK.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const today = new Date();
    const local = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
      .map((n) => String(n).padStart(2, "0"))
      .join("-");
    expect(BOARD_CHECK.date <= local).toBe(true);
    expect(BOARD_CHECK.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of BOARD_CHECK.sources) {
      expect(s.name).not.toBe("");
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});

describe("tri-fold panels", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-standard-tri-fold} */
  it("splits 48x36 into 12, 24 and 12 in and folds it to 24 × 36", () => {
    const panels = boardPanels(board("48x36"));
    expect(panels.map((p) => p.w)).toEqual([12, 24, 12]);
    expect(panels.every((p) => p.h === 36)).toBe(true);
    expect(panels.slice(1).map((p) => p.x)).toEqual([12, 36]);
    expect(foldedSize(board("48x36"))).toEqual({ w: 24, h: 36 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-smaller-tri-fold} */
  it("splits 40x28 into 10, 20 and 10 in and folds it to 20 × 28", () => {
    const panels = boardPanels(board("40x28"));
    expect(panels.map((p) => p.w)).toEqual([10, 20, 10]);
    expect(panels.every((p) => p.h === 28)).toBe(true);
    expect(panels.slice(1).map((p) => p.x)).toEqual([10, 30]);
    expect(foldedSize(board("40x28"))).toEqual({ w: 20, h: 28 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-flat-board} */
  it("gives a flat board one panel and no folded size", () => {
    expect(boardPanels(board("22x28"))).toEqual([{ x: 0, w: 22, h: 28 }]);
    expect(foldedSize(board("22x28"))).toBeUndefined();
  });
});

describe("the layout grid", () => {
  /** {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-grid-places-sheets-on-each-panel} */
  it("defaults to Letter sheets, ½ in margin and gap, 4 in title strip", () => {
    expect(LAYOUT_DEFAULTS).toEqual({ sheet: { w: 8.5, h: 11 }, margin: 0.5, gap: 0.5, title: 4 });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-letter-sheets-on-the-standard-tri-fold} */
  it("puts 3, 6 and 3 Letter sheets on 48x36", () => {
    const { panels, count } = layout("48x36");
    expect(panels.map((p) => p.sheets.length)).toEqual([3, 6, 3]);
    expect(count).toBe(12);
    const [left, centre, right] = panels.map((p) => p.sheets);
    for (const side of [left, right]) {
      expect(side?.some(turned)).toBe(false);
      expect(new Set(side?.map((s) => s.x)).size).toBe(1);
    }
    expect(centre?.every(turned)).toBe(true);
    expect(new Set(centre?.map((s) => s.x)).size).toBe(2);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-sheet-positions-on-the-standard-tri-fold} */
  it("places 48x36's left and centre panel sheets", () => {
    const [left, centre] = layout("48x36").panels.map((p) => p.sheets);
    expect(left).toEqual([
      { x: 1.75, y: 0.5, w: 8.5, h: 11 },
      { x: 1.75, y: 12, w: 8.5, h: 11 },
      { x: 1.75, y: 23.5, w: 8.5, h: 11 },
    ]);
    expect(centre?.map((s) => [s.x, s.y])).toEqual([
      [12.75, 4.5],
      [24.25, 4.5],
      [12.75, 13.5],
      [24.25, 13.5],
      [12.75, 22.5],
      [24.25, 22.5],
    ]);
    expect(centre?.every((s) => s.w === 11 && s.h === 8.5)).toBe(true);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-letter-sheets-on-the-smaller-tri-fold} */
  it("puts 2, 4 and 2 portrait Letter sheets on 40x28", () => {
    const { panels, count } = layout("40x28");
    expect(panels.map((p) => p.sheets.length)).toEqual([2, 4, 2]);
    expect(count).toBe(8);
    expect(panels.flatMap((p) => p.sheets).some(turned)).toBe(false);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-letter-sheets-on-the-flat-boards} */
  it("puts 4, 1, 1, 4, 6 and 9 Letter sheets on the flat boards", () => {
    const flat = ["22x28", "14x22", "16x20", "20x30", "24x36", "30x40"];
    expect(flat.map((id) => perPanel(id))).toEqual([[4], [1], [1], [4], [6], [9]]);
    for (const id of flat) {
      const sheets = layout(id).panels[0]?.sheets ?? [];
      expect(sheets.every(turned), id).toBe(id === "24x36");
      expect(sheets.some(turned), id).toBe(id === "24x36");
    }
    const big = layout("24x36").panels[0]?.sheets ?? [];
    expect(new Set(big.map((s) => s.x)).size).toBe(2);
    expect(new Set(big.map((s) => s.y)).size).toBe(3);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-no-title-strip} */
  it("lays 22x28 out with no title strip", () => {
    const sheets = layout("22x28", { title: 0 }).panels[0]?.sheets ?? [];
    expect(sheets).toHaveLength(4);
    expect(sheets.some(turned)).toBe(false);
    expect(sheets[0]).toEqual({ x: 2.25, y: 0.5, w: 8.5, h: 11 });
    expect(new Set(sheets.map((s) => s.x)).size).toBe(2);
    expect(new Set(sheets.map((s) => s.y)).size).toBe(2);
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-sheet-that-fits-nowhere} */
  it("leaves 40x28's side panels empty for a 10 × 10 in sheet", () => {
    const { panels } = layout("40x28", { sheet: { w: 10, h: 10 } });
    expect(panels[0]?.sheets).toEqual([]);
    expect(panels[2]?.sheets).toEqual([]);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-grid-places-sheets-on-each-panel} */
  it("keeps every sheet inside its panel's margins and below the title strip", () => {
    for (const b of POSTER_BOARDS) {
      const { panels } = layout(b.id);
      panels.forEach(({ panel, sheets }, i) => {
        const top = i === Math.floor(panels.length / 2) ? 4.5 : 0.5;
        for (const s of sheets) {
          expect(s.x, b.id).toBeGreaterThanOrEqual(panel.x + 0.5);
          expect(s.x + s.w, b.id).toBeLessThanOrEqual(panel.x + panel.w - 0.5);
          expect(s.y, b.id).toBeGreaterThanOrEqual(top);
          expect(s.y + s.h, b.id).toBeLessThanOrEqual(b.h - 0.5);
        }
      });
    }
  });
});

describe("the print scale", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-the-standard-tri-fold-on-one-page} */
  it("prints 48x36 at 1:5 on a landscape page, 9.6 × 7.2 in", () => {
    expect(printScale(board("48x36"))).toEqual({
      n: 5,
      page: "landscape",
      drawn: { w: 9.6, h: 7.2 },
    });
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-the-other-boards-on-one-page} */
  it("prints the other boards at 1:4 or 1:3", () => {
    expect(["40x28", "30x40", "24x36", "22x28", "20x30", "16x20", "14x22"].map(scale)).toEqual([
      "1:4 landscape",
      "1:4 portrait",
      "1:4 portrait",
      "1:3 portrait",
      "1:3 portrait",
      "1:3 portrait",
      "1:3 portrait",
    ]);
  });
});

describe("sizes that are not positive", () => {
  /** {@link openspec/specs/size-engine/spec.md#scenario-a-sheet-with-no-width} */
  it("gives no layout for a sheet 0 in wide", () => {
    expect(boardLayout(board("22x28"), { sheet: { w: 0, h: 11 } })).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-negative-margin-or-title-strip} */
  it("gives no layout for a -1 in margin or a -4 in title strip", () => {
    expect(boardLayout(board("22x28"), { margin: -1 })).toBeUndefined();
    expect(boardLayout(board("22x28"), { title: -4 })).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#scenario-a-board-that-is-not-a-number} */
  it("gives no layout and no print scale for a NaN board height", () => {
    const bad = { w: 22, h: Number.NaN };
    expect(boardLayout(bad)).toBeUndefined();
    expect(printScale(bad)).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-board-or-sheet-that-is-not-a-positive-size-gets-no-layout-or-print-answer} */
  it("refuses a 0 gap, an Infinity margin or a NaN title strip", () => {
    expect(boardLayout(board("22x28"), { gap: 0 })).toBeUndefined();
    expect(boardLayout(board("22x28"), { margin: Number.POSITIVE_INFINITY })).toBeUndefined();
    expect(boardLayout(board("22x28"), { title: Number.NaN })).toBeUndefined();
    expect(printScale({ w: 0, h: 28 })).toBeUndefined();
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-prints-on-one-letter-page-at-a-whole-number-scale} */
  it("never scales a tiny board below 1:1", () => {
    expect(printScale({ w: 1e-10, h: 1e-10 })?.n).toBe(1);
    expect(printScale({ w: 7.5, h: 10 })).toEqual({
      n: 1,
      page: "portrait",
      drawn: { w: 7.5, h: 10 },
    });
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-grid-places-sheets-on-each-panel} */
  it("uses the default for an option passed as undefined", () => {
    expect(layout("48x36", { title: undefined, sheet: undefined }).count).toBe(12);
  });

  /** {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-grid-places-sheets-on-each-panel} */
  it("fits a row that fills its panel exactly despite decimal error", () => {
    // 3 sheets of 1 in with 0.1 in gaps fill 3.2 in exactly; (3.2 + 0.1) / 1.1 is 2.9999… in floating point.
    const flat = { w: 3.2 + 0.6, h: 2 };
    const found = boardLayout(flat, { sheet: { w: 1, h: 1 }, margin: 0.3, gap: 0.1, title: 0 });
    expect(found?.panels[0]?.sheets.filter((s) => s.y === 0.3)).toHaveLength(3);
  });
});
