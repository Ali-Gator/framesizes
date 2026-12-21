import { describe, expect, it } from "vitest";

import { readQuery, writeQuery } from "../query";
import { type Action, INITIAL, read, reducer, type State } from "../state";

const run = (actions: Action[], from: State = INITIAL) => actions.reduce(reducer, from);
const px = (w: string, h: string): Action[] => [
  { type: "pixel", side: "w", text: w },
  { type: "pixel", side: "h", text: h },
];
const print = (w: string, h: string, unit: "in" | "cm" = "in"): Action[] => [
  { type: "print", side: "w", text: w, unit },
  { type: "print", side: "h", text: h, unit },
];
const file = { url: "blob:1", width: 4032, height: 3024, name: "a.jpg", stored: null };

describe("writing the address", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-picked-file-stays-out-of-the-address} */
  it("writes nothing for the sample, a file and after both Clears", () => {
    expect(writeQuery(INITIAL, "in")).toBe("");
    expect(writeQuery(run([{ type: "loaded", file }]), "in")).toBe("");
    const cleared = run([
      ...px("1200", "1800"),
      ...print("10", "11"),
      { type: "clearPixels" },
      { type: "clearPrint" },
    ]);
    expect(writeQuery(cleared, "in")).toBe("");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-an-error-keeps-the-address} */
  it("leaves the address alone for an error or one print side", () => {
    expect(writeQuery(run(px("1200.5", "1800")), "in")).toBeUndefined();
    expect(writeQuery(run(print("ten", "11")), "in")).toBeUndefined();
    expect(writeQuery(run(print("10", "")), "in")).toBeUndefined();
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-writing-the-address} */
  it("writes typed pixels and a print size", () => {
    expect(writeQuery(run([...px("1200", "1800"), ...print("10", "11")]), "in")).toBe(
      "px=1200x1800&print=10x11",
    );
    expect(writeQuery(run(print("3 1/3", "5")), "in")).toBe("print=3.333333x5");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-print-size-in-cm} */
  it("writes cm in cm", () => {
    expect(writeQuery(run(print("25.4", "27.94", "cm")), "cm")).toBe("print=25.4x27.94cm");
  });
});

describe("reading the address", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-opening-a-shared-link} */
  it("opens typed pixels and a print size", () => {
    const s = readQuery("?px=1200x1800&print=10x11");
    expect(s).toMatchObject({ source: { kind: "typed" }, pw: "1200", ph: "1800" });
    expect(s.printW).toEqual({ text: "10", unit: "in", exact: 10 });
    const r = read(s, "in");
    expect(Math.floor(r.print.typed?.dpi.dpi ?? 0)).toBe(120);
    expect(r.print.typed?.needs).toEqual({ w: 3000, h: 3300 });
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-print-size-in-cm} */
  it("opens a cm print size with its exact inches", () => {
    const s = readQuery("?print=25.4x27.94cm");
    expect(s.printW).toEqual({ text: "25.4", unit: "cm", exact: 10 });
    expect(s.printH.exact).toBeCloseTo(11, 12);
    expect(s.source.kind).toBe("sample");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-link-it-cannot-read} */
  it("drops a key it cannot read and keeps the other", () => {
    const one = readQuery("?px=abc&print=10x11");
    expect(one.source.kind).toBe("sample");
    expect(one.printW.text).toBe("10");
    expect(readQuery("?px=abc&print=0x11")).toEqual(INITIAL);
    expect(readQuery("?px=1,920x1080")).toEqual(INITIAL);
    expect(readQuery("?px=1200.5x800")).toEqual(INITIAL);
  });
});
