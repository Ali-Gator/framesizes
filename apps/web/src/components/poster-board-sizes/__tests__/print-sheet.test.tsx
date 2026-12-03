// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { chartBoard } from "../answer";
import { PrinterCopy, PrintSheet } from "../print-sheet";

const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const sheet = (id: string) => parse(renderToStaticMarkup(<PrintSheet b={chartBoard(id)} />));
const copy = (id: string) => parse(renderToStaticMarkup(<PrinterCopy b={chartBoard(id)} />));
const texts = (doc: Document, sel: string) =>
  [...doc.querySelectorAll(sel)].map((t) => t.textContent);

describe("PrintSheet", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-48x36-tri-fold-printout} */
  it("prints 48x36 on a sideways Letter page at 1:5", () => {
    const doc = sheet("48x36");
    const svg = doc.querySelector("svg");
    // 11 × 8.5 in, in points.
    expect(svg?.getAttribute("viewBox")).toBe("0 0 792 612");
    expect(svg?.getAttribute("role")).toBe("img");
    // The board at 1:5: 9.6 × 7.2 in.
    const board = doc.querySelector(".pb-board");
    expect(Number(board?.getAttribute("width"))).toBeCloseTo(9.6 * 72, 1);
    expect(Number(board?.getAttribute("height"))).toBeCloseTo(7.2 * 72, 1);
    expect(texts(doc, ".pb-ph")).toEqual([
      "framesizes.app · 48x36 tri-fold board, open",
      "1 in on this page = 5 in on the board",
      "1 cm on this page = 5 cm on the board",
    ]);
    expect(texts(doc, ".pb-bar.u-in .pb-tk")).toEqual(["0", "5 in", "10 in"]);
    expect(texts(doc, ".pb-pn")).toEqual([
      "Pages 8.5 × 11 in · ½ in gaps and edges · title in the top 4 in",
      "Pages 21.6 × 27.9 cm · 1.3 cm gaps and edges · title in the top 10.2 cm",
    ]);
    expect(doc.querySelectorAll(".pb-page")).toHaveLength(12);
    expect(doc.querySelectorAll(".pb-fold")).toHaveLength(2);
    expect(texts(doc, ".pb-edge .u-in")).toEqual(["48 in", "36 in", "12 in", "24 in", "12 in"]);
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-printout-in-centimetres} */
  it("marks the scale bar in cm too", () => {
    const doc = sheet("48x36");
    expect(texts(doc, ".pb-bar.u-cm .pb-tk")).toEqual(["0", "10 cm", "20 cm"]);
    // Two page cm a step.
    expect(Number(doc.querySelector(".pb-bar.u-cm .pb-seg")?.getAttribute("width"))).toBeCloseTo(
      (2 / 2.54) * 72,
      1,
    );
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-printouts-labels} */
  it("is one image; the board inside it has no label", () => {
    const doc = sheet("48x36");
    expect(doc.querySelectorAll('[role="img"]')).toHaveLength(1);
    expect(doc.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Print layout: 48x36 tri-fold board on a sideways Letter page at 1:5",
    );
    expect(doc.querySelector(".pb-shapes")?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-22x28-printout} */
  it("prints 22x28 on an upright Letter page at 1:3", () => {
    const doc = sheet("22x28");
    expect(doc.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 612 792");
    expect(texts(doc, ".pb-ph.u-in")).toEqual(["1 in on this page = 3 in on the board"]);
    expect(Number(doc.querySelector(".pb-board")?.getAttribute("width"))).toBeCloseTo(
      (22 / 3) * 72,
      1,
    );
  });
});

describe("PrinterCopy", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-only-the-letter-page-prints} */
  it("is always an upright Letter page, a sideways layout turned inside it", () => {
    const doc = copy("48x36");
    const svg = doc.querySelector("svg");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 612 792");
    expect(svg?.getAttribute("width")).toBe("8.5in");
    expect(svg?.getAttribute("height")).toBe("11in");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.querySelector("g")?.getAttribute("transform")).toBe("translate(612 0) rotate(90)");
    expect(doc.querySelectorAll(".pb-page")).toHaveLength(12);

    const upright = copy("22x28");
    expect(upright.querySelector("svg > g")?.getAttribute("transform")).toBeNull();
  });
});
