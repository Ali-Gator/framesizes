import { POSTER_BOARDS } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import {
  boardName,
  caption,
  cardSentence,
  chartBoard,
  chipText,
  drawingLabel,
  foldedLabel,
  foldedSentence,
  foldedText,
  HINT,
  len,
  pagesText,
  panelsText,
  printText,
  readout,
  sizeText,
} from "../answer";

const B = chartBoard;
const ids = POSTER_BOARDS.map((b) => b.id);

describe("chips", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-chip-labels-and-groups} */
  it("name each board with its kind, in the chart's order", () => {
    expect(POSTER_BOARDS.map(chipText)).toEqual([
      { name: "22×28", sub: "Poster board" },
      { name: "14×22", sub: "Poster board" },
      { name: "16×20", sub: "Foam board" },
      { name: "20×30", sub: "Foam board" },
      { name: "24×36", sub: "Foam board" },
      { name: "30×40", sub: "Foam board" },
      { name: "48×36 tri-fold", sub: "Tri-fold board" },
      { name: "40×28 tri-fold", sub: "Tri-fold board" },
    ]);
  });
});

describe("names and sizes", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board} */
  it("name every board and write its size, tri-folds open", () => {
    expect(POSTER_BOARDS.map(boardName)).toEqual([
      "22x28 poster board",
      "14x22 poster board",
      "16x20 foam board",
      "20x30 foam board",
      "24x36 foam board",
      "30x40 foam board",
      "48x36 tri-fold board",
      "40x28 tri-fold board",
    ]);
    expect(POSTER_BOARDS.map((b) => sizeText(b, "in"))).toEqual([
      "22 × 28 in",
      "14 × 22 in",
      "16 × 20 in",
      "20 × 30 in",
      "24 × 36 in",
      "30 × 40 in",
      "48 × 36 in open",
      "40 × 28 in open",
    ]);
    expect(POSTER_BOARDS.map((b) => sizeText(b, "cm"))).toEqual([
      "55.9 × 71.1 cm",
      "35.6 × 55.9 cm",
      "40.6 × 50.8 cm",
      "50.8 × 76.2 cm",
      "61 × 91.4 cm",
      "76.2 × 101.6 cm",
      "121.9 × 91.4 cm open",
      "101.6 × 71.1 cm open",
    ]);
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-centimetres} */
  it("write half inches as ½ and cm to one decimal", () => {
    expect(len(0.5, "in")).toBe("½ in");
    expect(len(4.5, "in")).toBe("4½ in");
    expect(len(12.75, "in")).toBe("12¾ in");
    expect(len(4, "in")).toBe("4 in");
    expect(len(0.5, "cm")).toBe("1.3 cm");
    expect(len(24, "cm")).toBe("61 cm");
  });
});

describe("panels and folded size", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-tri-folds-readout} */
  it("give a tri-fold's panels and folded size in both units", () => {
    expect(panelsText(B("48x36"), "in")).toBe("12 · 24 · 12 in");
    expect(panelsText(B("48x36"), "cm")).toBe("30.5 · 61 · 30.5 cm");
    expect(panelsText(B("40x28"), "in")).toBe("10 · 20 · 10 in");
    expect(panelsText(B("40x28"), "cm")).toBe("25.4 · 50.8 · 25.4 cm");
    expect(foldedText(B("48x36"), "in")).toBe("24 × 36 in");
    expect(foldedText(B("48x36"), "cm")).toBe("61 × 91.4 cm");
    expect(foldedText(B("40x28"), "in")).toBe("20 × 28 in");
    expect(foldedText(B("40x28"), "cm")).toBe("50.8 × 71.1 cm");
    expect(foldedSentence(B("48x36"), "in")).toBe(
      "Folded, the side panels meet in the middle: 24 × 36 in.",
    );
    expect(foldedSentence(B("48x36"), "cm")).toBe(
      "Folded, the side panels meet in the middle: 61 × 91.4 cm.",
    );
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-flat-boards-readout} */
  it("say a flat board is one panel that does not fold, shorter in the table", () => {
    for (const id of ids.slice(0, 6)) {
      expect(panelsText(B(id), "in")).toBe("One flat panel");
      expect(panelsText(B(id), "cm", "table")).toBe("One");
      expect(foldedText(B(id), "cm")).toBe("Does not fold");
      expect(foldedText(B(id), "in", "table")).toBe("—");
    }
    expect(panelsText(B("48x36"), "in", "table")).toBe("12 · 24 · 12 in");
    expect(foldedText(B("48x36"), "in", "table")).toBe("24 × 36 in");
  });
});

