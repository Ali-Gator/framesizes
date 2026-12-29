import { describe, expect, it } from "vitest";

import { ownQuery, readQuery, writeQuery } from "../query";
import { INITIAL, reducer } from "../state";

const typed = (text: string) => reducer(INITIAL, { type: "other", text });

describe("the address", () => {
  /** {@link openspec/specs/change-dpi/spec.md#scenario-writing-the-address} */
  it("holds a valid DPI other than 300", () => {
    expect(writeQuery(INITIAL)).toBe("");
    expect(writeQuery(typed("300"))).toBe("");
    expect(writeQuery(reducer(INITIAL, { type: "preset", dpi: 150 }))).toBe("dpi=150");
    expect(writeQuery(typed("240"))).toBe("dpi=240");
    expect(writeQuery(typed("1,200"))).toBe("dpi=1200");
    expect(writeQuery(typed("0"))).toBeUndefined();
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-opening-a-shared-link} */
  it("opens a DPI: a chip for 72, 150 and 300, the field for the rest", () => {
    for (const dpi of [72, 150, 300])
      expect(readQuery(`?dpi=${dpi}`)).toEqual({ preset: dpi, other: "" });
    for (const dpi of ["96", "240"])
      expect(readQuery(`?dpi=${dpi}`)).toEqual({ preset: null, other: dpi });
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-link-it-cannot-read} */
  it("opens 300 for a DPI it cannot read", () => {
    for (const search of [
      "",
      "?dpi=",
      "?dpi=0",
      "?dpi=72.5",
      "?dpi=10000",
      "?dpi=abc",
      "?dpi=1,200",
    ])
      expect(readQuery(search), search).toEqual({ preset: 300, other: "" });
  });

  /** {@link openspec/specs/change-dpi/spec.md#requirement-the-dpi-lives-in-the-address} */
  it("reads its own key alone, and a repeated one as nothing it wrote", () => {
    expect(ownQuery("?utm=a&dpi=150")).toBe("dpi=150");
    expect(ownQuery("?utm=a")).toBe("");
    expect(ownQuery("?dpi=150&dpi=240")).not.toBe("dpi=150");
  });
});
