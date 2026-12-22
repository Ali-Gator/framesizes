import { DPI_SIZES } from "@framesizes/sizes";
import { describe, expect, it } from "vitest";

import { type Action, INITIAL, read, reducer, type State, type Stored, storedOf } from "../state";

const run = (actions: Action[], from: State = INITIAL) => actions.reduce(reducer, from);
const typed = (w: string, h: string) =>
  run([
    { type: "pixel", side: "w", text: w },
    { type: "pixel", side: "h", text: h },
  ]);
const file = (width: number, height: number, stored: Stored = "none") => ({
  url: `blob:${width}`,
  width,
  height,
  name: `f-${width}.jpg`,
  stored,
});
const print = (w: string, h: string, unit: "in" | "cm" = "in", from: State = INITIAL) =>
  run(
    [
      { type: "print", side: "w", text: w, unit },
      { type: "print", side: "h", text: h, unit },
    ],
    from,
  );

describe("the opening state", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-widget-in-the-server-html} */
  it("reads the sample photo", () => {
    const r = read(INITIAL, "in");
    expect(r.pixels).toEqual({ w: 4032, h: 3024 });
    expect(r.largest?.close?.print.id).toBe("A4");
    expect(Math.floor(r.largest?.close?.dpi ?? 0)).toBe(344);
    expect(r.largest?.far?.print.id).toBe("18x24");
    expect(Math.floor(r.largest?.far?.dpi ?? 0)).toBe(168);
    expect(r.rows.map((x) => x.size.id)).toEqual(DPI_SIZES.map((s) => s.id));
    const r8x10 = r.rows.find((x) => x.size.id === "8x10");
    expect(r8x10?.dpi.print).toMatchObject({ w: 10, h: 8 });
    expect(r8x10?.needs).toEqual({ w: 3000, h: 2400 });
    expect([r.pw.placeholder, r.ph.placeholder]).toEqual(["4032", "3024"]);
    expect(r.print.status).toBe("empty");
  });
});

