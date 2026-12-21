import { DPI_SIZES, printDpi } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import {
  AT_300,
  card,
  COLUMNS,
  dpiCell,
  ERROR_SUB,
  FACTS,
  fileRow,
  FORMULA,
  GROUPS,
  meta,
  needsCell,
  needsLine,
  noteText,
  noun,
  printEmpty,
  printError,
  printPlaceholder,
  PRIVACY,
  readingText,
  RESOLUTION,
  sizeName,
  SOURCE,
  storedLine,
  SUMMARY_ERROR,
  summaryTitle,
  TABLE_TITLE,
  TAGS,
  typedTitle,
  VERDICT_CARDS,
  wholeLine,
  word,
  YOUR_SIZE,
} from "../copy";

const sample = { kind: "sample" } as const;
const upload = {
  kind: "file",
  url: "blob:1",
  width: 4032,
  height: 3024,
  name: "IMG_2041.jpg",
  stored: null,
} as const;
const typed = { kind: "typed" } as const;

describe("the file row", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-widget-in-the-server-html} */
  it("names the sample, a file and typed pixels", () => {
    expect(fileRow(sample, { w: 4032, h: 3024 })).toEqual({
      title: "Sample photo",
      sub: "4032 × 3024 px",
      tail: ", the size of a phone photo",
    });
    expect(fileRow(upload, { w: 4032, h: 3024 })).toMatchObject({
      title: "Your image · IMG_2041.jpg",
      sub: "4032 × 3024 px",
    });
    expect(fileRow(typed, { w: 1200, h: 1800 })).toMatchObject({
      title: "Typed size",
      sub: "1200 × 1800 px",
    });
    expect(fileRow(typed, undefined).sub).toBe("Type a width and a height");
    expect([noun(sample), noun(upload), noun(typed)]).toEqual(["photo", "image", "image"]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#requirement-the-stored-dpi-shows-beside-the-real-answer} */
  it("says what DPI the file stores", () => {
    expect(storedLine({ x: 72, y: 72 })).toBe(
      "The file says 72 DPI. That number does not change the print; the pixels do.",
    );
    expect(storedLine({ x: 300, y: 150 })).toBe(
      "The file says 300 × 150 DPI. That number does not change the print; the pixels do.",
    );
    expect(storedLine("none")).toBe(
      "The file stores no DPI. That changes nothing: the pixels set the print.",
    );
    expect(storedLine(null)).toBeNull();
  });
});

describe("the notes", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#requirement-a-picked-image-replaces-the-one-shown} */
  it("says what happened", () => {
    expect(noteText("opened")).toBe("Your photo is in. Every size shows its DPI.");
    expect(noteText("replaced")).toBe("New photo. Every size shows its new DPI.");
    expect(noteText("back")).toBe("The sample photo is back.");
    expect(`${noteText("notimg")} ${ERROR_SUB}`).toBe(
      "This file is not an image. Choose a JPEG or a PNG. The last image stays.",
    );
    expect(`${noteText("decode")} ${ERROR_SUB}`).toBe(
      "Your browser cannot open this file. Try a JPEG or a PNG. The last image stays.",
    );
    expect(readingText(24)).toBe("Opening your photo… (24 MB)");
    expect(readingText(null)).toBe("Opening your photo…");
    expect(PRIVACY).toBe("JPEG or PNG. Your file stays on your device.");
  });
});

