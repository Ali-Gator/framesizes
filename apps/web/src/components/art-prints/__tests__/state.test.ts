import { describe, expect, it } from "vitest";

import { CHIPS, INITIAL, LONG, openOf, read, readSide, reducer, type State } from "../state";

const typed = (w: string, h: string): State => ({ w, h, open: null });

describe("the widget state", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens with empty fields on the 2:3 chip, nothing open", () => {
    expect(INITIAL).toEqual({ w: "", h: "", open: null });
    expect(read(INITIAL)).toEqual({ art: { width: 2, height: 3 }, chip: "2:3" });
    expect(CHIPS.map((c) => [c.label, c.sub])).toEqual([
      ["2:3", "6 sizes"],
      ["3:4", "5 sizes"],
      ["4:5", "4 sizes"],
      ["11:14", "2 sizes"],
      ["5:7", "3 sizes"],
      ["A sizes", "A5–A1"],
      ["1:1", "5 sizes"],
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-picking-the-45-chip} */
  it("fills the fields with each chip's numbers and presses it", () => {
    for (const c of CHIPS) {
      const s = reducer(INITIAL, { type: "chip", id: c.id });
      expect(s).toEqual({ w: String(c.w), h: String(c.h), open: null });
      expect(read(s).chip).toBe(c.id);
    }
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-a-sizes-chip} */
    expect(reducer(INITIAL, { type: "chip", id: "A" })).toMatchObject({ w: "210", h: "297" });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-typed-pixels-give-the-chips-list} */
  it("presses no chip for typed 3000 × 4500", () => {
    expect(read(typed("3000", "4500"))).toEqual({ art: { width: 3000, height: 4500 }, chip: null });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-closing-an-open-size} */
  it("opens one row at a time and closes it again", () => {
    let s = reducer(INITIAL, { type: "toggle", id: "8x12" });
    expect(s.open).toBe("8x12");
    s = reducer(s, { type: "toggle", id: "12x18" });
    expect(s.open).toBe("12x18");
    s = reducer(s, { type: "toggle", id: "12x18" });
    expect(s.open).toBeNull();
    expect(reducer(s, { type: "open", id: "16x24" }).open).toBe("16x24");
    expect(reducer({ ...s, open: "16x24" }, { type: "open", id: "16x24" }).open).toBe("16x24");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-typing-closes-the-open-size} */
  it("closes the open row on a chip or a field edit", () => {
    const open = { ...INITIAL, open: "8x12" };
    expect(reducer(open, { type: "chip", id: "4:5" }).open).toBeNull();
    expect(reducer(open, { type: "field", side: "w", text: "3" })).toEqual({
      w: "3",
      h: "",
      open: null,
    });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-clearing-the-fields} */
  it("clears back to the default and loads a state", () => {
    expect(reducer({ w: "6000", h: "4000", open: "8x12" }, { type: "clear" })).toEqual(INITIAL);
    const loaded = { w: "4", h: "5", open: "16x20" };
    expect(reducer(INITIAL, { type: "load", state: loaded })).toEqual(loaded);
  });
});

describe("reading a field", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-thousands-comma} */
  it("reads numbers and thousands commas", () => {
    expect(readSide("3000")).toEqual({ n: 3000 });
    expect(readSide("8.5")).toEqual({ n: 8.5 });
    expect(readSide(".5")).toEqual({ n: 0.5 });
    expect(readSide("8.")).toEqual({ n: 8 });
    expect(readSide(" 3,000 ")).toEqual({ n: 3000 });
    expect(readSide("12,000,000")).toEqual({ n: 12000000 });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-decimal-comma} */
  it("refuses a decimal comma, letters, zero and negatives", () => {
    expect(readSide("8,5")).toEqual({ error: "number" });
    expect(readSide("abc")).toEqual({ error: "number" });
    expect(readSide("-2")).toEqual({ error: "positive" });
    expect(readSide("0")).toEqual({ error: "positive" });
    expect(readSide("")).toEqual({ error: "empty" });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-one-field-empty} */
  it("names each field's error", () => {
    expect(read(typed("3000", ""))).toEqual({ errors: { h: "Enter a height." }, chip: null });
    expect(read(typed("", "4500"))).toEqual({ errors: { w: "Enter a width." }, chip: null });
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-zero} */
    expect(read(typed("3000", "0"))).toEqual({
      errors: { h: "Enter a height above 0." },
      chip: null,
    });
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-letters} */
    expect(read(typed("3000", "abc"))).toEqual({
      errors: { h: "Enter a number, like 3000 or 8.5." },
      chip: null,
    });
    expect(read(typed("8,5", "11"))).toEqual({
      errors: { w: "Enter a number, like 3000 or 8.5." },
      chip: null,
    });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-too-long-and-thin} */
  it("puts the long-and-thin error on the long side", () => {
    expect(LONG).toBe("Too long and thin: keep the long side within 10 times the short side.");
    expect(read(typed("1", "50"))).toEqual({ errors: { h: LONG }, chip: null });
    expect(read(typed("50", "1"))).toEqual({ errors: { w: LONG }, chip: null });
    expect("art" in read(typed("1", "10"))).toBe(true);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-side-too-long-to-hold} */
  it("refuses a side too long to hold", () => {
    const huge = "1" + "0".repeat(309);
    const NUMBER = "Enter a number, like 3000 or 8.5.";
    expect(readSide(huge)).toEqual({ error: "number" });
    expect(read(typed("3000", huge))).toEqual({ errors: { h: NUMBER }, chip: null });
    expect(read(typed(huge, huge))).toEqual({ errors: { w: NUMBER, h: NUMBER }, chip: null });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-with-a-size-that-is-not-listed} */
  it("reads an open id the lists do not show as closed", () => {
    expect(openOf({ ...INITIAL, open: "8x12" })).toBe("8x12");
    expect(openOf({ ...INITIAL, open: "11x17" })).toBe("11x17");
    expect(openOf({ ...INITIAL, open: "8x10" })).toBeNull();
    expect(openOf({ w: "3000", h: "", open: "8x12" })).toBeNull();
  });
});
