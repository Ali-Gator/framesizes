import { describe, expect, it } from "vitest";

import { readQuery, writeQuery } from "../query";
import { type Action, INITIAL, read, reducer, type State } from "../state";

const run = (state: State, ...actions: Action[]) => actions.reduce(reducer, state);
const typed = (w: string, h: string): Action[] => [
  { type: "field", side: "w", text: w, unit: "in" },
  { type: "field", side: "h", text: h, unit: "in" },
];

describe("writeQuery", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-back-to-no-query} */
  it("writes nothing for the opening state and for cleared fields", () => {
    expect(writeQuery(INITIAL, "in")).toBe("");
    expect(writeQuery(run(INITIAL, { type: "clear" }), "in")).toBe("");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-an-error-keeps-the-address} */
  it("leaves the address alone while a field or the DPI is in error", () => {
    expect(writeQuery(run(INITIAL, ...typed("1920", "abc")), "in")).toBeUndefined();
    expect(writeQuery(run(INITIAL, { type: "other", text: "0" }), "in")).toBeUndefined();
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-typed-pixels-and-a-chip} */
  it("writes pixels and the DPI", () => {
    expect(
      writeQuery(run(INITIAL, ...typed("1920", "1080"), { type: "preset", dpi: 72 }), "in"),
    ).toBe("px=1920x1080&dpi=72");
    expect(writeQuery(run(INITIAL, { type: "other", text: "299.7" }), "in")).toBe(
      "px=1800x600&dpi=299.7",
    );
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-after-a-swap} */
  it("writes lengths in the header's unit to 6 decimals after a swap", () => {
    const s = run(INITIAL, ...typed("1000", "1500"), { type: "swap", unit: "in" });
    expect(writeQuery(s, "in")).toBe("in=3.333333x5&dpi=300");
    expect(writeQuery(s, "cm")).toBe("cm=8.466667x12.7&dpi=300");
  });
  /** {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-size-dpi-and-direction-live-in-the-address} */
  it("leaves the address alone for a number it cannot write back", () => {
    expect(
      writeQuery(run(INITIAL, { type: "other", text: "1000000000000000000000" }), "in"),
    ).toBeUndefined();
    expect(writeQuery(run(INITIAL, { type: "other", text: "0.0000001" }), "in")).toBeUndefined();
    const tiny = run(
      INITIAL,
      ...typed("1", "1"),
      { type: "other", text: "10000000" },
      { type: "swap", unit: "in" },
    );
    expect(writeQuery(tiny, "in")).toBeUndefined();
    for (const q of ["px=1920x1080&dpi=299.7", "in=3.333333x5&dpi=300"])
      expect(writeQuery(readQuery(`?${q}`), "in")).toBe(q);
  });
});

describe("readQuery", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-opening-a-pixel-link} */
  it("opens a pixel link with its chip", () => {
    const s = readQuery("?px=1920x1080&dpi=72");
    expect(s).toMatchObject({
      dir: "px",
      preset: 72,
      other: "",
      w: { text: "1920" },
      h: { text: "1080" },
    });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-opening-a-swapped-link} */
  it("opens a length link with its exact values", () => {
    const s = readQuery("?in=3.333333x5&dpi=300");
    expect(s).toMatchObject({
      dir: "len",
      preset: 300,
      w: { text: "3.33", unit: "in", exact: 3.333333 },
    });
    expect(read(s, "in").result?.px).toEqual({ w: 1000, h: 1500 });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-opening-a-cm-link-with-the-unit-in-inches} */
  it("opens a cm link, shown in inches with the header in inches", () => {
    const s = readQuery("?cm=21x29.7&dpi=300");
    expect(s).toMatchObject({
      dir: "len",
      w: { text: "21", unit: "cm" },
      h: { text: "29.7", unit: "cm" },
    });
    const r = read(s, "in");
    expect([r.w.text, r.h.text]).toEqual(["8.27", "11.69"]);
    expect(r.result?.px).toEqual({ w: 2480, h: 3508 });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-96-on-a-phone} */
  it("opens 96 in Other", () => {
    expect(readQuery("?px=1920x1080&dpi=96")).toMatchObject({ preset: null, other: "96" });
    expect(readQuery("?dpi=96")).toMatchObject({ ...INITIAL, preset: null, other: "96" });
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-link-that-is-not-usable} */
  it("opens the opening state for a link it cannot use", () => {
    for (const q of ["?px=abc", "?px=1920x1080&dpi=0", "?px=1,920x1080", "?in=0x5", ""])
      expect(readQuery(q)).toEqual(INITIAL);
  });
});