describe("the summary", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-widget-in-the-server-html} */
  it("gives the sample's cards and whole line in both units", () => {
    const px = { w: 4032, h: 3024 };
    expect(summaryTitle("photo")).toBe("Largest print sizes for this photo");
    expect(card(px, "close")).toEqual({ name: "Up to A4", dpi: "344 DPI" });
    expect(card(px, "far")).toEqual({ name: "Up to 18x24", dpi: "168 DPI" });
    expect(wholeLine(px, "photo", "in")).toBe(
      "Uncropped, the whole photo is 13.44 × 10.08 in at 300 DPI and 26.88 × 20.16 in at 150 DPI.",
    );
    expect(wholeLine(px, "photo", "cm")).toBe(
      "Uncropped, the whole photo is 34.14 × 25.6 cm at 300 DPI and 68.28 × 51.21 cm at 150 DPI.",
    );
    expect(SUMMARY_ERROR).toBe("The sizes show once the marked field is fixed.");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-no-size-sharp-up-close} */
  it("says when no size reaches a verdict", () => {
    const px = { w: 800, h: 600 };
    expect(card(px, "close")).toEqual({
      none: "No size on the list. The smallest, a wallet print, is 228 DPI.",
    });
    expect(card(px, "far")).toEqual({ name: "Up to Wallet", dpi: "228 DPI" });
    expect(wholeLine(px, "image", "in")).toBe(
      "Uncropped, the whole image is 2.67 × 2 in at 300 DPI and 5.33 × 4 in at 150 DPI.",
    );
    expect(card({ w: 300, h: 200 }, "far")).toEqual({ none: "No size on the list." });
  });
});

describe("the table", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-table-on-desktop} */
  it("groups the sizes in DPI_SIZES' order and names its cells", () => {
    expect(GROUPS.flatMap((g) => g.ids)).toEqual(DPI_SIZES.map((s) => s.id));
    expect(GROUPS.map((g) => g.name)).toEqual([
      "Photo prints",
      "Large prints and posters",
      "Square prints",
      "A sizes",
    ]);
    expect([sizeName("wallet"), sizeName("8.5x11"), sizeName("A4")]).toEqual([
      "Wallet",
      "8.5x11",
      "A4",
    ]);
    expect(TABLE_TITLE).toBe("DPI calculator: this image at every print size");
    expect(COLUMNS).toEqual({
      size: { desk: "Size", phone: "Size, px at 300 DPI" },
      print: "Print size",
      dpi: "DPI",
      quality: { desk: "Print quality", phone: "DPI, quality" },
      needs: "Needs at 300 DPI",
    });
    const d = printDpi({ w: 4032, h: 3024 }, { w: 8, h: 10 });
    expect(dpiCell(d?.dpi ?? 0)).toEqual({ desk: "378", phone: "378 DPI" });
    expect(needsCell({ w: 3000, h: 2400 })).toEqual({
      desk: "3000 × 2400",
      phone: "3000 × 2400 px",
    });
    expect(TAGS).toEqual({ close: "Largest sharp up close", far: "Largest from a few feet away" });
    expect(YOUR_SIZE).toBe("Your size");
    expect(meta({ w: 4032, h: 3024 }, "photo")).toBe("Prints turned landscape, like the photo");
    expect(meta({ w: 1170, h: 2532 }, "image")).toBe("Prints upright, like the image");
    expect([word("close"), word("far"), word("soft")]).toEqual([
      "Sharp up close",
      "Sharp from a few feet away",
      "May look soft",
    ]);
  });
});

describe("the typed print size", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-10--11-in-on-a-phone-photo} */
  it("names the readout, its empty lines, errors and placeholders", () => {
    expect(typedTitle({ w: 10, h: 11 }, "in")).toBe("Your 10 × 11 in print");
    expect(typedTitle({ w: 10, h: 11 }, "cm")).toBe("Your 25.4 × 27.94 cm print");
    expect(needsLine({ w: 3300, h: 3000 })).toBe("Needs 3300 × 3000 px at 300 DPI");
    expect(printEmpty("empty")).toBe("Type a print size, like 10 × 11, to see its DPI.");
    expect(printEmpty("half")).toBe("Type the other side too.");
    expect(printEmpty("error")).toBe("The DPI shows once the marked field is fixed.");
    expect(printError("notNumber", "w", "in")).toBe("Use a number, like 10 or 8 1/2.");
    expect(printError("notNumber", "w", "cm")).toBe("Use a number, like 25.4.");
    expect(printError("zero", "w", "in")).toBe("Enter a width above 0 in.");
    expect(printError("zero", "h", "cm")).toBe("Enter a height above 0 cm.");
    expect(["w", "h"].map((k) => printPlaceholder(k as "w", "in"))).toEqual(["10", "11"]);
    expect(["w", "h"].map((k) => printPlaceholder(k as "w", "cm"))).toEqual(["25.4", "27.94"]);
  });
});

