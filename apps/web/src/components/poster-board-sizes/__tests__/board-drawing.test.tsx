// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { chartBoard } from "../answer";
import { BoardDrawing, fit } from "../board-drawing";

const draw = (id: string, mode: "open" | "folded" = "open") =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(<BoardDrawing b={chartBoard(id)} mode={mode} />),
    "text/html",
  );
const num = (el: Element | undefined | null, a: string) => Number(el?.getAttribute(a));
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.01);
const texts = (doc: Document, sel: string) =>
  [...doc.querySelectorAll(sel)].map((t) => t.textContent);

describe("BoardDrawing", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-22x28-poster-board} */
  it("draws 22x28: one panel, the title strip, four pages in two rows", () => {
    const doc = draw("22x28");
    const { k, ox, oy } = fit(chartBoard("22x28"), "open");
    const svg = doc.querySelector("svg");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(svg?.getAttribute("aria-label")).toBe(
      "22x28 poster board layout with 4 Letter pages, drawn to scale",
    );
    expect(doc.querySelectorAll(".pb-fold")).toHaveLength(0);
    const strip = doc.querySelector(".pb-strip");
    near(num(strip, "y"), oy + 0.5 * k);
    near(num(strip, "height"), 3.5 * k);
    near(num(strip, "width"), 21 * k);
    const pages = [...doc.querySelectorAll(".pb-page")];
    expect(pages).toHaveLength(4);
    // Two rows of two, upright, starting 4½ in from the top, centred across.
    const at = pages.map((p) => [(num(p, "x") - ox) / k, (num(p, "y") - oy) / k]);
    const expected = [
      [2.25, 4.5],
      [11.25, 4.5],
      [2.25, 16],
      [11.25, 16],
    ];
    at.forEach(([x, y], i) => {
      near(x ?? 0, expected[i]?.[0] ?? -1);
      near(y ?? 0, expected[i]?.[1] ?? -1);
    });
    pages.forEach((p) => near(num(p, "width"), 8.5 * k));
    expect(texts(doc, ".pb-num")).toEqual(["1", "2", "3", "4"]);
    expect(texts(doc, ".pb-lb.u-in")).toEqual(["22 in", "28 in"]);
    expect(texts(doc, ".pb-lb.u-cm")).toEqual(["55.9 cm", "71.1 cm"]);
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-48x36-tri-fold-open} */
  it("draws 48x36 open: folds at 12 and 36 in, three panels, twelve pages", () => {
    const doc = draw("48x36");
    const { k, ox, oy } = fit(chartBoard("48x36"), "open");
    expect(doc.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "48x36 tri-fold board layout with 12 Letter pages, drawn to scale",
    );
    const folds = [...doc.querySelectorAll(".pb-fold")].map((l) => (num(l, "x1") - ox) / k);
    expect(folds).toHaveLength(2);
    near(folds[0] ?? 0, 12);
    near(folds[1] ?? 0, 36);
    expect(texts(doc, ".pb-lb.u-in")).toEqual(["48 in", "36 in", "12 in", "24 in", "12 in"]);
    expect(texts(doc, ".pb-lb.u-cm")).toEqual([
      "121.9 cm",
      "91.4 cm",
      "30.5 cm",
      "61 cm",
      "30.5 cm",
    ]);
    // The title strip on the centre panel only.
    const strips = [...doc.querySelectorAll(".pb-strip")];
    expect(strips).toHaveLength(1);
    near((num(strips[0], "x") - ox) / k, 12.5);
    near(num(strips[0], "width"), 23 * k);
    const pages = [...doc.querySelectorAll(".pb-page")];
    expect(pages).toHaveLength(12);
    near((num(pages[0], "x") - ox) / k, 1.75);
    near((num(pages[0], "y") - oy) / k, 0.5);
    // Pages 4 to 9 sideways on the centre panel, from 4½ in down.
    pages.slice(3, 9).forEach((p) => {
      near(num(p, "width"), 11 * k);
      near(num(p, "height"), 8.5 * k);
      expect((num(p, "x") - ox) / k).toBeGreaterThanOrEqual(12);
      expect((num(p, "x") - ox) / k).toBeLessThan(36);
    });
    near((num(pages[3], "y") - oy) / k, 4.5);
    [...pages.slice(0, 3), ...pages.slice(9)].forEach((p) => near(num(p, "width"), 8.5 * k));
    expect(texts(doc, ".pb-num")).toEqual(Array.from({ length: 12 }, (_, i) => String(i + 1)));
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-sideways-pages-on-a-flat-board} */
  it("draws 24x36 with six sideways pages", () => {
    const doc = draw("24x36");
    const { k } = fit(chartBoard("24x36"), "open");
    const pages = [...doc.querySelectorAll(".pb-page")];
    expect(pages).toHaveLength(6);
    pages.forEach((p) => near(num(p, "width"), 11 * k));
    expect(doc.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "24x36 foam board layout with 6 Letter pages, drawn to scale",
    );
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-one-page} */
  it("draws 14x22 with one page", () => {
    const doc = draw("14x22");
    expect(doc.querySelectorAll(".pb-page")).toHaveLength(1);
    expect(doc.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "14x22 poster board layout with 1 Letter page, drawn to scale",
    );
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-tri-folds-readout} */
  it("draws 48x36 folded: half width, one centre line, its own label", () => {
    const doc = draw("48x36", "folded");
    const { k, ox } = fit(chartBoard("48x36"), "folded");
    expect(doc.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "48x36 tri-fold board folded, drawn to scale",
    );
    near(num(doc.querySelector(".pb-board"), "width"), 24 * k);
    const folds = [...doc.querySelectorAll(".pb-fold")];
    expect(folds).toHaveLength(1);
    near((num(folds[0], "x1") - ox) / k, 12);
    expect(doc.querySelectorAll(".pb-page, .pb-strip")).toHaveLength(0);
    expect(texts(doc, ".pb-lb.u-in")).toEqual(["24 in", "36 in"]);
  });

  it("fits every board inside its stage", () => {
    for (const id of ["22x28", "14x22", "16x20", "20x30", "24x36", "30x40", "48x36", "40x28"]) {
      const b = chartBoard(id);
      const f = fit(b, "open");
      expect(f.ox + b.w * f.k).toBeLessThanOrEqual(f.width);
      expect(f.height).toBeLessThanOrEqual(520);
    }
  });
});