describe("typed pixels", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-other-field-fills-itself} */
  it("fills the other field with the image's other side", () => {
    const s = run([{ type: "pixel", side: "w", text: "5" }]);
    expect(s.source.kind).toBe("typed");
    expect([s.pw, s.ph]).toEqual(["5", "3024"]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-typing-1200--1800} */
  it("reads 1200 × 1800 as 4x6 sharp up close and 8x10 from a few feet", () => {
    const r = read(typed("1200", "1800"), "in");
    expect(r.pixels).toEqual({ w: 1200, h: 1800 });
    expect([r.largest?.close?.print.id, r.largest?.close?.dpi]).toEqual(["4x6", 300]);
    expect([r.largest?.far?.print.id, r.largest?.far?.dpi]).toEqual(["8x10", 150]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-pixel-errors} */
  it("names each pixel error and hides the sizes", () => {
    const cases = [
      ["", "Enter the width in pixels."],
      ["0", "Enter a width of 1 px or more."],
      ["1200.5", "Pixels are whole numbers. Use 1200 or 1201."],
      ["abc", "Use a whole number of pixels, like 1920."],
    ];
    for (const [text, error] of cases) {
      const r = read(typed(text as string, "1080"), "in");
      expect(r.pw.error).toBe(error);
      expect(r.pixels).toBeUndefined();
      expect(r.largest).toBeUndefined();
      expect(r.rows).toEqual([]);
    }
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-grouped-number} */
  it("reads 1,920 as 1920 with a hint and keeps the text", () => {
    const r = read(typed("1,920", "1080"), "in");
    expect(r.pw).toMatchObject({ text: "1,920", hint: "Read as 1920 px.", value: 1920 });
    expect(r.pixels).toEqual({ w: 1920, h: 1080 });
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-clearing-typed-pixels} */
  it("Clear brings the sample back with no note", () => {
    const s = run([{ type: "clearPixels" }], typed("1200", "1800"));
    expect(s).toMatchObject({ source: { kind: "sample" }, pw: "", ph: "", note: undefined });
  });
});

describe("files", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-phone-photo-is-picked} */
  it("a first pick over the sample is opened, a later one replaced", () => {
    const one = run([
      { type: "reading", bytes: 24_000_000 },
      { type: "loaded", file: file(4032, 3024, { x: 72, y: 72 }) },
    ]);
    expect(one.note).toBe("opened");
    expect(one.reading).toBeUndefined();
    const two = run([{ type: "loaded", file: file(6000, 4000) }], one);
    expect(two.note).toBe("replaced");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-picked-image-replaces-typed-pixels} */
  it("empties the pixel fields and keeps a typed print size", () => {
    const s = run(
      [{ type: "loaded", file: file(4032, 3024) }],
      print("10", "11", "in", typed("1200", "1800")),
    );
    expect([s.pw, s.ph]).toEqual(["", ""]);
    expect(s.source.kind).toBe("file");
    expect(s.printW.text).toBe("10");
    expect(s.note).toBe("replaced");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-reading-a-large-file} */
  it("reading gives whole MB only from 1 MB", () => {
    expect(run([{ type: "reading", bytes: 24_000_000 }]).reading).toEqual({ mb: 24 });
    expect(run([{ type: "reading", bytes: 999_999 }]).reading).toEqual({ mb: null });
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-file-that-is-not-an-image} */
  it("a failure keeps the source", () => {
    const shown = run([{ type: "loaded", file: file(6000, 4000) }]);
    const s = run(
      [
        { type: "reading", bytes: 10 },
        { type: "failed", kind: "decode" },
      ],
      shown,
    );
    expect(s.source).toEqual(shown.source);
    expect(s.note).toBe("decode");
    expect(s.reading).toBeUndefined();
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-back-to-the-sample} */
  it("the sample comes back with its note and the print size stays", () => {
    const s = run(
      [{ type: "sample" }],
      print("10", "11", "in", run([{ type: "loaded", file: file(6000, 4000) }])),
    );
    expect(s).toMatchObject({ source: { kind: "sample" }, note: "back" });
    expect(s.printW.text).toBe("10");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-png-that-stores-no-dpi} */
  it("keeps an upright image's prints upright", () => {
    const r = read(run([{ type: "loaded", file: file(1170, 2532) }]), "in");
    expect(r.rows.find((x) => x.size.id === "8x10")?.needs).toEqual({ w: 2400, h: 3000 });
    expect([r.largest?.close?.print.id, Math.floor(r.largest?.close?.dpi ?? 0)]).toEqual([
      "wallet",
      468,
    ]);
    expect([r.largest?.far?.print.id, Math.floor(r.largest?.far?.dpi ?? 0)]).toEqual(["5x7", 234]);
  });
});

describe("the summary's edges", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-no-size-sharp-up-close} */
  it("800 × 600 has no size sharp up close", () => {
    const r = read(typed("800", "600"), "in");
    expect(r.largest?.close).toBeUndefined();
    expect(r.largest?.far?.print.id).toBe("wallet");
    expect(Math.floor(r.rows[0]?.dpi.dpi ?? 0)).toBe(228);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-no-size-sharp-from-a-few-feet-away} */
  it("300 × 200 has neither", () => {
    const r = read(typed("300", "200"), "in");
    expect(r.largest?.close).toBeUndefined();
    expect(r.largest?.far).toBeUndefined();
  });
});

describe("the typed print size", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-10--11-in-on-a-phone-photo} */
  it("10 × 11 in on the sample is 302 DPI and needs 3300 × 3000", () => {
    const r = read(print("10", "11"), "in");
    expect(r.print.status).toBe("ok");
    expect(Math.floor(r.print.typed?.dpi.dpi ?? 0)).toBe(302);
    expect(r.print.typed?.needs).toEqual({ w: 3300, h: 3000 });
    expect(r.print.typed?.inches).toEqual({ w: 10, h: 11 });
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-same-in-cm} */
  it("25.4 × 27.94 cm gives the same", () => {
    const r = read(print("25.4", "27.94", "cm"), "cm");
    expect(Math.floor(r.print.typed?.dpi.dpi ?? 0)).toBe(302);
    expect(r.print.typed?.needs).toEqual({ w: 3300, h: 3000 });
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-typed-size-across-the-unit-switch} */
  it("shows a side typed in inches converted in cm and back", () => {
    const s = print("10", "11");
    expect([read(s, "cm").print.w.text, read(s, "cm").print.h.text]).toEqual(["25.4", "27.94"]);
    expect([read(s, "in").print.w.text, read(s, "in").print.h.text]).toEqual(["10", "11"]);
    expect(Math.floor(read(s, "cm").print.typed?.dpi.dpi ?? 0)).toBe(302);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-empty-half-typed-and-wrong} */
  it("names half typed and wrong sizes in both units", () => {
    expect(read(print("10", ""), "in").print.status).toBe("half");
    for (const unit of ["in", "cm"] as const) {
      const notNumber = read(print("ten", "", unit), unit).print;
      expect(notNumber.status).toBe("error");
      expect(notNumber.w.error).toBe(
        unit === "in" ? "Use a number, like 10 or 8 1/2." : "Use a number, like 25.4.",
      );
      expect(read(print("0", "", unit), unit).print.w.error).toBe(`Enter a width above 0 ${unit}.`);
    }
    expect(read(print("10", "11"), "in").print.typed).toBeDefined();
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-clearing-a-typed-size} */
  it("clearPrint empties both sides", () => {
    const r = read(run([{ type: "clearPrint" }], print("10", "11")), "in");
    expect(r.print.status).toBe("empty");
    expect(r.print.typed).toBeUndefined();
  });
});

describe("the stored DPI", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-format-the-reader-does-not-read} */
  it("reads JPEG and PNG headers and skips other formats", () => {
    // JFIF APP0, 72 DPI per inch.
    const jfif = [
      0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, 0, 72, 0, 72, 0, 0, 0xff,
      0xda,
    ];
    expect(storedOf(new Uint8Array(jfif))).toEqual({ x: 72, y: 72 });
    const bare = [0xff, 0xd8, 0xff, 0xda];
    expect(storedOf(new Uint8Array(bare))).toBe("none");
    const png = [
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44,
    ];
    expect(storedOf(new Uint8Array(png))).toBe("none");
    const webp = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];
    expect(storedOf(new Uint8Array(webp))).toBeNull();
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-header-longer-than-the-part-read} */
  it("claims nothing when the header runs past the part read", () => {
    const zeros = (n: number) => Array<number>(n).fill(0);
    // A 300,000-byte iCCP chunk, then pHYs at 11,811 pixels per metre.
    const png = [
      ...[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
      ...[0, 0x04, 0x93, 0xe0, 0x69, 0x43, 0x43, 0x50, ...zeros(300_004)],
      ...[0, 0, 0, 9, 0x70, 0x48, 0x59, 0x73, 0, 0, 0x2e, 0x23, 0, 0, 0x2e, 0x23, 1, ...zeros(4)],
    ];
    // Five 65,000-byte APP2 segments, then JFIF at 300 DPI.
    const app2 = [0xff, 0xe2, 0xfd, 0xea, ...zeros(65_000)];
    const jpeg = [
      ...[0xff, 0xd8, ...app2, ...app2, ...app2, ...app2, ...app2],
      ...[0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, 1, 44, 1, 44, 0, 0, 0xff, 0xda],
    ];
    for (const whole of [new Uint8Array(png), new Uint8Array(jpeg)]) {
      expect(storedOf(whole)).toEqual({ x: 300, y: 300 });
      expect(storedOf(whole.slice(0, 256 * 1024))).toBeNull();
    }
  });
});
