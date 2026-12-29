import { describe, expect, it } from "vitest";

import { readingText } from "@/components/dpi-checker/copy";

import {
  changeLine,
  chosenLine,
  downloadLabel,
  drawn,
  errorText,
  FACTS,
  fileName,
  noteText,
  sampleLine,
  sizeOf,
  storedText,
  TABLE,
} from "../copy";
import { INITIAL, read, reducer, type Source, type Stored } from "../state";

const SAMPLE: Source = { kind: "sample" };
const image = (stored: Stored = { x: 72, y: 72 }): Source => ({
  kind: "file",
  url: "blob:1",
  width: 4032,
  height: 3024,
  name: "a.jpg",
  format: "jpeg",
  stored,
  file: new File([], "a.jpg"),
});
const both = (x: number, y = x): Stored => ({ x, y });

describe("the file row and its notes", () => {
  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-widget-in-the-server-html}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-stores-no-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-stores-two-numbers}
   */
  it("says what the file stores, with its size in both units", () => {
    expect(storedText(both(72))).toBe("The file says 72 DPI.");
    expect(storedText(both(200, 100))).toBe("The file says 200 × 100 DPI.");
    expect(storedText("none")).toBe("The file stores no DPI, so it has no print size yet.");
    expect(sizeOf({ w: 56, h: 42 })).toEqual({ in: "56 × 42 in", cm: "142.24 × 106.68 cm" });
    expect(sizeOf({ w: 8.64, h: 11 })).toEqual({ in: "8.64 × 11 in", cm: "21.95 × 27.94 cm" });
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-phone-photo-is-picked}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-second-image-is-picked}
   * {@link openspec/specs/change-dpi/spec.md#scenario-back-to-the-sample}
   */
  it("notes a pick, a second one and the sample's return", () => {
    expect(noteText("opened", 300)).toBe("Your image is in. Set a DPI, then download.");
    expect(noteText("replaced", 240)).toBe("New image. Your DPI stays at 240.");
    expect(noteText("replaced", undefined)).toBe("New image.");
    expect(noteText("back", 150)).toBe("The sample photo is back. Your DPI stays at 150.");
    expect(noteText("back", undefined)).toBe("The sample photo is back.");
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-is-not-an-image}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-the-browser-cannot-open}
   * {@link openspec/specs/change-dpi/spec.md#scenario-another-image-format}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-jpeg-that-cannot-be-changed}
   */
  it("names each refusal", () => {
    expect(noteText("notimg", 300)).toBe("This file is not an image. Choose a JPEG or a PNG.");
    expect(noteText("decode", 300)).toBe(
      "Your browser cannot open this file. Try a JPEG or a PNG.",
    );
    expect(noteText("format", 300)).toBe(
      "This page changes JPEG and PNG files. Save the image as a JPEG or PNG first.",
    );
    expect(noteText("locked", 300)).toBe(
      "The DPI in this file cannot be changed. Save a new copy from a photo app, then choose that.",
    );
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-reading-a-large-file} */
  it("names the size of a file of 1 MB or more", () => {
    const line = (bytes: number) =>
      readingText(reducer(INITIAL, { type: "reading", bytes }).reading?.mb ?? null);
    expect(line(24_000_000)).toBe("Opening your photo… (24 MB)");
    expect(line(999_999)).toBe("Opening your photo…");
  });
});

describe("the new DPI", () => {
  const line = (text: string) => {
    const r = read(reducer(INITIAL, { type: "other", text }));
    const { key, text: use } = chosenLine(r.dpi as number, r.grouped ? text : undefined);
    return `${key} ${use}`;
  };
  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-chips-lines}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-dpi-of-ones-own}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-grouped-number}
   */
  it("says what it is for", () => {
    expect(line("72")).toBe("72 DPI: The old screen default, still in many web images.");
    expect(line("96")).toBe("96 DPI: The CSS pixel and the Windows screen default.");
    expect(line("150")).toBe("150 DPI: Large prints seen from a few feet away.");
    expect(line("300")).toBe("300 DPI: What photo labs ask for.");
    expect(line("240")).toBe("240 DPI: your own DPI. Any whole number from 1 to 9999 works.");
    expect(line("1,200")).toBe("1200 DPI: read from “1,200”.");
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-the-dpi-errors} */
  it.each([
    ["0", "Enter a DPI above 0."],
    ["72.5", "DPI is a whole number here. Use 72 or 73."],
    ["72,5", "DPI is a whole number here. Use 72 or 73."],
    ["0.4", "DPI is a whole number here. Use 1 or more."],
    ["10000", "Enter a DPI of 9999 or less."],
    ["9999.5", "Enter a DPI of 9999 or less."],
    ["abc", "Use a number, like 300."],
    ["", "Pick a DPI or type one."],
  ])("names what is wrong with %j", (text, want) => {
    const { error } = read(reducer(INITIAL, { type: "other", text }));
    expect(error && errorText(error)).toBe(want);
  });
});

