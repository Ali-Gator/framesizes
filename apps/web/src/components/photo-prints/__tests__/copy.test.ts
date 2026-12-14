import { PHOTO_PRINTS } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import {
  chartRows,
  CHECKED,
  chipText,
  cropView,
  cutRows,
  ERROR_SUB,
  noteText,
  photoLine,
  photoShape,
  readout,
  TILES,
  tileText,
} from "../copy";
import { SAMPLE } from "../state";

const SAMPLE_ART = { width: 4032, height: 3024 };
const PORTRAIT = { width: 3024, height: 4032 };
const SQUARE = { width: 3024, height: 3024 };
const CAMERA = { width: 6000, height: 4000 };

const tiles = (photo: { width: number; height: number }) =>
  TILES.map((id) => {
    const t = tileText(photo, id);
    return [t.name, t.cut];
  });
const lines = (r: ReturnType<typeof readout>) => [r.title, r.dims.in, r.pixels, r.cut, r.kept];

describe("the tiles", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("read each size's cut of the sample", () => {
    expect(tiles(SAMPLE_ART)).toEqual([
      ["Wallet", "5% cut"],
      ["4×6", "11% cut"],
      ["5×7", "5% cut"],
      ["8×10", "6% cut"],
    ]);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-camera-photo} */
  it("say Nothing cut where a camera photo has the print's shape", () => {
    expect(tiles(CAMERA)).toEqual([
      ["Wallet", "7% cut"],
      ["4×6", "Nothing cut"],
      ["5×7", "7% cut"],
      ["8×10", "17% cut"],
    ]);
    expect(tileText(CAMERA, "4x6").label).toBe(
      "4 by 6: cuts nothing from this photo. Show it large.",
    );
    expect(tileText(SAMPLE_ART, "wallet").label).toBe(
      "Wallet: cuts 5% of this photo. Show it large.",
    );
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-square-photo} */
  it("read a square photo's cuts", () => {
    expect(tiles(SQUARE)).toEqual([
      ["Wallet", "29% cut"],
      ["4×6", "33% cut"],
      ["5×7", "29% cut"],
      ["8×10", "20% cut"],
    ]);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-portrait-phone-photo} */
  it("cut a portrait photo as they cut a landscape one", () => {
    expect(tiles(PORTRAIT)).toEqual(tiles(SAMPLE_ART));
  });
});

describe("the chips", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-chips-on-the-sample} */
  it("name every chart size in order with its cut of the sample", () => {
    expect(PHOTO_PRINTS.map((p) => Object.values(chipText(SAMPLE_ART, p.id)))).toEqual([
      ["Wallet", "5% cut"],
      ["3.5×5", "7% cut"],
      ["4×6", "11% cut"],
      ["5×7", "5% cut"],
      ["8×10", "6% cut"],
      ["8.5×11", "3% cut"],
      ["11×14", "5% cut"],
      ["12×18", "11% cut"],
      ["16×20", "6% cut"],
      ["16×24", "11% cut"],
      ["20×30", "11% cut"],
      ["4×4", "25% cut"],
      ["5×5", "25% cut"],
      ["8×8", "25% cut"],
      ["12×12", "25% cut"],
    ]);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-photo-one-pixel-wider-than-tall} */
  it("turn the prints for a photo one pixel wider than tall", () => {
    expect(chipText({ width: 3025, height: 3024 }, "4x6").cut).toBe("33% cut");
    const r = readout({ width: 3025, height: 3024 }, "4x6");
    expect([r.title, r.dims.in]).toEqual(["4x6 print, landscape", "6 × 4 in"]);
  });
});

describe("the readout", () => {
  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-in-the-server-html}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-centimetres}
   */
  it("gives 4x6 on the sample in both units", () => {
    const r = readout(SAMPLE_ART, "4x6");
    expect(lines(r)).toEqual([
      "4x6 print, landscape",
      "6 × 4 in",
      "1800 × 1200 px at 300 DPI",
      "4x6 cuts 11% of this photo, from the top and bottom.",
      "It prints 4032 × 2688 px of the photo’s 4032 × 3024 px: 168 px off the top, 168 px off the bottom.",
    ]);
    expect(r.dims.cm).toBe("15.2 × 10.2 cm");
    expect(r.moved).toBe(false);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-portrait-phone-photo} */
  it("turns 4x6 upright for a portrait photo", () => {
    expect(lines(readout(PORTRAIT, "4x6"))).toEqual([
      "4x6 print, upright",
      "4 × 6 in",
      "1200 × 1800 px at 300 DPI",
      "4x6 cuts 11% of this photo, from the left and right.",
      "It prints 2688 × 4032 px of the photo’s 3024 × 4032 px: 168 px off the left, 168 px off the right.",
    ]);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-square-photo} */
  it("keeps 4x6 upright for a square photo", () => {
    const r = readout(SQUARE, "4x6");
    expect(r.title).toBe("4x6 print, upright");
    expect(r.kept).toBe(
      "It prints 2016 × 3024 px of the photo’s 3024 × 3024 px: 504 px off the left, 504 px off the right.",
    );
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-size-that-cuts-nothing} */
  it("says a camera photo's 4x6 cuts nothing and cannot move", () => {
    const r = readout(CAMERA, "4x6");
    expect([r.cut, r.kept, r.hint]).toEqual([
      "4x6 cuts nothing from this photo.",
      "It prints the whole photo, 6000 × 4000 px.",
      "Nothing to move: the photo already has this shape.",
    ]);
    expect(r.view.still).toBe(true);
    expect(r.label).toBe("The part of the photo the 4 by 6 print keeps. Nothing is cut.");
    expect(r.pills).toEqual([]);
    expect(readout(CAMERA, "4x6", 0).moved).toBe(false);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-pressing-a-tile} */
  it("gives 8x10 on the sample", () => {
    const r = readout(SAMPLE_ART, "8x10");
    expect([r.title, r.dims.in, r.cut]).toEqual([
      "8x10 print, landscape",
      "10 × 8 in",
      "8x10 cuts 6% of this photo, from the left and right.",
    ]);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-size-that-does-not-divide-evenly} */
  it("adds 8.5x11's kept pixels up to the photo's width", () => {
    expect(lines(readout(SAMPLE_ART, "8.5x11"))).toEqual([
      "8.5x11 print, landscape",
      "11 × 8.5 in",
      "3300 × 2550 px at 300 DPI",
      "8.5x11 cuts 3% of this photo, from the left and right.",
      "It prints 3913 × 3024 px of the photo’s 4032 × 3024 px: 59 px off the left, 60 px off the right.",
    ]);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-wallet} */
  it("names the wallet as a wallet print", () => {
    const r = readout(SAMPLE_ART, "wallet");
    expect(lines(r)).toEqual([
      "A wallet print, landscape",
      "3.5 × 2.5 in",
      "1050 × 750 px at 300 DPI",
      "A wallet print cuts 5% of this photo, from the top and bottom.",
      "It prints 4032 × 2880 px of the photo’s 4032 × 3024 px: 72 px off the top, 72 px off the bottom.",
    ]);
    expect(r.hint.endsWith("Only the wallet moves.")).toBe(true);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-square-size-on-a-landscape-photo} */
  it("calls a square size square", () => {
    expect(lines(readout(SAMPLE_ART, "8x8"))).toEqual([
      "8x8 print, square",
      "8 × 8 in",
      "2400 × 2400 px at 300 DPI",
      "8x8 cuts 25% of this photo, from the left and right.",
      "It prints 3024 × 3024 px of the photo’s 4032 × 3024 px: 504 px off the left, 504 px off the right.",
    ]);
  });

  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-4x6-moved-fully-up}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-arrow-keys}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-moving-one-size-leaves-the-others}
   */
  it("follows the focus to either end", () => {
    const top = readout(SAMPLE_ART, "4x6", 0);
    expect(top.kept).toBe(
      "It prints 4032 × 2688 px of the photo’s 4032 × 3024 px: 0 px off the top, 336 px off the bottom.",
    );
    expect(top.moved).toBe(true);
    expect(
      readout(SAMPLE_ART, "4x6", 1).kept.endsWith("336 px off the top, 0 px off the bottom."),
    ).toBe(true);
    expect(readout(SAMPLE_ART, "8x10", 0).kept).toBe(
      "It prints 3780 × 3024 px of the photo’s 4032 × 3024 px: 0 px off the left, 252 px off the right.",
    );
    // Floating steps that land back on the centre do not count as moved.
    expect(readout(SAMPLE_ART, "4x6", 0.55 - 0.05).moved).toBe(false);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-size-that-does-not-divide-evenly} */
  it("never writes a negative side when the kept side and the offset both end in .5", () => {
    const odd = { width: 4000, height: 2001 };
    expect(readout(odd, "4x6", 1).kept).toBe(
      "It prints 3002 × 2001 px of the photo’s 4000 × 2001 px: 998 px off the left, 0 px off the right.",
    );
    expect(readout(odd, "4x6").kept.endsWith("499 px off the left, 499 px off the right.")).toBe(
      true,
    );
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-size-that-cuts-nothing} */
  it("still moves and counts a cut under half a percent", () => {
    const r = readout({ width: 6016, height: 4016 }, "4x6");
    expect([r.cut, r.kept]).toEqual([
      "4x6 cuts under 1% of this photo, from the top and bottom.",
      "It prints 6016 × 4011 px of the photo’s 6016 × 4016 px: 3 px off the top, 2 px off the bottom.",
    ]);
    expect(r.view.still).toBe(false);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-outline-is-named} */
  it("names the outline and the hint", () => {
    const r = readout(SAMPLE_ART, "4x6");
    expect(r.label).toBe("The part of the photo the 4 by 6 print keeps. Arrow keys move it.");
    expect(r.hint).toBe(
      "Drag the outline, or use the arrow keys, to choose what stays. Only 4x6 moves.",
    );
  });

  it("puts a pill on each strip wide enough for one", () => {
    expect(readout(SAMPLE_ART, "4x6").pills).toEqual([
      { text: "168 px", left: "50%", top: "2.778%" },
      { text: "168 px", left: "50%", top: "97.222%" },
    ]);
    // 8.5x11 cuts 59 and 60 px of 4032: under 4.5% of the side, no pills.
    expect(readout(SAMPLE_ART, "8.5x11").pills).toEqual([]);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("places the kept outline in the photo box", () => {
    expect(cropView(SAMPLE_ART, "4x6").box).toEqual({
      left: "0%",
      top: "5.556%",
      width: "100%",
      height: "88.889%",
    });
  });
});

describe("the photo line and the notes", () => {
  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-in-the-server-html}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-first-upload}
   */
  it("names the sample and an upload with their pixels and shape", () => {
    expect(photoLine(SAMPLE)).toEqual({
      title: "Sample photo",
      sub: "4032 × 3024 px · 4:3, the shape of a phone photo",
    });
    expect(
      photoLine({ url: "blob:1", width: 3024, height: 4032, name: "IMG_2077.jpg", sample: false }),
    ).toEqual({
      title: "Your photo · IMG_2077.jpg",
      sub: "3024 × 4032 px · 3:4, a phone photo held upright",
    });
  });

  it("writes an odd shape as a ratio to one", () => {
    expect(photoShape({ width: 3025, height: 3024 })).toBe("1.00:1");
    expect(photoShape({ width: 40, height: 2999 })).toBe("0.01:1");
    expect(photoShape({ width: 6000, height: 4000 })).toBe("3:2");
    expect(
      photoLine({ url: "blob:1", width: 1000, height: 731, name: "a.png", sample: false }).sub,
    ).toBe("1000 × 731 px · 1.37:1");
  });

  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-replacing-a-photo}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-back-to-the-sample}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-not-an-image}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-an-image-the-browser-cannot-open}
   */
  it("says what happened", () => {
    expect(noteText("opened")).toBe("Your photo is in. Each size shows what it cuts from it.");
    expect(noteText("replaced")).toBe("New photo. Every size shows its new crop.");
    expect(noteText("back")).toBe("The sample photo is back.");
    expect(noteText("notimg")).toBe("This file is not an image. Choose a JPEG or a PNG.");
    expect(noteText("decode")).toBe("Your browser cannot open this file. Try a JPEG or a PNG.");
    expect(ERROR_SUB).toBe("The last photo stays.");
  });
});

describe("the chart and the cut table", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-chart-in-the-server-html} */
  it("lists fifteen sizes under three group rows", () => {
    const rows = chartRows();
    expect(rows.filter((r) => r.group).map((r) => r.group)).toEqual([
      "Small prints",
      "Enlargements",
      "Square prints",
    ]);
    const sizes = rows.flatMap((r) => ("cells" in r ? [[r.label, ...r.cells]] : []));
    expect(sizes).toHaveLength(15);
    expect(sizes[0]).toEqual([
      "Wallet",
      "2.5 × 3.5 in",
      "6.4 × 8.9 cm",
      "750 × 1050",
      "5:7",
      "Wallets, school photos and keepsakes",
    ]);
    const row = (name: string) => sizes.find((s) => s[0] === name);
    expect(row("8.5×11")?.slice(1, 5)).toEqual([
      "8.5 × 11 in",
      "21.6 × 27.9 cm",
      "2550 × 3300",
      "17:22",
    ]);
    expect(row("20×30")?.slice(1, 5)).toEqual([
      "20 × 30 in",
      "50.8 × 76.2 cm",
      "6000 × 9000",
      "2:3",
    ]);
    expect(row("4×4")?.[5]).toBe("Small square prints of square photos");
    expect(CHECKED).toBe("December 2026");
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-cut-table} */
  it("gives each print shape's cut of four photos", () => {
    expect(cutRows().map((r) => [r.label, ...r.cells])).toEqual([
      ["Wallet, 5×7", "4.8%", "6.7%", "21.3%", "28.6%"],
      ["3.5×5", "6.7%", "4.8%", "19.6%", "30%"],
      ["4×6, 12×18, 16×24, 20×30", "11.1%", "0%", "15.6%", "33.3%"],
      ["8×10, 16×20", "6.3%", "16.7%", "29.7%", "20%"],
      ["8.5×11", "2.9%", "13.7%", "27.2%", "22.7%"],
      ["11×14", "4.5%", "15.2%", "28.4%", "21.4%"],
      ["Any square size", "25%", "33.3%", "43.8%", "0%"],
    ]);
  });
});
