import { describe, expect, it } from "vitest";

import { type Action, fieldForm, INITIAL, read, readDpi, reducer, type State } from "../state";

const run = (state: State, ...actions: Action[]) => actions.reduce(reducer, state);
const typed = (w: string, h: string, unit: "in" | "cm" = "in"): Action[] => [
  { type: "field", side: "w", text: w, unit },
  { type: "field", side: "h", text: h, unit },
];
const len = (unit: "in" | "cm" = "in"): State => ({
  ...INITIAL,
  dir: "len",
  w: { text: "", unit, exact: null },
  h: { text: "", unit, exact: null },
});
const texts = (state: State, unit: "in" | "cm" = "in") => {
  const r = read(state, unit);
  return [r.w.text, r.h.text];
};
const result = (state: State, unit: "in" | "cm" = "in") => read(state, unit).result;
const errors = (state: State, unit: "in" | "cm" = "in") => {
  const r = read(state, unit);
  return [r.w.error, r.h.error];
};

describe("the opening state", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-widget-in-the-server-html} */
  it("reads 1800 × 600 px as 6 × 2 in at 300 DPI", () => {
    const r = read(INITIAL, "in");
    expect(r.dpi).toBe(300);
    expect(r.pressed).toBe(300);
    expect(r.result).toEqual({ px: { w: 1800, h: 600 }, inches: { w: 6, h: 2 } });
  });
});