describe("Letter pages", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-smaller-tri-fold-and-the-other-flat-boards} */
  it("count each board's pages with their row or orientation line", () => {
    expect(Object.fromEntries(POSTER_BOARDS.map((b) => [b.id, pagesText(b)]))).toEqual({
      "22x28": { count: "4 upright", note: "Two rows of two" },
      "14x22": { count: "1 upright", note: "" },
      "16x20": { count: "1 upright", note: "" },
      "20x30": { count: "4 upright", note: "Two rows of two" },
      "24x36": { count: "6 sideways", note: "Three rows of two" },
      "30x40": { count: "9 upright", note: "Three rows of three" },
      "48x36": {
        count: "3 · 6 · 3 = 12",
        note: "Upright on the side panels, sideways in the centre",
      },
      "40x28": { count: "2 · 4 · 2 = 8", note: "All upright" },
    });
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-cards} */
  it("give each card a sentence in words", () => {
    expect(Object.fromEntries(POSTER_BOARDS.map((b) => [b.id, cardSentence(b)]))).toEqual({
      "22x28": "It holds four Letter pages in two rows under the title strip.",
      "14x22": "It holds one Letter page under the title strip.",
      "16x20": "It holds one Letter page under the title strip.",
      "20x30": "It holds four Letter pages in two rows under the title strip.",
      "24x36": "It holds six Letter pages, turned sideways, in three rows of two.",
      "30x40": "It holds nine Letter pages in three rows of three.",
      "48x36":
        "Twelve Letter pages: three on each side panel and six sideways on the centre panel.",
      "40x28": "Eight Letter pages: two on each side panel and four on the centre panel.",
    });
  });
});

describe("drawing labels and caption", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-board-is-drawn-to-scale-with-its-layout-grid} */
  it("name the board and its page count", () => {
    expect(drawingLabel(B("22x28"))).toBe(
      "22x28 poster board layout with 4 Letter pages, drawn to scale",
    );
    expect(drawingLabel(B("24x36"))).toBe(
      "24x36 foam board layout with 6 Letter pages, drawn to scale",
    );
    expect(drawingLabel(B("14x22"))).toBe(
      "14x22 poster board layout with 1 Letter page, drawn to scale",
    );
    expect(drawingLabel(B("48x36"))).toBe(
      "48x36 tri-fold board layout with 12 Letter pages, drawn to scale",
    );
    expect(foldedLabel(B("48x36"))).toBe("48x36 tri-fold board folded, drawn to scale");
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-centimetres} */
  it("caption the drawing in both units", () => {
    expect(caption("in")).toBe(
      "Drawn to scale. Letter pages are 8.5 × 11 in, ½ in apart and ½ in from every edge and fold line.",
    );
    expect(caption("cm")).toBe(
      "Drawn to scale. Letter pages are 21.6 × 27.9 cm, 1.3 cm apart and 1.3 cm from every edge and fold line.",
    );
    expect(HINT).toBe("Pick a board. It is drawn to scale, with Letter pages laid out on it.");
  });
});