describe("the page's numbers", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-answer-in-the-server-html} */
  it("gives the answer's and the formula's numbers", () => {
    expect([FACTS.at8x10, FACTS.at16x20]).toEqual(["378 DPI", "189 DPI"]);
    expect(FORMULA).toBe("3780 px ÷ 10 in = 378 DPI");
    expect([FACTS.kept8x10, FACTS.keptH8x10, FACTS.cut8x10]).toEqual([3780, 3024, "6.25%"]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-how-to-in-the-server-html} */
  it("gives the verdict edges", () => {
    expect(VERDICT_CARDS.map((v) => [v.level, v.word, v.edge])).toEqual([
      ["good", "Sharp up close", "300 DPI and up"],
      ["fair", "Sharp from a few feet away", "150 to 299 DPI"],
      ["poor", "May look soft", "Under 150 DPI"],
    ]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-300-dpi-section} */
  it("lists six sizes at 300 and 150 DPI", () => {
    expect(FACTS.px3p5x5).toBe("1050 × 1500 px");
    expect(AT_300.map((r) => [r.id, r.dims.in, r.dims.cm, r.px, r.others])).toEqual([
      ["3.5x5", "3.5 × 5 in", "8.89 × 12.7 cm", "1050 × 1500 px", "150 DPI: 525 × 750"],
      ["4x6", "4 × 6 in", "10.16 × 15.24 cm", "1200 × 1800 px", "150 DPI: 600 × 900"],
      ["5x7", "5 × 7 in", "12.7 × 17.78 cm", "1500 × 2100 px", "150 DPI: 750 × 1050"],
      ["8x10", "8 × 10 in", "20.32 × 25.4 cm", "2400 × 3000 px", "150 DPI: 1200 × 1500"],
      ["16x20", "16 × 20 in", "40.64 × 50.8 cm", "4800 × 6000 px", "150 DPI: 2400 × 3000"],
      ["24x36", "24 × 36 in", "60.96 × 91.44 cm", "7200 × 10800 px", "150 DPI: 3600 × 5400"],
    ]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-resolution-table} */
  it("gives the five files' largest sizes", () => {
    expect(RESOLUTION).toEqual([
      { file: "24 MP camera", px: "6000 × 4000", close: "12x18 · 333 DPI", far: "24x36 · 166 DPI" },
      {
        file: "12 MP phone photo",
        px: "4032 × 3024",
        close: "A4 · 344 DPI",
        far: "18x24 · 168 DPI",
      },
      {
        file: "Phone screenshot",
        px: "1170 × 2532",
        close: "Wallet · 468 DPI",
        far: "5x7 · 234 DPI",
      },
      { file: "Small file", px: "1200 × 1800", close: "4x6 · 300 DPI", far: "8x10 · 150 DPI" },
      { file: "Web image", px: "800 × 600", close: "None", far: "Wallet · 228 DPI" },
    ]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-questions-in-the-server-html} */
  it("gives the questions' numbers", () => {
    expect([FACTS.at10x11, FACTS.at8x10, FACTS.px3p5x5]).toEqual([
      "302 DPI",
      "378 DPI",
      "1050 × 1500 px",
    ]);
    expect([FACTS.px4x6, FACTS.px8x10]).toEqual(["1200 × 1800 px", "2400 × 3000 px"]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-source-line} */
  it("dates the source line from the engine's check record", () => {
    expect(SOURCE).toBe(
      "Verdict edges, 300 and 150 DPI, from photo labs’ and print shops’ file guides, checked December 2026.",
    );
  });
});