describe("what the change does", () => {
  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-higher-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-lower-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-same-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-first-dpi}
   */
  it("fits the line to the change", () => {
    const line = (source: Source, stored: Stored, dpi: number) => {
      const l = changeLine(source, stored, dpi);
      expect(l.shape).toBeUndefined();
      return l.lines.join(" ");
    };
    expect(line(SAMPLE, both(72), 300)).toBe(
      "Same pixels, so the photo is no sharper. It only prints smaller at this DPI.",
    );
    expect(line(image(), both(72), 300)).toBe(
      "Same pixels, so the image is no sharper. It only prints smaller at this DPI.",
    );
    expect(line(image(), both(300), 150)).toBe(
      "Same pixels, so the image loses nothing. It only prints bigger at this DPI.",
    );
    expect(line(image(), both(300), 300)).toBe(
      "This file already says 300 DPI. The download is the same image at the same print size.",
    );
    expect(line(SAMPLE, both(72), 72)).toBe("This file already says 72 DPI.");
    expect(line(image(), "none", 300)).toBe(
      "Same pixels, so the image is no sharper. The file only gains a print size.",
    );
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-two-numbers-become-one} */
  it("notes the new shape of a print with two numbers", () => {
    const shape = (x: number, y: number) => changeLine(image(), both(x, y), 300);
    expect(shape(200, 100)).toEqual({
      shape:
        "One DPI for both sides changes this print’s shape: next to before, it prints squashed.",
      lines: ["Same pixels, so the image is no sharper."],
    });
    expect(shape(100, 200).shape).toBe(
      "One DPI for both sides changes this print’s shape: next to before, it prints stretched.",
    );
  });
});

describe("the download", () => {
  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-samples-line}
   * {@link openspec/specs/change-dpi/spec.md#scenario-what-waits-for-a-valid-dpi}
   * {@link openspec/specs/change-dpi/spec.md#requirement-the-download-says-how-it-went}
   */
  it("labels its button and the sample's line", () => {
    expect(downloadLabel(300, false)).toBe("Download at 300 DPI");
    expect(downloadLabel(undefined, false)).toBe("Download");
    expect(downloadLabel(300, true)).toBe("Making your file…");
    expect(sampleLine(300)).toBe("This is the sample. Choose a photo to download it at 300 DPI.");
    expect(sampleLine(undefined)).toBe("This is the sample. Fix the DPI, then choose a photo.");
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-the-names} */
  it.each([
    ["IMG_2041.jpg", "jpeg", "IMG_2041-300dpi.jpg"],
    ["my.photo.JPG", "jpeg", "my.photo-300dpi.JPG"],
    ["Screenshot 2026-12-29.png", "png", "Screenshot 2026-12-29-300dpi.png"],
    ["scan", "jpeg", "scan-300dpi.jpg"],
    ["scan", "png", "scan-300dpi.png"],
    [".hidden", "png", ".hidden-300dpi.png"],
    ["Scan 2026.12.29", "jpeg", "Scan 2026.12.29-300dpi.jpg"],
    ["Mr. Smith portrait", "png", "Mr. Smith portrait-300dpi.png"],
    ["photo.webp", "jpeg", "photo-300dpi.webp"],
  ] as const)("names %s, a %s, %s", (name, format, want) => {
    expect(fileName(name, 300, format)).toBe(want);
  });
});

describe("the two drawings", () => {
  /** {@link openspec/specs/change-dpi/spec.md#scenario-from-72-to-150-dpi} */
  it("share one scale at both widths", () => {
    const d = drawn({ w: 56, h: 42 }, { w: 26.88, h: 20.16 });
    expect(d.before).toEqual({ desk: { w: 221, h: 166 }, phone: { w: 83, h: 62 } });
    expect(d.after).toEqual({ desk: { w: 106, h: 80 }, phone: { w: 40, h: 30 } });
  });

  /** {@link openspec/specs/change-dpi/spec.md#requirement-the-print-before-and-after-is-drawn-at-one-scale} */
  it("are never under 4 × 3 px, and one side alone fills the box", () => {
    expect(drawn({ w: 56, h: 42 }, { w: 0.4, h: 0.3 }).after).toEqual({
      desk: { w: 4, h: 3 },
      phone: { w: 4, h: 3 },
    });
    const first = drawn(undefined, { w: 3.9, h: 8.44 });
    expect([first.before, first.after?.desk.h, first.after?.phone.h]).toEqual([undefined, 166, 62]);
  });
});

describe("the page's numbers", () => {
  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-answer-in-the-server-html}
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-increase-section-in-the-server-html}
   */
  it("come from the size engine", () => {
    expect(FACTS.at72).toEqual({ in: "56 × 42 in", cm: "142.24 × 106.68 cm" });
    expect(FACTS.at300).toEqual({ in: "13.44 × 10.08 in", cm: "34.14 × 25.6 cm" });
    expect(FACTS.wide72).toEqual({ in: "56 in", cm: "142.24 cm" });
    expect(FACTS.wide300).toEqual({ in: "13.44 in", cm: "34.14 cm" });
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-the-table-in-the-server-html} */
  it("fill the table", () => {
    expect(TABLE.map((r) => [r.dpi, r.size.in, r.size.cm, r.px])).toEqual([
      [72, "56 × 42 in", "142.24 × 106.68 cm", "4032 × 3024"],
      [96, "42 × 31.5 in", "106.68 × 80.01 cm", "4032 × 3024"],
      [150, "26.88 × 20.16 in", "68.28 × 51.21 cm", "4032 × 3024"],
      [300, "13.44 × 10.08 in", "34.14 × 25.6 cm", "4032 × 3024"],
    ]);
  });
});
