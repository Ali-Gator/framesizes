import { describe, expect, it } from "vitest";

import { readQuery, writeQuery } from "../query";
import { INITIAL } from "../state";

const s = (w: string, h: string, open: string | null = null) => ({ w, h, open });

describe("writing the address", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-back-to-the-default} */
  it("writes no query for the default and leaves it alone on an error", () => {
    expect(writeQuery(INITIAL)).toBe("");
    expect(writeQuery(s("3000", ""))).toBeUndefined();
    expect(writeQuery(s("1", "50"))).toBeUndefined();
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-picking-a-chip-and-opening-a-size} */
  it("writes the chip and the open size", () => {
    expect(writeQuery(s("4", "5", "16x20"))).toBe("ratio=4:5&size=16x20");
    expect(writeQuery(s("2", "3"))).toBe("ratio=2:3");
    expect(writeQuery(s("", "", "8x12"))).toBe("ratio=2:3&size=8x12");
    expect(writeQuery(s("4", "5", "8x12"))).toBe("ratio=4:5");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-typed-pixels-write-their-lowest-terms} */
  it("writes typed sides in lowest whole terms", () => {
    expect(writeQuery(s("3000", "4500"))).toBe("ratio=2:3");
    expect(writeQuery(s("3,000", "4,500"))).toBe("ratio=2:3");
    expect(writeQuery(s("2480", "3508"))).toBe("ratio=620:877");
    expect(writeQuery(s("8.5", "11"))).toBe("ratio=17:22");
    expect(writeQuery(s("1.125", "2"))).toBe("ratio=1.125:2");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-a-sizes-chip-writes-its-lowest-terms} */
  it("writes the A sizes chip as 70:99", () => {
    expect(writeQuery(s("210", "297"))).toBe("ratio=70:99");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-huge-typed-sides-write-their-lowest-terms} */
  it("writes huge typed sides in exact lowest terms", () => {
    expect(writeQuery(s("1000000000000000000000", "1500000000000000000000"))).toBe("ratio=2:3");
    expect(writeQuery(s("1000000000000000000000", "1300000000000000000000"))).toBe("ratio=10:13");
  });
});

describe("reading the address", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-a-shared-link} */
  it("opens a chip and its size", () => {
    expect(readQuery("?ratio=4:5&size=16x20")).toEqual(s("4", "5", "16x20"));
    expect(readQuery("?ratio=8:10")).toEqual(s("4", "5"));
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-the-a-sizes-link} */
  it("presses the A sizes chip for 70:99", () => {
    expect(readQuery("?ratio=70:99")).toEqual(s("210", "297"));
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-a-shared-link-for-an-a4-file} */
  it("fills the fields with any other ratio's terms", () => {
    expect(readQuery("?ratio=620:877")).toEqual(s("620", "877"));
    expect(readQuery("?ratio=1.125:2")).toEqual(s("1.125", "2"));
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-with-a-size-that-is-not-listed} */
  it("opens no size the ratio does not list", () => {
    expect(readQuery("?ratio=2:3&size=8x10")).toEqual(s("2", "3"));
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-with-huge-sides-presses-its-chip} */
  it("presses the 2:3 chip for a link with huge sides", () => {
    expect(readQuery("?ratio=1000000000000000000000:1500000000000000000000")).toEqual(s("2", "3"));
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-that-is-not-usable} */
  it("gives the default for a query it cannot use", () => {
    for (const q of ["?ratio=1:50", "?ratio=abc", "?ratio=0:3", "?ratio=2:3:4", "?size=8x12", ""])
      expect(readQuery(q)).toEqual(INITIAL);
  });

  it("reads back what it writes", () => {
    for (const state of [s("4", "5", "16x20"), s("210", "297", "A4"), s("620", "877", "A3")])
      expect(readQuery(`?${writeQuery(state) ?? ""}`)).toEqual(state);
  });
});

describe("plain decimals in the address", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-tiny-typed-sides-read-back} */
  it("writes tiny typed sides as plain decimals and reads them back", () => {
    expect(writeQuery(s("0.0000001", "0.00000015"))).toBe("ratio=0.0000001:0.00000015");
    expect(readQuery("?ratio=0.0000001:0.00000015")).toEqual(s("0.0000001", "0.00000015"));
  });

  it("writes and fills a side of 1e21 with no exponent", () => {
    const big = s("1000000000000000000000", "1300000000000000000000");
    expect(writeQuery(big)).not.toMatch(/e/);
    expect(readQuery("?ratio=1000000000000000000000:1300000000000000000000")).toEqual(big);
  });
});
