import { describe, expect, it } from "vitest";

import {
  chartRows,
  DPI_ERRORS,
  emptyLine,
  EXAMPLES,
  FACTS,
  groupedHint,
  lengthError,
  pixelError,
  pixelSum,
  pixelValue,
  PRINT_USES,
  printSum,
  printValue,
  resultLabel,
  SOURCE,
  swapName,
  title,
  dpiUse,
} from "../copy";

describe("the widget's words", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-centimetres-to-pixels} */
  it("names the four directions and where Swap turns", () => {
    expect([title("px", "in"), title("px", "cm"), title("len", "in"), title("len", "cm")]).toEqual([
      "Pixels to inches",
      "Pixels to centimetres",
      "Inches to pixels",
      "Centimetres to pixels",
    ]);
    expect(swapName("px", "in")).toBe("Swap: convert inches to pixels");
    expect(swapName("len", "in")).toBe("Swap: convert pixels to inches");
    expect(swapName("px", "cm")).toBe("Swap: convert centimetres to pixels");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-dpi-of-0} */
  it("labels the result with and without a DPI", () => {
    expect(resultLabel("px", 300)).toBe("Print size at 300 DPI");
    expect(resultLabel("px", 299.7)).toBe("Print size at 299.7 DPI");
    expect(resultLabel("len", 300)).toBe("Pixels at 300 DPI");
    expect(resultLabel("px")).toBe("Print size");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#requirement-pixels-convert-to-a-print-size-as-the-visitor-types} */
  it("writes the result in both units", () => {
    const v = (w: number, h: number, dpi: number, unit: "in" | "cm") =>
      printValue({ w, h }, dpi, unit).text;
    expect(v(1800, 600, 300, "in")).toBe("6 × 2 in");
    expect(v(1800, 600, 300, "cm")).toBe("15.24 × 5.08 cm");
    expect(v(1920, 1080, 300, "in")).toBe("6.4 × 3.6 in");
    expect(v(1920, 1080, 72, "in")).toBe("26.67 × 15 in");
    expect(v(1920, 1080, 96, "in")).toBe("20 × 11.25 in");
    expect(v(6000, 4000, 300, "cm")).toBe("50.8 × 33.87 cm");
    expect(pixelValue({ w: 1800, h: 600 })).toBe("1800 × 600 px");
    expect(pixelValue({ w: 2400, h: 3000 })).toBe("2400 × 3000 px");
    expect(pixelValue({ w: 2480, h: 3508 })).toBe("2480 × 3508 px");
    expect(pixelValue({ w: 2550, h: 3300 })).toBe("2550 × 3300 px");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-tiny-result} */
  it("marks a result under 0.01 as tiny in that unit only", () => {
    expect(printValue({ w: 1, h: 1 }, 300, "in")).toEqual({
      text: "under 0.01 × under 0.01 in",
      tiny: true,
    });
    expect(printValue({ w: 1, h: 1 }, 300, "cm")).toEqual({ text: "0.01 × 0.01 cm", tiny: false });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-6000--4000-in-cm} */
  it("writes the sum under the result", () => {
    expect(printSum({ w: 1800, h: 600 }, 300, "in")).toBe("1800 ÷ 300 = 6 in · 600 ÷ 300 = 2 in");
    expect(printSum({ w: 1800, h: 600 }, 300, "cm")).toBe(
      "1800 ÷ 300 × 2.54 = 15.24 cm · 600 ÷ 300 × 2.54 = 5.08 cm",
    );
    expect(printSum({ w: 1920, h: 1080 }, 300, "in")).toBe(
      "1920 ÷ 300 = 6.4 in · 1080 ÷ 300 = 3.6 in",
    );
    expect(printSum({ w: 6000, h: 4000 }, 300, "cm")).toBe(
      "6000 ÷ 300 × 2.54 = 50.8 cm · 4000 ÷ 300 × 2.54 = 33.87 cm",
    );
    expect(pixelSum({ w: 6, h: 2 }, { w: 1800, h: 600 }, 300, "in")).toBe(
      "6 in × 300 = 1800 px · 2 in × 300 = 600 px",
    );
    expect(pixelSum({ w: 8, h: 10 }, { w: 2400, h: 3000 }, 300, "in")).toBe(
      "8 in × 300 = 2400 px · 10 in × 300 = 3000 px",
    );
    expect(pixelSum({ w: 21 / 2.54, h: 29.7 / 2.54 }, { w: 2480, h: 3508 }, 300, "cm")).toBe(
      "21 cm ÷ 2.54 × 300 = 2480 px · 29.7 cm ÷ 2.54 × 300 = 3508 px",
    );
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-typed-dpi} */
  it("gives the DPI's use line", () => {
    expect(dpiUse(72)).toEqual({
      key: "72 DPI:",
      text: "The old screen default, still in many web images.",
    });
    expect(dpiUse(96)).toEqual({
      key: "96 DPI:",
      text: "The CSS pixel and the Windows screen default.",
    });
    expect(dpiUse(150)).toEqual({
      key: "150 DPI:",
      text: "Large prints seen from a few feet away.",
    });
    expect(dpiUse(300)).toEqual({ key: "300 DPI:", text: "Photo and art prints seen up close." });
    expect(dpiUse(299.7)).toEqual({
      key: "299.7 DPI:",
      text: "your own DPI. Any number above 0 works.",
    });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#requirement-bad-input-is-named-at-its-field} */
  it("names every error, the hint and the empty lines", () => {
    expect(pixelError({ error: "empty" }, "h")).toBe("Enter the height in pixels.");
    expect(pixelError({ error: "notNumber" }, "h")).toBe(
      "Use a whole number of pixels, like 1920.",
    );
    expect(pixelError({ error: "under1" }, "w")).toBe("Enter a width of 1 px or more.");
    expect(pixelError({ error: "notWhole", below: 1200, above: 1201 }, "w")).toBe(
      "Pixels are whole numbers. Use 1200 or 1201.",
    );
    expect(groupedHint(1920)).toBe("Read as 1920 px.");
    expect(lengthError("empty", "w", "in")).toBe("Enter the width in inches.");
    expect(lengthError("empty", "w", "cm")).toBe("Enter the width in centimetres.");
    expect(lengthError("notNumber", "w", "in")).toBe("Use a number, like 8 or 8 1/2.");
    expect(lengthError("notNumber", "w", "cm")).toBe("Use a number, like 20.3.");
    expect(lengthError("zero", "w", "in")).toBe("Enter a width above 0 in.");
    expect(lengthError("zero", "w", "cm")).toBe("Enter a width above 0 cm.");
    expect(lengthError("subPixel", "w", "in", 300)).toBe("Too small for 1 px at 300 DPI.");
    expect(DPI_ERRORS).toEqual({
      empty: "Pick a DPI or type one.",
      notNumber: "Use a number, like 300.",
      zero: "Enter a DPI above 0.",
    });
    expect(emptyLine("px", true, "in")).toBe(
      "Type a width and height in pixels to see the print size.",
    );
    expect(emptyLine("len", true, "in")).toBe(
      "Type a width and height in inches to see the pixels.",
    );
    expect(emptyLine("px", false, "in")).toBe(
      "The print size shows once the marked field is fixed.",
    );
    expect(emptyLine("len", false, "in")).toBe("The pixels show once the marked field is fixed.");
  });
});

describe("the page's numbers", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-chart-in-the-server-html} */
  it("gives the chart's twelve rows at 72, 150 and 300 DPI", () => {
    const rows = chartRows();
    expect(rows.map((r) => r.px)).toEqual([
      600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000, 6000,
    ]);
    const row = (px: number) => rows.find((r) => r.px === px)?.cells;
    expect(row(600)).toEqual([
      { in: "8.33 in", cm: "21.17 cm" },
      { in: "4 in", cm: "10.16 cm" },
      { in: "2 in", cm: "5.08 cm" },
    ]);
    expect(row(1920)).toEqual([
      { in: "26.67 in", cm: "67.73 cm" },
      { in: "12.8 in", cm: "32.51 cm" },
      { in: "6.4 in", cm: "16.26 cm" },
    ]);
    expect(row(6000)).toEqual([
      { in: "83.33 in", cm: "211.67 cm" },
      { in: "40 in", cm: "101.6 cm" },
      { in: "20 in", cm: "50.8 cm" },
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-inches-to-pixels-section-in-the-server-html} */
  it("gives the four inches-to-pixels examples", () => {
    expect(EXAMPLES).toEqual([
      {
        id: "4x6",
        dims: { in: "4 × 6 in", cm: "10.16 × 15.24 cm" },
        px: "1200 × 1800 px",
        others: "150 DPI: 600 × 900 · 72 DPI: 288 × 432",
      },
      {
        id: "5x7",
        dims: { in: "5 × 7 in", cm: "12.7 × 17.78 cm" },
        px: "1500 × 2100 px",
        others: "150 DPI: 750 × 1050 · 72 DPI: 360 × 504",
      },
      {
        id: "8x10",
        dims: { in: "8 × 10 in", cm: "20.32 × 25.4 cm" },
        px: "2400 × 3000 px",
        others: "150 DPI: 1200 × 1500 · 72 DPI: 576 × 720",
      },
      {
        id: "A4",
        dims: { in: "8.27 × 11.69 in", cm: "21 × 29.7 cm" },
        px: "2480 × 3508 px",
        others: null,
      },
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-answer-in-the-server-html} */
  it("gives the answer's, the formulas', the printing section's and the questions' numbers", () => {
    expect(FACTS.sample300).toEqual({ in: "6 × 2 in", cm: "15.24 × 5.08 cm" });
    expect(FACTS.sample72).toEqual({ in: "25 × 8.33 in", cm: "63.5 × 21.17 cm" });
    expect(FACTS.sample150).toEqual({ in: "12 × 4 in", cm: "30.48 × 10.16 cm" });
    expect(FACTS.divide).toBe("1920 ÷ 300 = 6.4 in");
    expect(FACTS.multiply).toBe("8 × 300 = 2400 px");
    expect(FACTS.px1920).toEqual({
      300: { in: "6.4 in", cm: "16.26 cm" },
      150: { in: "12.8 in", cm: "32.51 cm" },
      72: { in: "26.67 in", cm: "67.73 cm" },
    });
    expect(FACTS.px4x6).toBe("1200 × 1800 px");
    expect(FACTS.px8x10).toBe("2400 × 3000 px");
    expect(FACTS.inch).toEqual([72, 150, 300]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-printing-section-with-q2-and-q3-not-live} */
  it("gives the printing section's uses and its source line", () => {
    expect(PRINT_USES).toEqual([
      { dpi: 300, use: "Photo and art prints seen up close." },
      { dpi: 150, use: "Large prints seen from a few feet away." },
      { dpi: 72, use: "The old screen default, still in many web images." },
    ]);
    expect(SOURCE).toBe(
      "DPI uses from photo labs’ and print shops’ file guides and screen standards, checked December 2026.",
    );
  });
});