describe("readout", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-flat-boards-readout} */
  it("describes 22x28", () => {
    expect(readout(B("22x28"))).toMatchObject({
      name: "22x28 poster board",
      size: { in: "22 × 28 in", cm: "55.9 × 71.1 cm" },
      use: "The standard poster board for school and event posters",
      panels: { in: "One flat panel", cm: "One flat panel" },
      panelsNote: "",
      folded: { in: "Does not fold", cm: "Does not fold" },
      pages: "4 upright",
      pagesNote: "Two rows of two",
      strip: { in: "Top 4 in", cm: "Top 10.2 cm" },
      stripNote: "Across the top of the board",
      print: "1:3",
      printNote: "Upright Letter page",
      folds: false,
    });
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-tri-folds-readout} */
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-centimetres} */
  it("describes 48x36 in both units", () => {
    expect(readout(B("48x36"))).toMatchObject({
      name: "48x36 tri-fold board",
      size: { in: "48 × 36 in open", cm: "121.9 × 91.4 cm open" },
      panels: { in: "12 · 24 · 12 in", cm: "30.5 · 61 · 30.5 cm" },
      panelsNote: "A quarter, a half and a quarter of the width",
      folded: { in: "24 × 36 in", cm: "61 × 91.4 cm" },
      pages: "3 · 6 · 3 = 12",
      pagesNote: "Upright on the side panels, sideways in the centre",
      strip: { in: "Top 4 in", cm: "Top 10.2 cm" },
      stripNote: "Across the top of the centre panel",
      print: "1:5",
      printNote: "Sideways Letter page",
      folds: true,
    });
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-smaller-tri-fold-and-the-other-flat-boards} */
  it("gives every board its print scale and page way", () => {
    expect(
      Object.fromEntries(
        POSTER_BOARDS.map((b) => [b.id, `${readout(b).print} ${readout(b).printNote}`]),
      ),
    ).toEqual({
      "22x28": "1:3 Upright Letter page",
      "14x22": "1:3 Upright Letter page",
      "16x20": "1:3 Upright Letter page",
      "20x30": "1:3 Upright Letter page",
      "24x36": "1:4 Upright Letter page",
      "30x40": "1:4 Upright Letter page",
      "48x36": "1:5 Sideways Letter page",
      "40x28": "1:4 Sideways Letter page",
    });
  });
});

describe("print", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-48x36-tri-fold-printout} */
  it("prints 48x36 sideways at 1:5", () => {
    const p = printText(B("48x36"));
    expect(p.scale).toBe("1:5");
    expect(p.hint.in).toBe(
      "One Letter page, sideways: 1 in on the page = 5 in on the board. Every dimension and a scale bar are on it.",
    );
    expect(p.title).toBe("framesizes.app · 48x36 tri-fold board, open");
    expect(p.header.in).toBe("1 in on this page = 5 in on the board");
    expect(p.marks.in).toEqual(["0", "5 in", "10 in"]);
    expect(p.grid.in).toBe("Pages 8.5 × 11 in · ½ in gaps and edges · title in the top 4 in");
    expect(p.caption.in).toBe(
      "Sideways Letter page at 1:5. The board prints 9.6 × 7.2 in inside the ½ in margin.",
    );
    expect(p.label).toBe("Print layout: 48x36 tri-fold board on a sideways Letter page at 1:5");
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-printout-in-centimetres} */
  it("prints 48x36 in cm", () => {
    const p = printText(B("48x36"));
    expect(p.hint.cm).toBe(
      "One Letter page, sideways: 1 cm on the page = 5 cm on the board. Every dimension and a scale bar are on it.",
    );
    expect(p.header.cm).toBe("1 cm on this page = 5 cm on the board");
    expect(p.marks.cm).toEqual(["0", "10 cm", "20 cm"]);
    expect(p.grid.cm).toBe(
      "Pages 21.6 × 27.9 cm · 1.3 cm gaps and edges · title in the top 10.2 cm",
    );
    expect(p.caption.cm).toBe(
      "Sideways Letter page at 1:5. The board prints 24.4 × 18.3 cm inside the 1.3 cm margin.",
    );
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-22x28-printout} */
  it("prints 22x28 upright at 1:3", () => {
    const p = printText(B("22x28"));
    expect(p.title).toBe("framesizes.app · 22x28 poster board");
    expect(p.header.in).toBe("1 in on this page = 3 in on the board");
    expect(p.marks.in).toEqual(["0", "3 in", "6 in"]);
    expect(p.caption.in).toBe(
      "Upright Letter page at 1:3. The board prints 7.3 × 9.3 in inside the ½ in margin.",
    );
    expect(p.label).toBe("Print layout: 22x28 poster board on an upright Letter page at 1:3");
  });
});
