import { describe, expect, it } from "vitest";

import { type FileSource, INITIAL, read, readNewDpi, reducer, type State } from "../state";

const file = (over: Partial<FileSource> = {}): Omit<FileSource, "kind"> => ({
  url: "blob:1",
  width: 4032,
  height: 3024,
  name: "IMG_2041.jpg",
  format: "jpeg",
  stored: { x: 72, y: 72 },
  file: new File([], "IMG_2041.jpg"),
  ...over,
});
const picked = (over?: Partial<FileSource>) =>
  reducer(INITIAL, { type: "loaded", file: file(over) });
const near = (size: { w: number; h: number } | undefined, w: number, h: number) => {
  expect(size?.w).toBeCloseTo(w, 9);
  expect(size?.h).toBeCloseTo(h, 9);
};

describe("the opening state", () => {
  /** {@link openspec/specs/change-dpi/spec.md#scenario-the-widget-in-the-server-html} */
  it("is the sample at 72 DPI with 300 pressed", () => {
    const r = read(INITIAL);
    expect(INITIAL.source).toEqual({ kind: "sample" });
    expect([r.dpi, r.pressed, r.stored, r.pixels]).toEqual([
      300,
      300,
      { x: 72, y: 72 },
      { w: 4032, h: 3024 },
    ]);
    near(r.before, 56, 42);
    near(r.after, 13.44, 10.08);
  });
});

describe("a typed DPI", () => {
  /** {@link openspec/specs/change-dpi/spec.md#scenario-the-dpi-errors} */
  it.each([
    ["0", { error: "zero" }],
    ["72.5", { error: { below: 72, above: 73 } }],
    ["72,5", { error: { below: 72, above: 73 } }],
    ["0.4", { error: "under" }],
    ["10000", { error: "over" }],
    ["9999.5", { error: "over" }],
    ["abc", { error: "notNumber" }],
    ["", { error: "empty" }],
  ])("%j is an error", (text, want) => {
    expect(readNewDpi(text)).toEqual(want);
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-ends-of-the-range}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-grouped-number}
   */
  it("takes 1 to 9999 and reads 1,200 as 1200", () => {
    expect(readNewDpi("1")).toEqual({ dpi: 1, grouped: false });
    expect(readNewDpi("9999")).toEqual({ dpi: 9999, grouped: false });
    expect(readNewDpi("1,200")).toEqual({ dpi: 1200, grouped: true });
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-dpi-of-ones-own} */
  it("releases the chip, and presses the one it matches", () => {
    const own = reducer(INITIAL, { type: "other", text: "240" });
    expect([read(own).pressed, read(own).dpi]).toEqual([null, 240]);
    near(read(own).after, 16.8, 12.6);
    expect(read(reducer(own, { type: "other", text: "300" })).pressed).toBe(300);
    expect(reducer(own, { type: "preset", dpi: 150 })).toMatchObject({ preset: 150, other: "" });
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-what-waits-for-a-valid-dpi} */
  it("in error leaves before and drops after", () => {
    const r = read(reducer(INITIAL, { type: "other", text: "0" }));
    expect([r.dpi, r.after, r.error, r.pressed]).toEqual([undefined, undefined, "zero", null]);
    near(r.before, 56, 42);
  });
});

describe("a picked file", () => {
  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-phone-photo-is-picked}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-second-image-is-picked}
   */
  it("replaces the image and keeps the DPI", () => {
    const typed = reducer(INITIAL, { type: "other", text: "240" });
    const one = reducer(typed, { type: "loaded", file: file() });
    expect([one.note, one.other, one.source.kind]).toEqual(["opened", "240", "file"]);
    const two = reducer(one, { type: "loaded", file: file({ name: "DSC_0815.jpg" }) });
    expect([two.note, two.other]).toEqual(["replaced", "240"]);
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-jpeg-that-cannot-be-changed} */
  it.each(["notimg", "decode", "format", "locked"] as const)("stays after a %s refusal", (kind) => {
    const before: State = { ...picked(), saving: "done" };
    const reading = reducer(before, { type: "reading", bytes: 24_000_000 });
    expect(reading.reading).toEqual({ mb: 24 });
    const after = reducer(reading, { type: "failed", kind });
    expect(after).toEqual({ ...before, note: kind, reading: undefined });
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-reading-a-large-file} */
  it("names whole MB from 1,000,000 bytes", () => {
    expect(reducer(INITIAL, { type: "reading", bytes: 999_999 }).reading).toEqual({ mb: null });
    expect(reducer(INITIAL, { type: "reading", bytes: 1_000_000 }).reading).toEqual({ mb: 1 });
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-back-to-the-sample} */
  it("gives way to the sample, the DPI kept", () => {
    const at150 = reducer(picked(), { type: "preset", dpi: 150 });
    expect(reducer(at150, { type: "sample" })).toMatchObject({
      source: { kind: "sample" },
      preset: 150,
      note: "back",
    });
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-change-after-a-download} */
  it("drops the saved line and the note when the DPI changes", () => {
    const done = reducer(picked(), { type: "saving", state: "done" });
    for (const action of [
      { type: "preset", dpi: 150 },
      { type: "other", text: "240" },
      { type: "load", dpi: { preset: 72, other: "" } },
    ] as const) {
      const next = reducer(done, action);
      expect([next.saving, next.note, next.source.kind]).toEqual(["idle", undefined, "file"]);
    }
    expect(reducer(done, { type: "loaded", file: file() }).saving).toBe("idle");
    expect(reducer(done, { type: "sample" }).saving).toBe("idle");
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-stores-two-numbers}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-with-no-dpi}
   */
  it("divides each side by its own number, and has no size with none", () => {
    const fax = picked({ width: 1728, height: 1100, stored: { x: 200, y: 100 } });
    near(read(fax).before, 8.64, 11);
    expect(read(picked({ stored: "none" })).before).toBeUndefined();
  });
});