describe("the DPI", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-picking-72-dpi} */
  it("empties Other when a chip is pressed, and releases the chip when Other is typed in", () => {
    const typedOther = run(INITIAL, { type: "other", text: "299.7" });
    expect(typedOther.preset).toBeNull();
    expect(read(typedOther, "in").pressed).toBeNull();
    const picked = run(typedOther, { type: "preset", dpi: 72 });
    expect(picked).toMatchObject({ preset: 72, other: "" });
    expect(read(picked, "in").pressed).toBe(72);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-96-on-a-phone} */
  it("presses the chip a typed DPI equals, 96 included", () => {
    expect(read(INITIAL, "in").pressed).toBe(300);
    expect(read(run(INITIAL, { type: "other", text: "150" }), "in").pressed).toBe(150);
    expect(read(run(INITIAL, { type: "other", text: "96" }), "in").pressed).toBe(96);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-thousands-comma-in-the-dpi} */
  it("reads a thousands comma and a decimal comma", () => {
    expect(readDpi("300")).toEqual({ dpi: 300 });
    expect(readDpi("299.7")).toEqual({ dpi: 299.7 });
    expect(readDpi("299,7")).toEqual({ dpi: 299.7 });
    expect(readDpi("1,200")).toEqual({ dpi: 1200 });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-other-dpi-errors} */
  it("names an empty, wrong or zero DPI", () => {
    expect(readDpi("")).toEqual({ error: "empty" });
    expect(readDpi("abc")).toEqual({ error: "notNumber" });
    expect(readDpi("-5")).toEqual({ error: "notNumber" });
    expect(readDpi("0")).toEqual({ error: "zero" });
    expect(read(run(INITIAL, { type: "other", text: "" }), "in").dpiError).toBe(
      "Pick a DPI or type one.",
    );
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-dpi-of-0} */
  it("gives no result and presses no chip with a DPI of 0", () => {
    const r = read(run(INITIAL, { type: "other", text: "0" }), "in");
    expect(r).toMatchObject({ dpiError: "Enter a DPI above 0.", pressed: null });
    expect(r.result).toBeUndefined();
  });
});

describe("pixel fields", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#requirement-bad-input-is-named-at-its-field} */
  it("names each pixel error", () => {
    expect(errors(run(INITIAL, ...typed("1920", "")))).toEqual([
      undefined,
      "Enter the height in pixels.",
    ]);
    expect(errors(run(INITIAL, ...typed("0", "1080")))[0]).toBe("Enter a width of 1 px or more.");
    expect(errors(run(INITIAL, ...typed("1920", "abc")))[1]).toBe(
      "Use a whole number of pixels, like 1920.",
    );
    expect(errors(run(INITIAL, ...typed("1200.5", "800")))[0]).toBe(
      "Pixels are whole numbers. Use 1200 or 1201.",
    );
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-thousands-comma-in-pixels} */
  it("reads a thousands comma with a hint", () => {
    const r = read(run(INITIAL, ...typed("1,920", "1,080")), "in");
    expect([r.w.hint, r.h.hint, r.w.error]).toEqual([
      "Read as 1920 px.",
      "Read as 1080 px.",
      undefined,
    ]);
    expect(r.result?.px).toEqual({ w: 1920, h: 1080 });
    expect(r.w.text).toBe("1,920");
  });
});

describe("length fields", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-lengths-with-a-fraction-and-a-comma} */
  it("reads fractions and a decimal comma", () => {
    expect(result(run(len(), ...typed("8 1/2", "11")))?.px).toEqual({ w: 2550, h: 3300 });
    expect(result(run(len(), ...typed("8,5", "11")))?.px).toEqual({ w: 2550, h: 3300 });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-length-field-errors} */
  it("names each length error in both units", () => {
    expect(errors(run(len(), ...typed("abc", "10")))[0]).toBe("Use a number, like 8 or 8 1/2.");
    expect(errors(run(len(), ...typed("0", "10")))[0]).toBe("Enter a width above 0 in.");
    expect(errors(run(len(), ...typed("", "10")))[0]).toBe("Enter the width in inches.");
    expect(errors(run(len("cm"), ...typed("abc", "10", "cm")), "cm")[0]).toBe(
      "Use a number, like 20.3.",
    );
    expect(errors(run(len("cm"), ...typed("0", "10", "cm")), "cm")[0]).toBe(
      "Enter a width above 0 cm.",
    );
    expect(errors(run(len("cm"), ...typed("", "10", "cm")), "cm")[0]).toBe(
      "Enter the width in centimetres.",
    );
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-length-under-half-a-pixel} */
  it("names a length under half a pixel", () => {
    const r = read(run(len(), ...typed("0.001", "10")), "in");
    expect(r.w.error).toBe("Too small for 1 px at 300 DPI.");
    expect(r.result).toBeUndefined();
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-clearing-the-fields} */
  it("reads both fields empty as cleared, with no error", () => {
    const r = read(run(INITIAL, ...typed("", "")), "in");
    expect(r).toMatchObject({ cleared: true, w: { text: "" }, h: { text: "" } });
    expect([r.w.error, r.h.error, r.result]).toEqual([undefined, undefined, undefined]);
  });
});

describe("Swap", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-swapping-the-opening-state} */
  it("turns the opening state into 6 × 2 in, keeping the exact value", () => {
    const s = run(INITIAL, { type: "swap", unit: "in" });
    expect(s.dir).toBe("len");
    expect(texts(s)).toEqual(["6", "2"]);
    expect([s.w.exact, s.h.exact]).toEqual([6, 2]);
    expect(result(s)?.px).toEqual({ w: 1800, h: 600 });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-swap-pressed-twice} */
  it("comes back to 1800 × 600 px", () => {
    expect(run(INITIAL, { type: "swap", unit: "in" }, { type: "swap", unit: "in" })).toEqual(
      INITIAL,
    );
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-exact-value-survives-the-round-trip} */
  it("keeps the exact value of 1000 px", () => {
    const once = run(INITIAL, ...typed("1000", "1000"), { type: "swap", unit: "in" });
    expect(texts(once)).toEqual(["3.33", "3.33"]);
    expect(once.w.exact).toBe(1000 / 300);
    expect(result(once)?.px).toEqual({ w: 1000, h: 1000 });
    expect(texts(run(once, { type: "swap", unit: "in" }))).toEqual(["1000", "1000"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-editing-drops-the-exact-value} */
  it("drops the exact value of an edited side", () => {
    const once = run(INITIAL, ...typed("1000", "1000"), { type: "swap", unit: "in" });
    const edited = run(once, { type: "field", side: "w", text: "3.33", unit: "in" });
    expect(edited.w.exact).toBeNull();
    expect(result(edited)?.px).toEqual({ w: 999, h: 1000 });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-inches-to-pixels} */
  it("turns 8 × 10 in into 2400 × 3000 px", () => {
    const s = run(len(), ...typed("8", "10"), { type: "swap", unit: "in" });
    expect(s.dir).toBe("px");
    expect(texts(s)).toEqual(["2400", "3000"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-swap-with-a-field-in-error} */
  it("flips the direction and keeps the text with a field in error", () => {
    const s = run(
      INITIAL,
      { type: "field", side: "h", text: "abc", unit: "in" },
      { type: "swap", unit: "in" },
    );
    expect(s.dir).toBe("len");
    expect(texts(s)).toEqual(["1800", "abc"]);
    expect([s.w.exact, s.h.exact]).toEqual([null, null]);
    expect(errors(s)[1]).toBe("Use a number, like 8 or 8 1/2.");
  });
});

describe("the header's unit", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-typed-length-keeps-its-value-across-the-switch} */
  it("shows a side typed in inches converted in cm, and as typed back in inches", () => {
    const s = run(len(), ...typed("8", "10"));
    expect(texts(s, "cm")).toEqual(["20.32", "25.4"]);
    expect(result(s, "cm")?.px).toEqual({ w: 2400, h: 3000 });
    expect(texts(s, "in")).toEqual(["8", "10"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-switching-to-cm-after-a-swap} */
  it("shows a swapped size in cm", () => {
    const s = run(INITIAL, { type: "swap", unit: "in" });
    expect(texts(s, "cm")).toEqual(["15.24", "5.08"]);
    expect(result(s, "cm")?.px).toEqual({ w: 1800, h: 600 });
  });
});

describe("the field form", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-tiny-result} */
  it("writes a length under 0.005 with two significant digits", () => {
    expect(fieldForm(1 / 300, "in")).toBe("0.0033");
    expect(fieldForm(6, "in")).toBe("6");
    expect(fieldForm(1000 / 300, "cm")).toBe("8.47");
  });
});

describe("Clear", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-clearing-the-fields} */
  it("keeps the direction and the DPI", () => {
    const s = run(len(), { type: "preset", dpi: 72 }, ...typed("8", "10"), { type: "clear" });
    expect(s).toMatchObject({ dir: "len", preset: 72, w: { text: "" }, h: { text: "" } });
  });
});
